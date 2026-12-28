"""Local llama.cpp completion experiment. Pass a context manager with the local request API."""
import json, random
from pathlib import Path
HERE=Path(__file__).resolve().parent
TASKS=['(x+y)+4','(x*y)+(4*x)','(x+y)-(2*y)','(x*y)+(x*(1-y))',
       '(x+1)*(x-1)','(x+y)*(x-y)','(3*x)+(2*x)','(x+y)+(x-y)']
# Include expressions outside the normal form as negative controls.
GRAM='root ::= term op term\nterm ::= [xy0123]\nop ::= [*+-]'
def run(req):
    def length(s):return len(req('tokenize',dict(content=s,add_special=True))['tokens'])
    def pad(q,n):
        x=' .'*(n-1-length(q))+'\n'+q
        assert length(x)==n
        return x
    for i,t in enumerate(TASKS*2):
        f=HERE/f'program{i}.json'
        if f.exists():
            assert json.loads(f.read_text())['source']==t
            continue
        out=[]
        for k in range(2):
            q=pad(f'Simplify modulo 4 for ALL x,y. Return one equivalent binary expression with two operands from x,y,0,1,2,3 and one operator +,-,*. No spaces.\n{t} = ',80)
            if i>=8:
                q=pad(f'Polynomial identities modulo 4. Simplify to three characters.\n(x+y)-y=x+0\n(4*y)+(x*3)=x*3\n(y+2)+4=y+2\n{t}=',80)
            r=req('completion',dict(prompt=q,n_predict=3,grammar=GRAM,temperature=0 if k==0 else 0.85,seed=490+i,cache_prompt=False))
            out.append(dict(text=r['content'],generated=r['tokens_predicted'],input=length(q)))
        f.write_text(json.dumps(dict(source=t,prompt=q,samples=out)))
        print(i,out,flush=True)
if __name__=='__main__':
    from local_backend import local
    with local(False) as req:run(req)
