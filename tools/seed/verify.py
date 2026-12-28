"""Independent standard-library checker. Run with Python 3.10+ from this folder."""
from boards import L,seed,survivors,P,it,boards,tasks
import json
from collections import Counter
from pathlib import Path
root=Path(__file__).resolve().parent
def orbit(t):
    return {tuple(c[t[4*x+y]] for x in a for y in b) for a,b,c in it.product(P,repeat=3)}
def check():
    orbits=[]
    for xor in (False,True):
        t=tuple((x^y if xor else (x+y)%4) for x,y in it.product(range(4),repeat=2))
        o=orbit(t)
        orbits.append(o)
        s=seed(t)
        assert len(s)==4+xor
        # Partition into four rectangles. Swapping the symbols on any one
        # gives a legal rival differing only on that rectangle.
        for i,j in it.product(range(2),repeat=2):
            indices=[4*r+c for r in (i,i+2) for c in (j,j+2)]
            a=list(t)
            for k in indices:a[k]=t[k^2]
            assert tuple(a) in L and sum(x!=y for x,y in zip(t,a))==4
        for r,ids in [(1,s),(2,[0,1,6,7,8,9,14,15]),(3,[0,1,2,4,6,7,9,10,11,12,13,15])]:
            if not xor and r>1:ids=s*r
            assert all(sum(t[k]!=u[k] for k in ids)>=r for u in L if t!=u)
    assert not orbits[0]&orbits[1] and set.union(*orbits)==set(L)
    print('Orbits',list(map(len,orbits)))
    G=[t for t in L if all(t[t[4*i+j]*4+k]==t[4*i+t[4*j+k]] for i,j,k in it.product(range(4),repeat=3))]
    assert len(G)==16
    hist=Counter()
    for t in G:
        for k in range(17):
            ids=next((s for s in it.combinations(range(16),k) if all(a==t or any(a[i]!=t[i] for i in s) for a in G)),None)
            if ids is not None:
                hist[k]+=1
                break
    print('Group-only minima',dict(hist))
    counts=Counter()
    for t in L:
        s=seed(t)
        counts[tuple(s)]+=1
    print('Distinct compiler masks',len(counts),'possible tables per mask',dict(Counter(counts.values())))
    # Leave one anchor out to exhibit a coherent alternative.
    t=next(boards());s=seed(t)
    for cut in (s,s[:-1]):
        print(cut,survivors(t,cut).bit_count())
    print('Rival',next(a for a in L if a!=t and all(a[i]==t[i] for i in s[:-1])))
if __name__=='__main__':check()
