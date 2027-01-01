"""Separate process for background GPU-wide receive-rate sampling.
Use from the placement directory after the timed pass. Never correct clean timings with these data.
"""
import json,subprocess,time,sys,random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import bench
clock=time.perf_counter

def sample():
    bench.ok(bench.nv.nvmlInit_v2())
    bench.ok(bench.nv.nvmlDeviceGetHandleByIndex_v2(0,bench.ref(bench.gpu)))
    print('ready',flush=True)
    while True:
        start=clock()
        value=bench.rx()
        end=clock()
        print(start,end,value,flush=True)
        time.sleep(.003)

def main():
    bench.init()
    shapes=json.loads(Path('shapes.json').read_text())
    chains=[bench.Chain(shape,22071+i) for i,shape in enumerate(shapes)]
    rng=random.Random(22072)
    intervals=[]
    with Path('rx-samples.txt').open('x') as out:
        proc=subprocess.Popen([sys.executable,'-I',__file__,'--sample'],stdout=out,
                              creationflags=subprocess.CREATE_NO_WINDOW)
        try:
            time.sleep(1)
            for i in rng.sample(range(12),12):
                for k in rng.sample('ABC-',4):
                    t=clock()
                    calls=0
                    while clock()-t<.55:
                        if k=='-':
                            time.sleep(.01)
                        else:
                            chains[i].run(k)
                            calls+=1
                    intervals.append((i,k,t,clock(),calls))
                if proc.poll() is not None: raise RuntimeError('Sampling failed')
        finally:
            if proc.poll() is None: proc.terminate()
            proc.wait()
    samples=[list(map(float,line.split())) for line in Path('rx-samples.txt').read_text().splitlines()[1:]]
    records=[]
    for i,k,start,end,calls in intervals:
        values=[v for a,b,v in samples if a>start+.08 and b<end-.03]
        if not values:raise RuntimeError('No samples')
        records.append(dict(id=i,plan=k,calls=calls,seconds=end-start,rxKBs=values))
    Path('rates.json').write_text(json.dumps(records)+'\n')
    for a in chains:a.close()

if __name__=='__main__':
    if '--sample' in sys.argv:sample()
    else:main()
