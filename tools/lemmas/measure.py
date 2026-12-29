"""Read-only probe. Pass a local llama.cpp embedding request function to measure()."""
import json
from pathlib import Path
import numpy as np

def measure(request, dest):
    states=[]
    for i in range(1,121):
        x,y=divmod(i,11)
        prompt=f"Modulo 11, L adds y to x, R adds x to y. State ({x},{y})."
        response=request('embeddings',dict(content=prompt,embd_normalize=-1))
        v=np.asarray(response[0]['embedding'],dtype=np.float64)
        if v.ndim!=2 or not np.isfinite(v).all() or not np.linalg.norm(v[-1]):
            raise ValueError(('expected unpooled states',v.shape))
        states.append(v[-1]/np.linalg.norm(v[-1]))
        if i%10==0: print(i,v.shape,flush=True)
    gram=np.array(states)@np.array(states).T
    Path(dest).write_text(json.dumps(gram.round(9).tolist(),separators=(',',':'))+'\n',encoding='ascii')
