"""ATG-Prover connector to a fixed TensorScript checkout, with no arbitrary code inputs."""
import json,os,shutil,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parent
def schema(tool):
    v=dict(type='integer',minimum=0,maximum=3)
    clues=dict(type='array',maxItems=16,items=dict(type='array',items=v,minItems=3,maxItems=3))
    return tool('atg_compile_seed','Reconstruct a labeled order-four Latin square or group from trusted zero-based [row,column,value] clues. Optional candidate is a flat row-major table to audit, never evidence. Use 16 clues for global minimization. No writes.',dict(family=dict(type='string',enum=['latin4','group4']),clues=clues,candidate=dict(type='array',items=v,minItems=16,maxItems=16)),['family','clues'])
def run(family,clues,**kwargs):
    if any(k!='candidate' for k in kwargs):raise ValueError('Unexpected field')
    payload=json.dumps(dict(family=family,clues=clues,**kwargs),allow_nan=False)
    if len(payload)>8000:raise ValueError('Seed too large')
    roots=[ROOT.parent.parent,ROOT.parent/'TensorScript',ROOT.parent/'discovery-TensorScript']
    repo=next((p for p in roots if (p/'src/seed.ts').is_file() and (p/'tools/seed/run.mjs').is_file()),None)
    node=shutil.which('node')
    if not node or not repo:raise ValueError('Install Node 24 and TensorScript with tools/seed')
    p=subprocess.run([node,str(repo/'tools/seed/run.mjs')],input=payload.encode(),capture_output=True,timeout=25,cwd=repo,
        creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0),env={k:v for k,v in os.environ.items() if not k.upper().startswith('NODE_')})
    if p.returncode:raise ValueError('Seed compilation failed: '+p.stderr.decode(errors='replace')[:250])
    return json.loads(p.stdout)
