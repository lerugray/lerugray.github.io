const desk=document.querySelector('#desk'),page=document.querySelector('#page'),overlay=document.querySelector('#overlay')
const button=(a,t,c='')=>`<button class="${c}" data-act="${a}">${t}</button>`
function resize(){
 const scale=Math.min(innerWidth/1400,innerHeight/730)
 desk.style.transform='translate(-50%,-50%) scale('+scale+')'
}
onresize=resize
resize()
const poster=cover()
function title(){
 page.className=""
 page.innerHTML=`<div class="cover">${poster}</div>
 <div class="date">17–19 APRIL 1961</div>
 <div class="ded">For the people of Cuba.<br><i lang="es">Al pueblo de Cuba.</i></div>
 <div class="choices">${button('setup','Bay of Pigs','go')} ${button('parody','The Bay of Pig <small>A parody</small>','joke')}
 <nav>${button('history','What happened')}${button('designer','From the designer')}${button('saves','Saved games')}${button('settings','Sound')}${button('homekit','Take it home')}</nav></div>
 <footer>Ray Weiss &nbsp; &nbsp; Conflict Simulations LLC</footer>`
}
title()
const $=id=>document.getElementById(id)
const SET='bay-options',SHELF='bay-saves'
const DEFAULTS={fast:false,mute:false,volume:45,seat:0,on:true,uncertain:false}
function settings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SET) || '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}

function set(patch) {
  const next = { ...settings(), ...patch };
  try { localStorage.setItem(SET, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

let opt=settings(),g=null,pick=null,order=null,menu='',timer,busy=false,pan={dx:0,dy:0,zoom:1},drag
let mapCache=[],revision=0,warning=''
function saves(){
 try{return JSON.parse(localStorage.getItem(SHELF)||'[]')}catch{return []}
}
function save(manual=false){
 if(!g)return
 const id=manual?"save"+Date.now():"auto"+g.id
 const rest=saves().filter(s=>s.id!==id&&(manual||s.id!=='auto'+s.g.id||s.g.pig!==g.pig))
 try{localStorage.setItem(SHELF,JSON.stringify([{id,g,manual,when:new Date().toLocaleString()},...rest].slice(0,12)));warning=''}
 catch{warning='Browser storage unavailable.'}
}
function close(){
 menu='';overlay.innerHTML='';page.inert=false
 audioUpdate()
 if(g&&!busy)think()
}
function sheet(key,heading,body,size=''){
 clearTimeout(timer)
 menu=key
 audioUpdate();band.play("paper")
 page.inert=true;drag=null
 overlay.innerHTML=`<section role="dialog" aria-modal="true" aria-label="${heading}" class="paper ${size}"><header><h1>${heading}</h1>${button('close','Close')}</header><article>${body}</article></section>`
 overlay.querySelector('button').focus({preventScroll:true})
 if(['history','help','log','saves','hand','news','guide'].includes(key))paginate()
}
const segment=(key,items,value)=>`<div class="options">${items.map((t,i)=>button(key+i,t,i===value?'chosen':'')).join('')}</div>`
let pages=[],leaf=0
function paginate(){
 const art=overlay.querySelector('article'),items=[...art.children]
 if(!items.length||art.scrollHeight<=art.clientHeight+1)return
 const foot=document.createElement('div')
 foot.className='pages'
 art.after(foot)
 foot.innerHTML=button('more','Next page')
 const height=art.clientHeight
 pages=[];leaf=0
 art.replaceChildren()
 for(let i=0;i<items.length;i++){
  const block=[items[i]]
  if(/^H[123]$/.test(items[i].tagName)&&items[i+1])block.push(items[++i])
  const current=art.innerHTML
  art.append(...block)
  if(current&&art.scrollHeight>height-4){pages.push(current);art.replaceChildren(...block)}
 }
 if(art.innerHTML)pages.push(art.innerHTML)
 pageTurn(0)
}
function pageTurn(change){
 leaf=Math.max(0,Math.min(pages.length-1,leaf+change))
 overlay.querySelector('article').innerHTML=pages[leaf]
 overlay.querySelector('.pages').innerHTML=(leaf?button('prev','Previous'):'')+' Page '+(leaf+1)+' of '+pages.length+' '+(leaf+1<pages.length?button('more','Next page'):'')
}
function setup(){
 sheet('setup','Bay of Pigs',`
 <strong>17–19 April 1961 &nbsp; &nbsp; 12 turns &nbsp; &nbsp; About 30 minutes</strong>
 <p>Cubans fight on both sides. The Brigade needs the Girón airstrip and either beach by the last evening to fly in a government. Cuba must deny it one of those two things.</p>
 <h3>Play as</h3>${segment('seat',['Cuba','Brigade 2506','Two at one screen'],opt.seat)}
 <h3>Washington</h3>${segment('policy',['As it happened','Uncertain'],+opt.uncertain)}
 <h3>Event cards</h3>${segment('cards',['Off','On'],+opt.on)}
 <div class="line">${button('start','Begin','go')}${button('help','How to play')}</div>`)
}
function openMenu(){
 sheet('menu','Menu',`<div class="bookmarks">${button('close','Return to play')}${button('help','How to play')}${button('settings','Sound and pace')}${button('saves','Saved games')}${button('save','Save a copy')}${button('quit','Save and quit')}${g.pig?'':button('guide','Roads and units')+button('history','What happened')}${warning}</div>`,'thin')
}
function openSaves(){
 sheet('saves','Saved games',warning+(saves().map(({manual,g,when},i)=>button('load'+i,(manual?'Saved':'Auto')+' &nbsp; '+(g.pig?'The Bay of Pig':g.seat===2?'Two players':sides[g.seat])+' &nbsp; '+(g.over?'Finished':'Turn '+g.turn)+'<small>'+when+'</small>','slot')).join('')||'<p>Each game saves here as you play.</p>'))
}
function options(){
 sheet('settings','Sound and pace',`<h3>Sound</h3>${segment('mute',['On','Off'],+opt.mute)}
 <p><label>Volume &nbsp; <input id="vol" type="range" value="${opt.volume}" min="0" max="100"></label></p>
 <h3>Playback</h3>${segment('fast',['Normal','Fast'],+opt.fast)}`,'thin')
 $('vol').oninput=e=>{opt=set({volume:+e.target.value});audioUpdate()}
}
function display(given){
 clearTimeout(timer)
 revision++;g=given;busy=false;pick=order=null
 pan={dx:0,dy:0,zoom:1}
 close()
 if(!g){title();return}
 const p=+!!g.pig
 mapCache[p]??=printMap(p)
 page.className=g.pig?'parody':''
 page.innerHTML=`<div id="board"><div id="map"><div class="landscape">${mapCache[p]}</div><div id="pieces"></div></div></div>
 <div id="top"></div><aside id="commands"></aside><div id="tape"></div><div id="scale">${button('out','−')}${button('fit','1:1')}${button('in','+')}</div><div id="tip"></div>`
 bindPan()
 paint()
 if(g.over)finish()
}
function transform(){
 $('map').style.transform=`translate(${pan.dx}px,${pan.dy}px) scale(${pan.zoom})`
}
function bindPan(){
 const el=$('board')
 el.onpointerdown=e=>{
  if(e.button!==1&&e.button!==2)return
  e.preventDefault()
  drag={x0:e.clientX,y0:e.clientY,dx0:pan.dx,dy0:pan.dy}
  el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
  if(drag){
   const scale=desk.getBoundingClientRect().width/1400
   pan.dx=drag.dx0+(e.clientX-drag.x0)/scale
   pan.dy=drag.dy0+(e.clientY-drag.y0)/scale
   transform()
  }
 }
 el.oncontextmenu=e=>e.preventDefault()
 el.onpointerup=el.onpointercancel=()=>drag=null
 el.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?'in':'out')}
}
function zoom(a){
 if(a==='fit')pan={dx:0,dy:0,zoom:1}
 else pan.zoom=Math.max(1,Math.min(2.5,pan.zoom+(a==='in'?.25:-.25)))
 transform()
}
const counter=(kind,side,p='',flags='')=>`<span class="counter team${side} ${flags}">${icon(kind,side===1?white:navy,side===1?navy:red)}${p!==''?'<b>'+p+'</b>':''}</span>`
const unitPic=u=>counter(u.kind,u.side,u.p,[u.used?'used':'',u.hold?'held':'',u.hit?'hit':'',pick?.ids?.includes(u.id)?'sel':''].join(' '))
const human=()=>g.seat===2||active(g)===g.seat
const picked=()=>g.units.filter(u=>pick?.ids.includes(u.id))
const legal=()=>pick?orders(g,pick.a,picked()):[]
const modeName={move:'Move',hold:'Dig in',attack:'Attack',march:'March',air:'Strike'}
function node(a,pieces,mark='',info='',cls=''){
 const [name,x,y]=locations[a]
 return `<button class="area ${cls}" data-act="at${a}" aria-label="${name} ${info}" style="left:${x}px;top:${y}px"><span class="stack">${pieces||'<i></i>'}</span><span class="name">${mark}${name}</span></button>`
}
function battleMap(){
 const air=sortie(g),spots=air?targets(g):[],opts=legal()
 return locations.map(([name],a)=>{
  const stack=at(g,a),fleet=a>=20&&a<=22&&g.fleet[a-20]&&g.turn<=2
  if(a>=20&&a<23&&!fleet&&!stack.length)return ''
  if(a===23&&!g.air)return ''
  const o=opts.find(o=>o.to===a&&o.mode!=='hold')
  const cls=[pick?.a===a?'current':'',g.owner[a]?'brigade':'',goals.includes(a)?'goal':'',human()&&!busy&&(o||spots.includes(a))?'target':'',order?.to===a?'dest':'',!busy&&human()&&!air&&ready(g,a).length?'awake':''].join(' ')
  return node(a,(a===23?counter('air',0):fleet?counter('ship',1):'')+stack.map(unitPic).join(''),goals.includes(a)?'<b>★</b>':'',stack.map(u=>u.name+' '+u.p).join(', '),cls)
 }).join('')
}
const last=()=>g.log[g.log.length-1]?.[1]||''
function paint(){
 audioUpdate()
 if(!g)return
 if(g.pig){paintPig();return}
 $('pieces').innerHTML=battleMap()
 const side=active(g)
 for(let a=0;a<land;a++)$('ink'+a).setAttribute('opacity',g.owner[a]?'.72':'0')
 $('map').classList.toggle('departed',g.turn>2)
 $('top').innerHTML=`<strong>${dateOf(g.turn)}</strong><span>Turn ${g.turn} of 12</span>
 <div class="draw">${g.queue.map(n=>'<i class="team'+n+'">'+(n?'B':'C')+'</i>').join('')}</div>
 <b>Brigade supply &nbsp; ${g.ammo}</b>
 ${g.on&&!g.over?button('hand','Cards '+(g.hands[side]?.length||'')):''}
 ${button('log','Report')}${button('guide','Forces')}${button('help','Rules')}${button('menu','Menu')}`
 $('commands').innerHTML=commands()
 const [n,alt]=g.news.at(-1)
 $('tape').innerHTML=button('news',(alt?events[n][3]:events[n][0]+'.'))+button('log',warning||g.summary||(last().startsWith(events[n][0])?events[n][1]:last()))
 $('tip').innerHTML=''
}
function commands(){
 if(g.over)return '<h2>'+sides[g.winner]+' wins</h2>'+button('end','Result','go')
 const b=active(g)
 let html='<h2 class="team'+b+'">'+sides[b]+'</h2>'
 if(busy||!human())return html+'<h3>'+(busy?'In action':'Computer turn')+'</h3><p>'+(g.summary||last())+'</p>'
 const air=sortie(g)
 if(g.bonus[b])html+='<b>Card bonus for '+modeName[g.bonus[b]]+'</b>'
 if(order){
  const {mode,to,risk}=order
  html+='<h3>'+modeName[mode]+'</h3><h2>'+(air&&to>=land?ships[to-20]:place(to))+'</h2>'
  if(mode==='attack'){
   const f=forecast(g,picked(),to)
   html+='<p>'+f.base+' against '+f.def+'<br>'+f.mods.map(([k,v])=>k+' '+(v>0?'+':'')+v).join('<br>')+'</p><h3>Roll '+(7-f.chance)+' or more</h3>'
  }else if(air)html+='<p>'+(to>=land?'Roll 3+ to destroy '+[2,4,2][to-20]+' loads.'+(to===20?' Troops aboard are lost.':''):'Attacks here get +2 this turn. On a 6, one strength lost.')+'</p>'
  else html+='<p>'+(risk?'Daylight on the road. Lose one strength on a 1 or 2.':mode==='hold'?'Defense +'+(g.bonus[b]==='hold'?3:2)+' until the next fight or move.':'Take '+(air?'aircraft':picked().length+' unit'+(picked().length>1?'s':''))+' to '+place(to)+'.')+'</p>'
  return html+button('commit',modeName[mode],'go')+button('back','Cancel','plain')
 }
 if(air)return html+counter('air',0)+'<h3>Choose a target</h3><p>'+(g.turn===2?'Hit a ship to deny supplies, or strike troops ashore.':'Suppress one Brigade position before your ground order.')+'</p>'+button('skip','Recall aircraft','plain')
 if(pick){
  const us=at(g,pick.a),can=ready(g,pick.a)
  html+='<h3>'+place(pick.a)+'</h3>'+us.map(u=>button('unit'+u.id,unitPic(u)+'<span>'+u.name+(u.used?'<br>Spent':u.hold?'<br>Dug in':'')+'</span>','unit')).join('')
  if(can.length){
   if(can.length>1)html+=button('all','Take stack','plain')
   html+='<p>Choose a marked destination.</p>'
   if(legal().some(o=>o.mode==='hold'))html+=button('hold','Dig in','plain')
  }else html+='<p>'+(us[0]?sides[us[0].side]: 'No troops here')+'</p>'
  return html+button('back','Cancel','plain')
 }
 const free=g.units.filter(u=>u.side===b&&!u.used&&u.a>=0)
 html+='<h3>'+(free.length?'Your order':'No fresh units')+'</h3><p>'+(free.length?'Pick a counter with a white edge. Double click for the stack.':'Pass this command to continue.')+'</p>'
 html+='<div class="goals"><h3>Brigade needs</h3><p>Airstrip and one beach on turn 12.</p>'+[9,4,10].map(a=>'<div><i class="team'+g.owner[a]+'">'+(g.owner[a]?'B':'C')+'</i>'+place(a)+'</div>').join('')+'</div>'
 return html+button('pass','Pass order','plain')
}
function point(a,all=false){
 if(g.pig)return !g.over&&pigPoint(a)
 if(!human()||busy||g.over)return
 if(sortie(g)){
  if(targets(g).includes(a))order={mode:'air',to:a}
 }else{
  const dest=legal().find(o=>o.to===a&&o.mode!=='hold')
  if(dest)order={...dest,ids:pick.ids}
  else{
   const us=ready(g,a)
   pick={a,ids:us.slice(0,all?3:1).map(u=>u.id)}
   order=null
  }
 }
 paint()
}
function inspect(a){
 if(busy)return
 const text=g.pig?pigTip(a):[a>=20&&a<23?ships[a-20]:place(a),...at(g,a).map(u=>u.name+' '+u.p+(u.used?' (spent)':'')),a<20?sides[g.owner[a]]:''].filter(Boolean).join(', ')
 $('tip').textContent=text
}
function think(){
 clearTimeout(timer)
 if(!g||g.pig||menu||busy||g.over||human())return
 timer=setTimeout(()=>execute(choose(g)),opt.fast?40:650)
}
function execute(o){
 if(o.mode==='card'){
  band.play("paper");card(g,o.i);save();pick=order=null
  paint();think();return
 }
 busy=true
 const version=revision
 const previous=g.owner[o.to]
 const ev=resolve(g,o)
 ev.spread=previous!==g.owner[o.to]&&ev.advance
 save()
 order=pick=null
 animate(ev,()=>{
  if(version!==revision)return
  busy=false;paint()
  if(!menu&&g.over)finish()
  else think()
 })
}
function dieFace(n){
 const pips=['','4','08','048','0268','02468','023568'][n]
 return '<i class="die" aria-label="Die '+n+'">'+svg([...pips].map(i=>dot(8+12*(i%3),8+12*Math.floor(i/3),3.5)).join(''),40,40)+'</i>'
}
function animate(e,done){
 band.event(e)
 if(e.mode==='pass')return done()
 const version=revision
 const [,x,y]=locations[e.to],[,a,b]=locations[e.from]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const slot=document.createElement('div')
 slot.className='action'
 const angle=Math.atan2(y-b,x-a),dx=Math.cos(angle),dy=Math.sin(angle)
 const tip=group(x-32*dx,y-32*dy,1,angle*180/Math.PI,path('M0 0L-23 -13 -19 0 -23 13Z',gold))
 const trail=e.from===e.to?'':svg('<path stroke="#0b2540" stroke-width="9" d="M'+(a+26*dx)+' '+(b+26*dy)+'L'+(x-44*dx)+' '+(y-44*dy)+'"/><path stroke="#ffce46" stroke-width="5" d="M'+(a+26*dx)+' '+(b+26*dy)+'L'+(x-44*dx)+' '+(y-44*dy)+'"/>'+tip,1150,615)
 const top=y>300?Math.max(4,y-275):y+73,left=Math.min(810,Math.max(8,x-164))
 if(pan.zoom!==1||pan.dx||pan.dy){
  const focus=pan.zoom
  pan.dx=(575-x)*focus
  pan.dy=(307-y+(y>300?85:-85))*focus
  transform()
 }
 slot.innerHTML=trail+'<div class="fight" style="left:'+left+'px;top:'+top+'px">'+
  (e.die?dieFace(e.die):'')+'<b>'+e.name+'</b><br>'+ (e.target||place(e.to))+
  (e.f?'<div class="numbers"><span>Strength</span><span>'+e.f.base+' against '+e.f.def+'</span>'+
   e.f.mods.map(([mod,v])=>'<span>'+mod+'</span><span>'+(v>0?'+':'')+v+'</span>').join('')+
   '<span>Roll needed</span><span>'+(7-e.f.chance)+'+</span></div>':e.detail?'<br>'+e.detail:'')+'<div class="outcome">'+e.result+'</div></div>'
 $('map').append(slot)
 const ms=opt.fast?55:e.die?2600:850
 if(!opt.fast&&!reduced&&e.die)slot.querySelector('.die').animate([{transform:'rotate(-430deg) scale(.6)'},{transform:'rotate(12deg) scale(1.13)'},{transform:'rotate(0) scale(1)'}],620)
 slot.querySelector('.outcome').animate([{opacity:0},{opacity:1}],{duration:70,delay:ms*.33,fill:'backwards'})
 if(e.advance&&!opt.fast&&!reduced){
  const target=document.querySelector('[data-act="at'+e.to+'"] .stack')
  const moving=g.units.filter(u=>e.ids.includes(u.id)&&u.a>=0)
  setTimeout(()=>{
   if(version!==revision||e.mode!=='attack')return
   target.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'})
  },ms*.5)
  setTimeout(()=>{
   if(version!==revision)return
   const origin=document.querySelector('[data-act="at'+e.from+'"] .stack')
   if(origin)origin.innerHTML=(e.from>=land?counter('ship',1):'')+at(g,e.from).map(unitPic).join('')
   const el=document.createElement('div')
   el.style.cssText='position:absolute;left:'+a+'px;top:'+b+'px;translate:-50% -50%;display:flex'
   el.innerHTML=moving.map(unitPic).join('')
   slot.append(el)
   el.animate([{transform:'none'},{transform:'translate('+(x-a)+'px,'+(y-b)+'px)'}],{duration:450,fill:'forwards'})
  },ms*.7)
 }
 if(e.spread&&!opt.fast&&!reduced)setTimeout(()=>{
  if(version!==revision)return
  const ink=$('ink'+e.to)
  ink.setAttribute('opacity','.72')
  const frames=[0,320].map(radius=>({clipPath:'circle('+radius+'px at '+x+'px '+y+'px)'}))
  ink.animate(g.owner[e.to]?frames:frames.reverse(),{duration:650,fill:'forwards',easing:'ease-out'}).onfinish=()=>ink.getAnimations().forEach(a=>a.cancel())
 },ms*.73)
 setTimeout(()=>{slot.remove();done()},ms+(e.advance&&!opt.fast?520:0))
}
function finish(){
 if(g.pig)return pigFinish()
 const beach=g.owner[4]&&g.owner[10]?'both beaches':g.owner[4]?'Playa Larga':'Playa Girón'
 const result=g.winner?'The Brigade held the airstrip and '+beach+' long enough to fly in a government.':
 g.owner[9]?'Cuba cut off the Brigade at the airstrip by retaking both beaches.':
 g.owner[4]||g.owner[10]?'The Brigade held '+beach+', but Cuba denied it the airstrip.':'Cuba secured the airstrip and both beaches.'
 const then=g.winner?'In 1961 the ammunition ran short and the landing collapsed on the third day.':
 'In 1961 the Brigade left Playa Larga on the second morning and lost Girón the next day.'
 sheet('end',sides[g.winner]+' wins',`<h3>Evening of 19 April</h3><h2>${result}</h2><p>${then}</p>
 <div class="line">${button('history','What happened','go')} ${button('log','Report','plain')} ${button('quit','Title','plain')}</div>`)
}
const effect={hold:'Dig in for +3 instead of +2.',march:'March two roads in safety, even to a vacant enemy stop.',attack:'Add 2 to the next attack.',ammo:'Recover two supply loads.'}
function hand(){
 let b=active(g)
 sheet('hand','Event cards',[b,1-b].map(side=>'<h2>'+sides[side]+'</h2>'+g.hands[side].map(i=>{
  const [n,t,k]=cards[side][i]
  return '<p><strong>'+n+'</strong><br>'+t+'<br>'+effect[k]+' '+(side===b&&human()&&!g.played[b]&&!busy?button('play'+i,'Play','plain'):'')+'</p>'
 }).join('')).join('')+'<p>One card per side each turn. Unused bonuses expire at the turn’s end.</p>','wide')
}
function takeHome(){
 const editions=[['Print and play','Print-and-Play'],['Rules for two','Rules'],['What happened','What-Happened']]
 const files=editions.map(([label,name])=>'<tr><th>'+label+'</th>'+['Letter','A4'].map(size=>
  '<td><a download href="downloads/Bay-of-Pigs-'+name+'-'+size+'.pdf">'+size+'</a></td>').join('')+'</tr>').join('')
 const links='<table id="editions"><tbody><tr><th>The game</th><td colspan="2"><a download href="downloads/Bay-of-Pigs.html">One file for your browser</a></td></tr>'+files+'<tr><th>Board in one piece</th><td colspan="2"><a download href="downloads/Bay-of-Pigs-Board.pdf">Large sheet</a></td></tr></tbody></table>'
 const address='<p>For the free PDFs in US Letter and A4, visit</p><h2>lerugray.github.io/bay-of-pigs</h2><p>Choose Take it home on the title screen.</p>'
 sheet('homekit','Take it home',(document.getElementById('credits')?'':'<p>Save the game and open it in your browser. It plays without a connection.</p>')+'<p>The printed set includes the board, counters, cards, player aids and the solo parody. Print at actual size.</p>'+
  (document.getElementById('credits')?address:links)+'<p>Free to print and share, not for sale.</p>')
}
function act(a,e){
 if(a==='homekit')return takeHome()
 if(a==="continue"){close();return g.over?finish():pigAct("next")}
 let i=Number(a.match(/\d+$/)?.[0])
 if(a==='prev'||a==='more')return pageTurn(a==='prev'?-1:1)
 if(a==='close')return close()
 if(a==='setup')return setup()
 if(a==='settings')return options()
 if(a==='menu')return openMenu()
 if(a==='saves')return openSaves()
 if(a==='designer')return sheet('designer','From the designer','<div id="letter">'+designer.slice(21)+'</div>')
 if(a==='guide')return sheet('guide','Roads and units',fieldGuide,'wide')
 if(a==='history')return sheet('history','What happened',historyPage,'wide')
 if(a==='parody')return parody()
 if(a==='pig')return newPig()
 if(a==='help')return sheet('help','How to play',g?.pig?pigRules:rulesPage+(g?'':button('setup','Choose a side','go')),'wide')
 if(a==='start'){
  display(Object.assign(start(Math.floor(Math.random()*4294967296),opt.seat,opt.on,opt.uncertain),{id:Date.now()}))
  save();return
 }
 if(a==='quit'){save();if(warning)return openSaves();display(null);return}
 if(a.startsWith('load'))return display(saves()[i].g)
 for(const k of ['seat','cards','policy','fast','mute'])if(a.startsWith(k)){
  opt=set({[({cards:'on',policy:'uncertain'})[k]||k]:k==='seat'?i:!!i})
  if(['fast','mute'].includes(k)){audioUpdate();return options()}
  return setup()
 }
 if(a==='save'){save(true);return openSaves()}
 if(a==='log')return sheet('log',g.pig?'Back issues':'Report',g.log.slice().reverse().map(([t,s])=>'<p><b>'+t+'</b> &nbsp; '+s+'</p>').join(''),'wide')
 if(a==='news')return sheet('news','Washington',g.news.map(([n,alt,t])=>'<h3>'+dateOf(t)+'</h3><b>'+events[n][0]+'</b><p>'+(alt?'Alternative. '+events[n][3]:events[n][1])+'</p><small>'+events[n][2]+'</small>').join(''))
 if(a==='hand'&&!g.over&&!busy)return hand()
 if(a==='end')return finish()
 if(['out','fit','in'].includes(a))return zoom(a)
 if(busy||!g||g.over)return
 if(a.startsWith('at'))return point(i,e.detail>=2)
 if(g.pig)return pigAct(a,i)
 if(!human())return
 if(a.startsWith('play')){close();return execute({mode:'card',i})}
 if(a==='skip'){g.air=false;log(g,'Aircraft recalled.');save()}
 if(a==='pass')return execute({mode:'pass'})
 if(a==='back'){if(order)order=null;else pick=null}
 if(a==='commit'&&order)return execute(order)
 if(a==='all')pick.ids=ready(g,pick.a).map(u=>u.id)
 if(a==='hold')order={to:pick.a,mode:'hold',ids:pick.ids}
 if(a.startsWith('unit')&&ready(g,pick.a).some(u=>u.id===i)){
  if(pick.ids.includes(i)&&pick.ids.length>1)pick.ids=pick.ids.filter(id=>id!==i)
  else if(!pick.ids.includes(i))pick.ids.push(i)
 }
 paint()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset.act
 if(a)act(a,e)
})
document.addEventListener('mouseover',e=>{
 const el=e.target.closest('.area')
 if(el)inspect(+el.dataset.act.slice(2))
 else if($('tip'))$('tip').innerHTML=''
})
onkeydown=e=>{
 if(e.key==='Escape'){
  if(menu)close()
  else if(g){if(order||pick)act('back',e);else openMenu()}
 }
 if(menu&&overlay.querySelector('.pages')&&['ArrowLeft','ArrowRight'].includes(e.key))pageTurn(e.key==='ArrowRight'?1:-1)
 if(!menu&&g&&e.key==='0')zoom('fit')
}
function audioUpdate(){band.update()}
