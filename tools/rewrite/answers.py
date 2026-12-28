import json, random
from pathlib import Path
HERE=Path(__file__).resolve().parent
def run(req):
    tasks=json.loads((HERE/'plan.json').read_text())['tasks']
    f=HERE/'answers.json'
    rows=json.loads(f.read_text()) if f.exists() else []
    def ids(s):return req('tokenize',dict(content=s,add_special=True))['tokens']
    digits=[ids(str(i))[-1] for i in range(4)]
    for k,t in enumerate(tasks):
        es=[t['input'],t['learned']['output'],t['rule']['output']]
        if k<len(rows):
            assert rows[k]['expressions']==es
            continue
        results={}
        order=list(dict.fromkeys(es))
        random.Random(8405+k).shuffle(order)
        for e in order:
            q=f"Arithmetic modulo 4. Return a digit 0,1,2,3.\nx={t['x']}, y={t['y']}\n{e} mod 4 ="
            q=' .'*(51-len(ids(q)))+'\n'+q
            assert len(ids(q))==52
            r=req('completion',dict(prompt=q,n_predict=1,temperature=1.,seed=739,samplers=['temperature'],logit_bias=[[a,60] for a in digits],n_probs=4,post_sampling_probs=True,cache_prompt=False))
            ps={a['id']:a['prob'] for a in r['completion_probabilities'][0]['top_probs']}
            assert set(ps)==set(digits) and abs(sum(ps.values())-1)<1e-4
            results[e]=dict(prompt=q,p=[ps[a] for a in digits],input=52,generated=r['tokens_predicted'])
        rows.append(dict(expressions=es,results=results))
        f.write_text(json.dumps(rows))
        print(k,flush=True)
if __name__=='__main__':
    from local_backend import local
    with local(False) as req:run(req)
