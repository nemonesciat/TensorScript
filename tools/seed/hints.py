"""Check that every assisted prompt can be built without the target table."""
from pathlib import Path
import subprocess,json
from boards import tasks,prompts
cache={}
for b,t,s,i in tasks():
    if b not in cache:
        payload=dict(family='latin4',clues=[[k//4,k%4,t[k]] for k in s])
        result=subprocess.run(['node','run.mjs'],input=json.dumps(payload),capture_output=True,text=True,cwd=Path(__file__).resolve().parent,check=True)
        d=json.loads(result.stdout)
        assert d['status']=='unique'
        cache[b]=tuple(d['table'])
    assert prompts(cache[b],s,i)==prompts(t,s,i)
print('All assisted prompt bodies reproduced from the four seeds.')
