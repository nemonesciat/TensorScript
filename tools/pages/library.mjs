import fs from 'node:fs'
import path from 'node:path'
import rank from './rank.cjs'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const research='https://nemonesciat.github.io/Arithmetic-Tensor-Geometry/'
export const script='https://nemonesciat.github.io/TensorScript/'
export const space='https://nemonesciat.github.io/Tensor-Space/'
export function library(isScript,entries,hero,description,tests){
 const base=isScript?script:space
 const name=isScript?'TensorScript':'Tensor Space'
 const repo='https://github.com/nemonesciat/'+(isScript?'TensorScript':'Tensor-Space')
 const dir=isScript?'docs':'site'
 const index=isScript?'':'explore/'
 const token=JSON.parse(fs.readFileSync('tools/pages/verification.json','utf8')).google
 if(token&&!/^[A-Za-z0-9_-]+$/.test(token))throw Error('Invalid verification tag')
 const google=token?'<meta name="google-site-verification" content="'+token+'">':''
 const save=(file,data)=>{
   const dest=path.resolve(dir,file)
   if(!dest.startsWith(path.resolve(dir)+path.sep))throw Error(file)
   fs.mkdirSync(path.dirname(dest),{recursive:true})
   fs.writeFileSync(dest,data)
 }
 const url=p=>base+p
 const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>'
 const nav=link(base+index,isScript?'Reference':'Experiments')+link(isScript?space+'explore/':script,isScript?'Tensor Space':'TensorScript')+link(research+'questions/','Research')+link(repo,'GitHub')
 const pages=new Set(isScript?[]:[base,base+'lessons.html'])
 const style=fs.readFileSync('tools/pages/style.css','utf8')
 save('library.css',style)
 if(isScript)save('proof-demo.js',fs.readFileSync('tools/pages/proof-demo.js','utf8'))
 save('library.js',fs.readFileSync('tools/pages/rank.cjs','utf8')+'\n'+fs.readFileSync('tools/pages/search.js','utf8'))
 function render(p,title,summary,body,record){
   if(pages.has(url(p)))throw Error('Duplicate URL '+p)
   pages.add(url(p))
   const graph={'@context':'https://schema.org','@type':record?(record.code?'SoftwareSourceCode':'LearningResource'):'CollectionPage',name:title,url:url(p),description:summary,isPartOf:{'@type':'WebSite',name,url:base}}
   if(record){graph.about=record.group;graph.isBasedOn=record.source}
   save(p+'index.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+(p?'':google)+
    '<title>'+(!record&&isScript?name+' · '+esc(title):esc(title)+' · '+name)+'</title><meta name="description" content="'+esc(summary)+'"><link rel="canonical" href="'+url(p)+'"><link rel="stylesheet" href="'+base+'library.css"><link rel="alternate" type="application/json" href="'+base+'data/catalogue.json"><script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script>'+
    (record?'':'<script defer src="'+base+'library.js"></script>')+'</head><body class="'+(isScript?'script':'space')+'"><header><a class="brand" href="'+base+'"><b>◈</b>'+name+'</a><nav>'+nav+'</nav></header><main>'+body+
    '</main><footer>'+link(base+'data/catalogue.json','JSON catalogue')+link(base+'data/benchmark.json','Search benchmark')+link(repo+'/wiki','Project wiki')+link('https://github.com/nemonesciat/Arithmetic-Tensor-Geometry/wiki','Research wiki')+link(base+'llms.txt','Agent guide')+'</footer></body></html>\n')
 }
 const groups=[...new Set(entries.map(e=>e.group))].sort()
 const selector='<form hidden class="search"><input type="search" name="q" aria-label="Search" placeholder="Search by question, name or keyword"><select name="group" aria-label="Topic"><option value="">All topics</option>'+groups.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select><button type="reset">Clear</button></form><p class="count" role="status"></p>'
 const records=entries.map(({body,route,...e})=>{
   render(route,e.title,e.summary,body,e)
   return {...e,url:url(route)}
 })
 const item=e=>'<a class="item" data-group="'+esc(e.group)+'" data-keys="'+esc(e.keys)+'" href="'+e.url+'"><span class="tag">'+esc(e.group)+'</span> <span><strong>'+esc(e.title)+'</strong> <small>'+esc(e.summary)+'</small></span> <span>↗</span></a>'
 render(index,isScript?'Tensor programming language for symbolic calculations and Lean proofs':'Guided tensor experiments',description,hero+'<h2 id="catalogue">'+records.length+' '+(isScript?'reference entries':'guided experiments')+'</h2>'+selector+'<div id="items">'+records.map(item).join('')+'</div>')
 const score=rank(records.map(e=>[e.group,e.title,e.summary,e.keys].join(' ')))
 const benchmark=tests.map(([query,id])=>{
   if(!records.some(r=>r.id===id))throw Error('Unknown benchmark target '+id)
   const matches=score(query).filter(x=>x.score>0).map(x=>records[x.index].id)
   return {query,id,rank:matches.indexOf(id)+1||null,top3:matches.slice(0,3)}
 })
 if(new Set(records.map(r=>r.id)).size!==records.length)throw Error('Duplicate record ID')
 const json=(k,v)=>save('data/'+k+'.json',JSON.stringify(v,null,2)+'\n')
 json('catalogue',records)
 json('benchmark',benchmark)
 json('manifest',{name,description,site:base,repo,entries:records.length,catalogue:url('data/catalogue.json'),benchmark:url('data/benchmark.json'),related:[isScript?space:script,research,research+'wiki/']})
 save('llms.txt','# '+name+'\n\n'+description+'\n\n[JSON records]('+base+'data/catalogue.json) · [Research questions]('+research+'questions/) · [Companion project]('+(isScript?space:script)+')\n\n'+records.map(r=>'- ['+r.title+']('+r.url+') — '+r.summary).join('\n')+'\n')
 save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...pages].sort().map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n')
 save('.nojekyll','')
 console.log(name,records.length,'entries,',pages.size,'URLs. Search ranks:',benchmark.map(t=>t.rank))
 return google
}
