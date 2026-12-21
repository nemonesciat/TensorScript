import fs from 'node:fs'
import path from 'node:path'
import {marked} from 'marked'
import {esc,library,script,space,research} from './library.mjs'
const read=f=>fs.readFileSync(f,'utf8')
const repo='https://github.com/nemonesciat/TensorScript'
const source=f=>repo+'/blob/main/'+f
const links=new Map()
const entries=[]
const slug=text=>text.toLowerCase().trim().replace(/[^\p{L}\p{N}_ -]/gu,'').replace(/ +/g,'-')
const plain=text=>text.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[`*#]/g,'').trim()
const atlas=read('wiki/Examples.md')
const examples=[...atlas.matchAll(/^\| \[([^\]]+)\]\([^)]+\) \| `([^`]+)` \| (.*) \|/gm)]
const docs=['wiki','docs','.'].flatMap(dir=>fs.readdirSync(dir).sort()
 .filter(f=>f.endsWith('.md')&&(dir!=='.'||!['README.md','REVIEW.md'].includes(f)))
 .map(f=>path.posix.join(dir,f)))
for(const file of docs)links.set(file,'reference/'+file.toLowerCase().replace('.md','')+'/')
for(const [,name] of examples)links.set('examples/'+name,'examples/'+name.toLowerCase()+'/')
function toSite(file,href){
 const [target,fragment]=href.split('#')
 if(!target)return href
 const local=target.startsWith(source(''))?target.slice(source('').length):target
 if(/^https?:|^mailto:/.test(local))return href
 if(/^[\w-]+:/.test(local)||local.startsWith('//'))throw Error(href)
 const f=local===target?path.posix.normalize(path.posix.join(path.posix.dirname(file),local)):local
 return (links.has(f)?script+links.get(f):source(f))+(fragment?'#'+fragment:'')
}
const foot=file=>`<hr><div class="links"><a href="${source(file)}">View source</a><a href="${script}#catalogue">All entries</a><a href="${space}explore/">Run a visual experiment</a></div>`
for(const file of docs){
 const md=read(file)
 const title=plain(md.match(/^# (.+)/m)?.[1]||path.basename(file,'.md'))
 const group=file.startsWith('wiki/Library-')?'Operator':file.startsWith('wiki/')?'Wiki':file.startsWith('docs/')?'Language':'Guide'
 const summary=plain(md.split(/\r?\n/).find(x=>/^[A-Za-z]/.test(x)&&x.length>20)||title).replace(/^(.{110,205})\s.+$/, '$1…').trim()
 const ids=new Set()
 const renderer=new marked.Renderer()
 renderer.html=({text})=>esc(text)
 renderer.heading=function({tokens,depth}){
    const text=this.parser.parseInline(tokens)
    const key=slug(text.replace(/<[^>]+>/g,''))
    let id=key,i=0
    while(ids.has(id))id=key+'-'+(++i)
    ids.add(id)
    return '<h'+depth+' id="'+esc(id)+'">'+text+'</h'+depth+'>'
 }
 const html=marked.parse(md,{renderer}).replace(/(href|src)="([^"]*)"/g,(_,attr,href)=>attr+'="'+esc(toSite(file,href.replaceAll('&amp;','&')))+'"')
 entries.push({id:file,route:links.get(file),title,summary,source:source(file),group,keys:[...ids].join(' '),body:`<article><div class="eyebrow">${group} / TensorScript</div>${html}${foot(file)}</article>`})
}
for(const [,name,cmd,expected] of examples){
 const file='examples/'+name
 const code=read(file)
 const command=({glueFields:'glue-fields',geodesicAtlas:'geodesic-atlas',covariantTaylor:'covariant-taylor',inspection:'inspect'})[cmd]||cmd
 const cli='node src/cli.mjs '+command+' '+file
 const summary=plain(code.match(/^# (.+)/m)?.[1]||('Use '+command+' · '+expected)).trim()
 const body=`<article><div class="eyebrow">Worked source / ${esc(command)}</div><h1>${esc(name)}</h1>
 <p class="lead">${esc(summary)}</p><h2>Try the example</h2><p>From the <a href="${repo}">TensorScript checkout</a>, use Node 24 and run <code>npm ci</code> first.</p>
 <pre><code>${esc(cli)}</code></pre><p>Expected in the example atlas · ${esc(expected)}</p>
 <p>Check the assumptions before using a result. A successful run alone establishes no general theorem.</p>
 <h2>Program</h2><pre><code>${esc(code)}</code></pre>
 <a href="${script}reference/wiki/commands/#${command}">Command reference</a>${foot(file)}</article>`
 entries.push({id:file,route:links.get(file),title:name,source:source(file),summary,group:'Example',keys:command+' '+expected,code:true,command:cli,expected,body})
}
const hero=`<div class="hero"><div><div class="eyebrow">TensorScript / Language reference</div><h1>Follow a tensor calculation</h1>
<p class="lead">Trace an index, run an example or inspect the assumptions behind a Lean export.</p>
<div class="links"><a class="cta" href="${script}examples/distribute.tsr/">First example →</a><a href="${script}reference/wiki/notation/">Notation</a><a href="${script}reference/wiki/commands/">CLI</a></div></div>
<div class="panel"><div class="eyebrow">Distributivity / distribute.tsr</div><pre><code>${esc(read('examples/distribute.tsr').trim())}</code></pre><a href="${script}reference/docs/lean/">Check this identity in Lean ↗</a></div></div>
<div class="links"><a href="${script}reference/wiki/library/">Operator library</a><a href="${repo}/blob/main/paper/TensorScript.pdf">White paper</a><a href="${script}reference/wiki/proof-canvas/">Proof canvas</a><a href="${research}questions/">Mathematical questions</a></div>`
library(true,entries,hero,'TensorScript reference for exact tensor calculations, symbolic geometry, reproducible examples and Lean proof export.',[
 ['How do I contract Ricci curvature?', 'wiki/Library-geometry-ricci.md'],['A first proof in Lean','docs/LEAN.md'],['How do I use the proof canvas?','wiki/Proof-Canvas.md'],
 ['What is a covariant Taylor expansion?','wiki/Covariant-Taylor.md'],['How can I glue tensor fields?', 'wiki/Tensor-Gluing.md'],
 ['Does (A + B)x equal Ax + Bx?', 'examples/distribute.tsr'],['How do I use live labs?','wiki/Live-Labs.md'],['What commands can I run?','wiki/Commands.md']])
