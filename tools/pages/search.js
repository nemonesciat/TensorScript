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
