// Shared by the static question index and the offline benchmark.
function questionRank(documents) {
  const stop = new Set('a an the be is it that as at by to of on with than this for in do does have has did are if and or can may how many much when will what which from its their there after where i why under into one only must we they every some'.split(' '));
  function terms(s) {
    return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
      .split(/[^a-z0-9]+/).filter(x=>x && !stop.has(x))
      .map(x=>x.length>4 ? x.replace(/ies$/,'y').replace(/([^s])s$/,'$1') : x);
  }
  const df=new Map();
  const docs=documents.map((text,index)=>{
    const tokens=terms(text), counts=new Map();
    for (const t of tokens) counts.set(t,(counts.get(t)||0)+1);
    for (const t of counts.keys()) df.set(t,(df.get(t)||0)+1);
    return {index,counts,length:tokens.length};
  });
  const avg=docs.reduce((n,d)=>n+d.length,0)/docs.length;
  return query=>{
    const words=[...new Set(terms(query))];
    return docs.map(({index,counts,length})=>{
      let score=0;
      for (const t of words) {
        const f=counts.get(t)||0;
        if(f) score+=Math.log((docs.length+1)/(df.get(t)+.5))*2.2*f/(f+1.2*(.25+.75*length/avg));
      }
      return {index,score};
    }).sort((a,b)=>b.score-a.score);
  };
}
if (typeof module !== 'undefined') module.exports=questionRank;

const form=document.querySelector('.search')
const list=document.getElementById('items')
const rows=[...list.children]
const rank=questionRank(rows.map(el=>el.textContent+' '+el.dataset.keys))
const params=new URLSearchParams(location.search)
const q=form.elements.q, group=form.elements.group
q.value=params.get('q')||''
group.value=params.get('group')||''
function refresh(){
 let hits=0
 for(const {index,score} of rank(q.value)){
   const el=rows[index]
   el.hidden=Boolean((q.value.trim() && !score)||(group.value && el.dataset.group!==group.value))
   if(!el.hidden) hits++
   list.append(el)
 }
 document.querySelector('.count').textContent=hits?hits+' of '+rows.length+' entries':'No matches. Try a shorter phrase or clear the filter.'
 const url=new URL(location.href)
 for(const field of [q,group]) if(field.value)url.searchParams.set(field.name,field.value);else url.searchParams.delete(field.name)
 if(location.protocol!=='file:')history.replaceState(null,'',url)
}
form.hidden=false
form.addEventListener('input',refresh)
form.addEventListener('submit',e=>{e.preventDefault();refresh()})
form.addEventListener('reset',e=>{e.preventDefault();q.value='';group.value='';refresh();q.focus()})
refresh()
