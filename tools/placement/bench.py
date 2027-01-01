"""XXII: Windows, CUDA 13, one NVIDIA GPU, NumPy with OpenBLAS. Run with python -I."""
import os, sys, json, time, random, statistics, ctypes as c
from pathlib import Path
for name in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'):
    os.environ[name]='1'
import numpy as np

clock=time.perf_counter
median=statistics.median
P=c.c_void_p
ref=c.byref
binpath=Path(os.environ['CUDA_PATH'])/'bin'/'x64'
dlls=os.add_dll_directory(str(binpath))
cu=c.WinDLL(str(binpath/'cudart64_13.dll'))
blas=c.WinDLL(str(binpath/'cublas64_13.dll'))
nv=c.WinDLL(str(Path(os.environ['SystemRoot'])/'System32'/'nvml.dll'))
h=P()
gpu=P()
one,zero=c.c_float(1),c.c_float(0)

def ok(code):
    if code: raise RuntimeError('CUDA/NVML status '+str(code))

def init():
    ok(cu.cudaSetDevice(0))
    ok(blas.cublasCreate_v2(ref(h)))
    ok(nv.nvmlInit_v2())
    count=c.c_uint()
    ok(nv.nvmlDeviceGetCount_v2(ref(count)))
    if count.value!=1: raise RuntimeError('Single GPU required')
    ok(nv.nvmlDeviceGetHandleByIndex_v2(0,ref(gpu)))

def energy():
    v=c.c_ulonglong()
    ok(nv.nvmlDeviceGetTotalEnergyConsumption(gpu,ref(v)))
    return v.value

def rx():
    v=c.c_uint()
    ok(nv.nvmlDeviceGetPcieThroughput(gpu,1,ref(v)))
    return v.value

def sync():
    ok(cu.cudaDeviceSynchronize())

class Chain:
    def __init__(self,shape,seed):
        n,r,m,b=shape
        rng=np.random.default_rng(seed)
        self.shape=shape
        self.buffers=[]
        def pair(a,d):
            size=a*d*4
            host,dev=P(),P()
            ok(cu.cudaMallocHost(ref(host),c.c_size_t(size)))
            ok(cu.cudaMalloc(ref(dev),c.c_size_t(size)))
            self.buffers.append((host,dev))
            arr=np.ctypeslib.as_array((c.c_float*(a*d)).from_address(host.value)).reshape((a,d),order='F')
            arr[:]=rng.integers(-1,2,size=(a,d),dtype=np.int8)
            def send():
                ok(cu.cudaMemcpy(dev,host,c.c_size_t(size),1))
            send()
            return arr,dev,send
        x,dx,sx=pair(n,b)
        v,dv,_=pair(r,n)
        u,du,_=pair(m,r)
        mid,dm,sm=pair(r,b)
        y,dy,sy=pair(m,b)
        self.y,self.dy=y,dy
        self.inputs=x,v,u
        def cv(): np.matmul(v,x,out=mid)
        def cuu(): np.matmul(u,mid,out=y)
        def gv(): ok(blas.cublasSgemm_v2(h,0,0,r,b,n,ref(one),dv,r,dx,n,ref(zero),dm,r))
        def gu(): ok(blas.cublasSgemm_v2(h,0,0,m,b,r,ref(one),du,m,dm,r,ref(zero),dy,m))
        self.ops=dict(cv=cv,cu=cuu,gv=gv,gu=gu,sx=sx,sm=sm,sy=sy)
        self.plans={'A':(sx,gv,gu),'B':(cv,sm,gu),'C':(cv,cuu,sy)}
        cv()
        cuu()
        sm()
        sync()

    def run(self,k):
        for f in self.plans[k]: f()
        sync()

    def check(self):
        x,v,u=self.inputs
        # Three-valued integer data, absolute partial sums <= n*r < 2^24.
        target=u.astype('int32')@(v.astype('int32')@x.astype('int32'))
        for k in self.plans:
            self.y.fill(np.nan)
            ok(cu.cudaMemset(self.dy,255,self.y.nbytes))
            self.run(k)
            ok(cu.cudaMemcpy(P(self.y.ctypes.data),self.dy,self.y.nbytes,2))
            if not np.array_equal(self.y,target): raise ValueError((self.shape,k))
        return int(target.sum())

    def calibrate(self):
        costs={}
        start=clock()
        for name,f in self.ops.items():
            def op():
                f()
                if name.startswith('g'): sync()
            for _ in range(4): op()
            samples=[]
            for _ in range(9):
                t=clock()
                for _ in range(5): op()
                samples.append((clock()-t)*2e5)
            costs[name]=round(median(samples),4)
        return dict(us=costs,seconds=clock()-start)

    def block(self,k,poll=False):
        start=clock()
        while clock()-start<0.18: self.run(k)
        rates=[]
        first=energy()
        t=clock()
        prev=t
        i=0
        while True:
            self.run(k)
            i+=1
            now=clock()
            if poll and now-prev>=.021:
                rates.append(rx())
                prev=now
            if now-t>=.8: break
        elapsed=clock()-t
        delta=energy()-first
        if delta<=0 or (poll and not rates): raise RuntimeError('Missing counter')
        return dict(plan=k,calls=i,seconds=elapsed,mJ=delta,rxKBs=rates)

    def close(self):
        for host,dev in self.buffers:
            ok(cu.cudaFree(dev))
            ok(cu.cudaFreeHost(host))

def main():
    init()
    if '--profile' in sys.argv:
        a=Chain([1024,8,128,512],22)
        a.run('A')
        a.close()
        return
    here=Path(__file__).resolve().parent
    shapes=json.loads((here/'shapes.json').read_text())
    if '--check' in sys.argv:
        for i,shape in enumerate(shapes):
            a=Chain(shape,22071+i)
            print(i,a.check(),a.calibrate())
            a.close()
        return
    rng=random.Random(22071)
    poll='--poll' in sys.argv
    with Path('blocks.jsonl' if poll else 'clean.jsonl').open('x') as out:
        def save(**kw): print(json.dumps(kw),file=out,flush=True)
        chains=[]
        for i,s in enumerate(shapes):
            a=Chain(s,22071+i)
            chains.append(a)
            save(id=i,check=a.check(),calibration=a.calibrate())
        for r in range(5):
            for i in rng.sample(range(len(chains)),len(chains)):
                for k in rng.sample('ABC',3):
                    save(id=i,round=r,**chains[i].block(k,poll))
            print('round',r+1,flush=True)
        for a in chains: a.close()
    ok(blas.cublasDestroy_v2(h))
    ok(nv.nvmlShutdown())

if __name__=='__main__':main()
