import {perturbations} from '../../src/proofs/perturbations.ts'
import {theoremProgram} from '../../src/proofs/theorems.ts'
import {bianchiProof,bianchiLean} from '../../src/proofs/bianchi.ts'
import {wireOperations} from '../../src/fields/wires.ts'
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
import {front} from './front.mjs'
library(true,entries,front,'Write tensor contractions in index notation, check symbolic identities and export selected goals to Lean 4. Explore TensorScript examples and search the language reference.',[
 ['How do I contract Ricci curvature?', 'wiki/Library-geometry-ricci.md'],['A first proof in Lean','docs/LEAN.md'],['How do I use the proof canvas?','wiki/Proof-Canvas.md'],
 ['What is a covariant Taylor expansion?','wiki/Covariant-Taylor.md'],['How can I glue tensor fields?', 'wiki/Tensor-Gluing.md'],
 ['Does (A + B)x equal Ax + Bx?', 'examples/distribute.tsr'],['How do I use live labs?','wiki/Live-Labs.md'],['What commands can I run?','wiki/Commands.md']])

fs.writeFileSync('docs/data/wire-operations.json',JSON.stringify(wireOperations(),null,2)+'\n')

const chart=read('examples/connection-1.tsr')
if(bianchiLean(chart,read('lean/Bianchi.lean').replaceAll('\r\n','\n'))!==read('lean/FirstBianchi.lean').replaceAll('\r\n','\n')) throw Error('Regenerate the Bianchi certificate')
fs.writeFileSync('docs/data/first-bianchi.json',JSON.stringify(bianchiProof(chart),null,2)+'\n')

for(const [name,certificate] of [['realization','Realization'],['schedule','Schedule'],['reconstruction','Reconstruction'],['second-bianchi','SecondBianchi'],['second-bianchi-direct','SecondBianchiDirect']]){
 const {report,lean}=theoremProgram(read('examples/'+name+'.thm'))
 if(lean!==read('lean/'+certificate+'.lean').replaceAll('\r\n','\n')) throw Error('Regenerate '+certificate)
 fs.writeFileSync('docs/data/'+name+'.json',JSON.stringify(report,null,2)+'\n')
}

fs.writeFileSync('docs/data/perturbations.json',JSON.stringify(perturbations(),null,2)+'\n')
fs.copyFileSync('tools/pages/perturbations.js','docs/perturbations.js')
