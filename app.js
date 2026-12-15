const $=s=>document.querySelector(s)
const root=document.documentElement
function setTheme(on){
 root.classList.toggle('dark',on)
 $('#theme use').setAttribute('href',on?'#sun':'#moon')
 $('#theme').setAttribute('aria-label',on?'切换浅色模式':'切换深色模式')
}
try{setTheme(localStorage.qiuTheme==='dark')}catch{}
$('#theme').onclick=()=>{const on=!root.classList.contains('dark');setTheme(on);try{localStorage.qiuTheme=on?'dark':'light'}catch{};draw()}
const menu=$('#menu')
function menuState(open){menu.setAttribute('aria-expanded',String(open));$('#nav').classList.toggle('open',open)}
menu.onclick=()=>menuState(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuState(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuState(false)})
function highlight(){
 let links=[...document.querySelectorAll('nav a')]
 let active=links.filter(a=>$(a.hash).getBoundingClientRect().top<125).pop()||links[0]
 if(innerHeight+scrollY>=document.body.scrollHeight-4)active=links.at(-1)
 links.forEach(a=>a.classList.toggle('active',a===active))
}
window.addEventListener('scroll',highlight,{passive:true})
let timer
function toast(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2200)}
$('.copy').onclick=async()=>{try{await navigator.clipboard.writeText($('.email a').textContent);toast('邮箱已复制')}catch{let r=document.createRange();r.selectNodeContents($('.email a'));window.getSelection().removeAllRanges();window.getSelection().addRange(r);toast('已选中邮箱，请复制')}}

// Draw a tube around a trefoil in a local normal frame. Points on the
// back of the knot remain partially visible through the foreground mesh.
const canvas=$('#cloud'),ctx=canvas.getContext('2d')
const {sin,cos,PI,hypot}=Math
const unit=a=>a.map(x=>x/hypot(...a))
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
let points=[]
for(let i=0;i<350;i++){
 let t=i/350*PI*2, r=2+.83*cos(3*t),dr=-2.49*sin(3*t),a=2*t+.32
 let p=[r*cos(a),r*sin(a),1.14*sin(3*t)]
 let tangent=unit([dr*cos(a)-2*r*sin(a),dr*sin(a)+2*r*cos(a),3.42*cos(3*t)])
 let n=unit(cross(tangent,[0,0,1])),b=cross(n,tangent)
 for(let j=0;j<55;j++){
  let q=j*2*PI/55+t*2.0
  let normal=n.map((v,k)=>v*cos(q)+b[k]*sin(q))
  points.push([...p.map((v,k)=>v+normal[k]*(.75+.065*sin(3*t))),...normal])
 }
}
let pitch=.51,yaw=-.27
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2.25)
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr)
 const night=root.classList.contains('dark')
 const rot=(x,y,z)=>{let a=x*cos(yaw)-z*sin(yaw),c=x*sin(yaw)+z*cos(yaw);return [a,y*cos(pitch)-c*sin(pitch),c*cos(pitch)+y*sin(pitch)]}
 let p=points.map(([x,y,z,u,v,w])=>[...rot(x,y,z),...rot(u,v,w)])
 let bounds=[0,1].map(k=>{let s=p.map(a=>a[k]);return [Math.min(...s),Math.max(...s)]})
 let sx=w*.80/(bounds[0][1]-bounds[0][0]),sy=h*.84/(bounds[1][1]-bounds[1][0])
 sx=Math.min(sx,sy*1.3);sy=Math.min(sy,sx)
 let dots=Array.from({length:24},()=>new Path2D())
 let center=bounds.map(([x,y])=>(x+y)/2)
 for(let [x,y,z,u,v,f] of p){
  let X=w*.5+sx*(x-center[0]),Y=h*.49+sy*(y-center[1])
  let bright=Math.max(0,Math.min(.999,.38+z*.15+f*.22+u*.10-v*.02))
  let size=(.44+bright*.94)*Math.min(1.20,w/465)
  let path=dots[Math.floor(bright*24)]
  path.moveTo(X+size,Y);path.arc(X,Y,size,0,PI*2)
 }
 dots.forEach((d,i)=>{ctx.fillStyle=night?'rgba(117,177,255,'+(.15+i*.034)+')':'rgba('+Math.round(61-i*2.5)+','+Math.round(139-i*3.1)+',246,'+(.14+i*.036)+')';ctx.fill(d)})
}
let frame
const later=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
new ResizeObserver(later).observe(canvas)
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)canvas.onpointermove=e=>{
 if(e.pointerType==='touch')return
 pitch=.51+(e.offsetY/canvas.clientHeight-.5)*.45;yaw=-.27+(e.offsetX/canvas.clientWidth-.5)*.65;later()
}
draw()

function artwork(item){
 const n=item.id,kind=item.art
 const [ink,mid,pale,base]=({
 layers:['#204dd7','#668fff','#bdd3ff','#eaf2ff'],
 arm:['#6742c6','#9a7aef','#d8c9ff','#f1edff'],
 terminal:['#008978','#3fc6ae','#aceadb','#e4f8f3'],
 chip:['#3846b2','#8792ed','#c6cbff','#edf0ff'],
 push:['#c1622f','#ff9e56','#ffce9c','#fff3df'],
 chart:['#0071a9','#51bcd7','#b3e9f4','#e4f6fc']
 })[kind]
 const grad='url(#g'+n+')',light='url(#l'+n+')'
 const edge=(x,y,width,depth,h,top=light,left=mid,right=ink)=>`<g transform="translate(${x} ${y})"><path fill="${left}" d="M0 0l${width} ${width*.45}v${h}l-${width} -${width*.45}Z"/><path fill="${right}" d="M${width} ${width*.45}l${depth} -${depth*.45}v${h}l-${depth} ${depth*.45}Z"/><path fill="${top}" stroke="white" stroke-opacity=".65" d="M0 0l${depth} -${depth*.45} ${width} ${width*.45} -${depth} ${depth*.45}Z"/></g>`
 const loop=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('')
 const circuit=`<g fill="none" stroke="${mid}" opacity=".65" stroke-width="1"><path d="M-5 139l64-30h37l68-31M-10 152l74-35h46l44-20M410 21l-79 38h-34l-60 28M410 33l-76 35h-34l-60 28M-10 20l160 73M410 170l-157-71"/>${[[59,109],[110,117],[297,59],[334,68],[73,58],[334,133]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="${base}"/>`).join('')}</g>`
 let art=''
 if(kind==='layers'){
 art=circuit+edge(113,113,87,87,11,grad)+edge(113,88,87,87,10,light,mid,ink)+edge(113,63,87,87,10,grad)+
 `<g transform="matrix(1 .45 -1 .45 200 24)">${loop(5,i=>loop(5,j=>`<rect x="${5+i*16}" y="${5+j*16}" width="13" height="13" rx="1" fill="${(i+j)%4===0?'white':pale}" opacity="${.33+((i+j)%4)*.16}"/>`))}</g>`+edge(70,76,15,15,14,grad)+edge(292,113,12,12,10,light)
 }else if(kind==='arm'){
 const joint=(x,y,r)=>`<g transform="translate(${x} ${y})"><circle r="${r}" cx="4" cy="2" fill="${ink}"/><circle r="${r}" fill="${light}" stroke="${mid}"/><circle r="${r*.59}" fill="${grad}"/><circle r="${r*.29}" fill="white"/></g>`
 art=`<path d="M-10 153L212 65l205 84M60 195l217-99 151 65M388 208 94 94l-110 48" fill="none" stroke="${mid}" opacity=".32"/>
 <ellipse cx="201" cy="151" rx="110" ry="12" fill="${mid}" opacity=".15"/>
 <path d="M100 144v-10l18-19h48l18 19v10q-42 21-84 0Z" fill="${grad}"/><ellipse cx="142" cy="133" rx="41" ry="10" fill="${light}"/>
 <g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M145 123L186 50l68 24" stroke="${ink}" stroke-width="34"/><path d="M139 119L181 45l68 24" stroke="${mid}" stroke-width="32"/><path d="M135 117L178 42l68 24" stroke="${light}" stroke-width="26"/><path d="M136 113l37-64m13-5 50 18" stroke="white" stroke-width="6" opacity=".72"/>
 <path stroke="${ink}" stroke-width="9" d="M251 73v19m-15 21-5-14 13-9h14l13 9-5 14"/><path stroke="${mid}" stroke-width="9" d="M234 111l-5-14 13-9h14l13 9-5 14"/></g>${joint(140,117,23)}${joint(181,45,23)}${joint(248,68,14)}${edge(229,125,21,21,20,light,mid,ink)}
 <path d="M94 107Q59 34 142 27M276 49q51 4 48 64" stroke="${mid}" stroke-dasharray="4 5" fill="none"/>`
 }else if(kind==='terminal'){
 art=circuit+`<g transform="matrix(1 -.22 0 1 113 59)"><rect x="12" y="8" width="169" height="109" rx="11" fill="${ink}"/><rect x="6" y="3" width="169" height="109" rx="11" fill="${mid}" stroke="#fff"/><rect width="169" height="109" rx="11" fill="${light}" stroke="${mid}"/>
 ${loop(3,i=>`<circle cx="${14+i*11}" cy="13" r="3" fill="${ink}" opacity="${.9-i*.22}"/>`)}
 <rect x="9" y="25" width="151" height="75" rx="6" fill="${grad}"/>
 <path d="m28 46 15 12-15 12m23 0h17" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
 <path d="M86 46h51M86 58h32M86 70h43" stroke="${pale}" stroke-width="5" stroke-linecap="round"/></g>
 <g transform="translate(286 119)"><rect x="-31" y="-24" width="62" height="48" rx="11" fill="${ink}"/><rect x="-35" y="-28" width="62" height="48" rx="11" fill="white" stroke="${mid}"/><path d="m-12-14-10 10 10 10m16-20 10 10L4 6" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`
 }else if(kind==='chip'){
 art=circuit+edge(99,82,101,101,14,grad)+edge(137,72,63,63,12,light)+loop(8,i=>edge(119+i*10,101+i*4.5,5,11,5,light))+loop(8,i=>edge(201+i*10,137-i*4.5,11,5,5,light))
 }else if(kind==='push'){
 art=edge(93,100,107,107,9,light,pale,mid)+edge(148,57,82,27,26,grad)+edge(130,91,27,48,26,grad)+edge(224,110,14,14,42,light)
 }else art=circuit+loop(5,i=>edge(110+35*i,116-i*21,27,24,25+i*15,i===4?grad:light))
 return `<svg class="illustration" aria-hidden="true" viewBox="0 0 400 186" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g${n}" x2="1" y2="1"><stop stop-color="${mid}"/><stop offset="1" stop-color="${ink}"/></linearGradient><linearGradient id="l${n}" x2=".6" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="${pale}"/></linearGradient><pattern id="d${n}" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".85" fill="${mid}" opacity=".4"/></pattern></defs><rect width="400" height="186" fill="${base}"/><rect width="400" height="186" fill="url(#d${n})"/>${art}</svg>`
}
function tags(p){return '<div class="cardfoot">'+p.tags.split(' / ').map(t=>'<span>'+t+'</span>').join('')+'</div>'}
const filters=['精选','推理系统','具身智能','Agent 与训练','工程实践','全部']
$('#filters').innerHTML=filters.map(s=>'<button>'+s+'</button>').join('')
function filter(type){
 document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===type)))
 let items=type==='精选'?projects.slice(0,6):projects.filter(p=>type==='全部'||p.type===type)
 $('#grid').innerHTML=items.map(p=>`<a class="card" href="#project-${p.id}">${artwork(p)}<div class="cardcopy"><h3>${p.name}</h3><p>${p.desc}</p>${tags(p)}</div></a>`).join('')
 $('#all').hidden=!['全部','精选'].includes(type);$('#all').textContent=type==='精选'?'查看全部 '+projects.length+' 个项目':'收起项目'
 highlight()
}
filter('精选')
$('#filters').onclick=e=>{if(e.target.tagName==='BUTTON')filter(e.target.textContent)}
$('#all').onclick=()=>{const full=$('#all').textContent==='收起项目';filter(full?'精选':'全部');if(full)$('#projects').scrollIntoView();else $('#grid').children[6].focus({preventScroll:true})}
const dialog=$('#detail')
let invoking
function openProject(){
 const p=projects.find(p=>location.hash==='#project-'+p.id)
 if(!p){if(dialog.open)dialog.close();return}
 $('#details').innerHTML=`<small>${p.type}</small><h2 id="detailTitle">${p.name}</h2>${tags(p)}${p.notes.map(n=>'<p>'+n+'</p>').join('')}<div class="links"><button class="btn" id="share">复制项目链接</button>${(sources[p.id]||[]).map(([text,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+text+'</a>').join('')}</div>`
 $('#share').onclick=async e=>{let b=e.currentTarget;try{await navigator.clipboard.writeText(location.href);b.textContent='链接已复制'}catch{b.textContent='请复制地址栏链接'}}
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('#dismiss').focus()
}
$('#dismiss').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#project-"]');if(a&&!e.metaKey&&!e.ctrlKey)invoking=a})
dialog.onclose=()=>{if(location.hash.startsWith('#project-'))history.replaceState(null,'',invoking?.closest('#community')?'#community':'#projects');invoking?.focus({preventScroll:true})}
addEventListener('hashchange',openProject);openProject();highlight()
