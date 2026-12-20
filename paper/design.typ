#let ink = rgb("#112d46")
#let teal = rgb("#007368")
#let muted = rgb("#486375")
#let mist = rgb("#e8f5f2")
#let gold = rgb("#a04422")
#let repo = "https://github.com/nemonesciat/TensorScript/blob/121e386cae1b06ad43cfc851b1ca6e2c4c4c78ad/"
#let app = "https://nemonesciat.github.io/Tensor-Space/"
#let tag(body) = text(font:"DejaVu Sans Mono",size:8.4pt,fill:teal,weight:"bold",tracking:.35pt,body)
#let mast(body) = {
  set table(stroke: .7pt + ink)
  set document(title:"TensorScript — From indexed expressions to inspectable evidence",author:"nemonesciat")
  set page(paper:"us-letter",margin:(x:58pt,top:65pt,bottom:60pt),
    header:context [#tag[TENSOR#text(fill:ink)[SCRIPT]  /  RESEARCH NOTE] #h(1fr) #tag[EDITION 04] #line(length:100%,stroke:.55pt+teal)],
    footer:context [#line(length:100%,stroke:.4pt+muted)
       #text(size:9pt,fill:muted)[nemonesciat   /   TensorScript 0.38    ·    Tensor Space 0.81] #h(1fr) #tag[#counter(page).display("1")   /   #counter(page).final().first()] ])
  set text(font:"Libertinus Serif",size:12.2pt,fill:ink,lang:"en")
  set par(leading:.62em,spacing:1em)
  set math.equation(numbering:"(1)")
  show math.equation: set text(font:"New Computer Modern Math")
  show raw: set text(font:"DejaVu Sans Mono",size:9pt)
  show link: set text(fill:teal)
  show heading.where(level:1): set text(size:26pt)
  show heading.where(level:2): set text(size:15pt,fill:teal)
  body
}
#let chapter(topic,title)={
 pagebreak()
 tag(upper(topic))
 heading(level:1,title)
}
#let note(title,body)={
 v(1fr)
 block(width:100%,fill:mist,radius:5pt,inset:13pt)[#tag(upper(title)) #v(3pt) #body]
}
#let code(file,from:0,to:none)={
 let lines=read("../examples/"+file).replace("\r","").trim().split("\n")
 let snippet=lines.slice(from,to).join("\n")
 block(width:100%,fill:ink,inset:13pt,radius:5pt)[
 #link(repo+"examples/"+file)[#text(size:9pt,fill:rgb("#8af0d4"),font:"DejaVu Sans Mono")[#file  ↗]]
 #v(3pt)
 #set par(leading:4pt)
 #text(fill:white)[#raw(snippet,block:true)]
 ]
}
#let tile(vals,side:23pt)=grid(columns:2,gutter:2pt,..vals.map(x=>rect(width:side,height:side,radius:2pt,fill:if x==0 {rgb("#e0e9ee")} else if x < 0 {gold} else {teal},inset:0pt,align(center+horizon,text(fill:if x==0 {muted} else {white},size:11pt,if x==0 {[0]} else if x < 0 {[−½]} else {[½]})))))
#let plates(items)=grid(columns:(1fr,1fr,1fr),gutter:10pt,..items.map(it=>block(width:100%,fill:rgb("#f3f7f9"),inset:11pt,radius:5pt,align(center,it))))
#let cells(m,n)=grid(columns:m,gutter:1pt,..range(m*n).map(i=>rect(width:10pt,height:10pt,fill:if calc.rem(i,m) < 2 {teal} else {rgb("#59aa9f")})))
