const distractions=['A parade','A new name for the gulf','A gold ballroom','A very precise strike on four sheds']
const headlines=[
 ['Parade laps itself, asks who’s in front','Band stops for breath. Question slips in','Parade six miles long, street only five','Pig awards himself both ends of ribbon'],
 ['Gulf declines to turn around when called','Fishing boat returns with old name intact','Pig renames gulf. Tide takes sign out','New gulf opens in exactly the same place'],
 ['Gold floor so bright nobody can find it','One folding chair fills ballroom to capacity','Pig opens ballroom, waltzes with reflection','Ballroom gets second coat of gold. Still no ball'],
 ['Four sheds still standing. Mud very precise','Paper settles. All four sheds demand a correction','Feathers fall on four sheds in alphabetical order','Pig announces pinpoint splash. Mud confirms'],
 'Question heard clearly over solo for tuba','Domino players move the discussion back to the table','Pig takes front page, requests larger page',
 'The Files are still there.'
]
const neighbors=[['Domino tables','domino',4],['Brass band','band',9],['Grandmother’s chair','chair',11],['Fishing boat','boat',10]]
const stage=[4,11,10,9,6,8,17,3,5]
const pigRules=`<p>A Pig in a long red tie wades ashore. Someone has asked about the Files. For three days he tries to put anything else on page one.</p>
<h3>Win four of six editions</h3><p>Each edition brings a Distraction to the pink Pig. Pick the Question or a neighbor, then a marked stop. Make up to two moves before you go to press. You can move a piece twice. The next location is in the forecast.</p>
<p>The Question can travel two roads, neighbors one. The fishing boat can jump between Playa Larga, Caleta del Rosario, Punta Perdiz, Playa Girón and Caleta Buena. Follow the printed roads anywhere on land.</p>
<h3>Go to press</h3><p>Roll a die. Get 7 with help to keep the Question on page one. The Question adds 3 on the spot or 1 next door. Each neighbor on the spot adds 1, plus 2 for the best reply. A natural 1 always gives the Pig the lead.</p>
<p>Send the band for a parade, the boat for a new gulf, the chair for a ballroom and the domino tables to count the sheds.</p>`
function pigCut(){
 return svg(group(140,105,1,-8,
 path('M-85 -31L-105 -95Q-64 -91 -46 -60Q0 -70 39 -59L92 -94 78 -33Q119 75 21 69L77 115 -75 122 -50 61Q-111 37 -85 -31Z')+
 path('M-79 -30L-94 -84 -44 -51Q-3 -64 41 -51L81 -79 70 -30Q98 35 40 50Q-60 75 -79 4Z',pink)+
 dot(26,-25,12,white)+dot(-34,-25,12,white)+dot(23,-24,6)+dot(-36,-21,6)+
 path('M-65 -34L-24 -52 -19 -43Z M13 -43L16 -51 51 -38Z')+
 path('M-49 13Q-53 -10 -5 -9Q40 -8 39 11Q42 37 -9 34Q-44 38 -49 13Z',red)+
 dot(-28,14,7)+dot(16,12,7)+path('M-32 56H6L0 71 13 147 0 161 -23 150 -16 71Z','#e82329')+
 path('M-130 108L-43 99 -55 110 96 88 133 113 15 120 -4 114 -94 130Z',aqua)),290,265)
}
function parody(){
 page.classList.add('parody')
 sheet('parody','The Bay of Pig',`<div style="float:right;width:225px">${pigCut()}</div><h2>A parody</h2><p>Six turns in about ten minutes</p><p>Someone asked about the Files. Here comes a Pig in a long red tie with a parade permit.</p><p>You have the people on the beach and one Question. Keep it on the front page four times in three days.</p><div class="line">${button('pig','Play','go')}</div>`,'pigpaper')
}
function newPig(){
 const s={pig:true,publicSeed:Math.random()*4294967296>>>0,id:Date.now(),turn:1,log:[],score:0,moves:2,actors:[11,...neighbors.map(n=>n[2])]}
 s.news=pubShuffle(s,[0,1,2,3,...pubShuffle(s,[0,1,2,3]).slice(0,2)])
 s.stops=pubShuffle(s,stage).slice(0,6)
 s.stops[0]=10
 if(s.stops[1]===10)s.stops[1]=4
 display(s);save()
 band.play("mud")
}
const spot=()=>g.stops[g.turn-1]
const item=()=>g.news[g.turn-1]
const bestReply=()=>[2,4,3,1][item()]
const actor=i=>i?neighbors[i-1][0]:'The Question'
const face=i=>i?counter(neighbors[i-1][1],3):'<span class="counter team3 question">?</span>'
const shores=[4,6,10,11,16]
function pigReach(i,a){
 let from=g.actors[i]
 return a!==from&&a<land&&(dist[from][a]<=(i?1:2)||(i===4&&shores.includes(a)&&shores.includes(from)))
}
function bonus(){
 return g.actors.reduce((v,a,i)=>v+(i?(a===spot()?i===bestReply()?3:1:0):[3,1][dist[a][spot()]]||0),0)
}
function pigTip(a){
 return [place(a),spot()===a?distractions[item()]:'',...g.actors.map((p,i)=>p===a?actor(i):'')].filter(Boolean).join(', ')
}
function paintPig(){
 const t=g.turn
 $('pieces').innerHTML=locations.slice(0,land).map((_,a)=>{
  let b=g.actors.map((j,i)=>a===j?face(i):'').join('')
  if(a===spot())b=counter('pig',2)+b
  return node(a,b,'',pigTip(a),[a===spot()?'goal':'',pick&&pigReach(pick.i,a)?'target':'',pick&&g.actors[pick.i]===a?'current':''].join(' '))
 }).join('')
 $('top').innerHTML=`<strong>The Bay of Pig</strong><span>Day ${Math.ceil(t/2)}, ${t%2?'Morning':'Evening'}</span><span>Edition ${t} of 6</span><b>Question ${g.score} &nbsp; Pig ${t-1-g.score+(g.printed?1:0)} &nbsp; &nbsp; Win four</b>${button('log','Back issues')}${button('help','Rules')}${button('menu','Menu')}`
 let next=g.stops[t]
 $('commands').innerHTML=g.printed?
 '<h2>Front page</h2><p>'+g.lead+'</p><h3>Die '+g.roll+' + '+g.help+'</h3><p>'+g.result+'</p>'+button(g.over?'end':'next',g.over?'Result':'Next','go'):
 '<h2>'+distractions[item()]+'</h2><b>'+place(spot())+'</b><p>'+(pick?'Choose a marked stop.':g.moves?'Pick a piece to move.':'Ready for press.')+'</p>'+
 g.actors.map((a,i)=>button('actor'+i,face(i)+actor(i),'unit '+(pick?.i===i?'chosen':''))).join('')+
 '<b>Moves left &nbsp; '+g.moves+' of 2</b><p>Roll '+Math.max(2,7-bonus())+'+ to lead. Help +'+bonus()+'.</p>'+button('press','Go to press','go')
 $('tape').innerHTML=button('help','Best reply &nbsp; '+actor(bestReply()))+button('help',next!=null?'Next &nbsp; '+distractions[g.news[t]]+' at '+place(next):'Last edition')+button('log',last())
 $('tip').textContent=''
}
function pigPoint(a){
 if(!g.moves||g.printed)return
 if(pick&&pigReach(pick.i,a)){
  g.actors[pick.i]=a
  band.play(["paper","dominoes","paper","chair","mud"][pick.i])
  g.moves--
  pick=null;save()
 }else{
  const i=g.actors.indexOf(a)
  pick=i<0?null:{i}
 }
 paint()
}
function pigAct(a,i){
 if(a==='back')pick=null
 if(a.startsWith('actor')&&g.moves&&!g.printed)pick={i}
 if(a==='press'&&!g.printed){
  g.help=bonus();g.roll=pubDie(g)
  const ok=g.roll>1&&g.roll+g.help>=7
  g.score+=+ok
  let pool=headlines[item()].slice(ok?0:2,ok?2:4)
  if(ok&&g.actors[2]===spot())pool.push(headlines[4])
  if(ok&&g.actors[1]===spot())pool.push(headlines[5])
  if(!ok)pool.push(headlines[6])
  g.lead=pubShuffle(g,pool).find(n=>!g.log.some(row=>row[1].includes(n)))||pool[0]
  g.result=ok?'The Question gets page one.':'The Pig gets page one.'
  log(g,g.lead+'. '+g.result)
  g.printed=true;pick=null
  if(g.turn===6){g.over=true;log(g,headlines[7])}
 }
 if(a==='next'&&g.printed){band.play("grunt");g.printed=false;g.moves=2;g.turn++}
 save();paint()
 if(a==='press')sheet('edition','The Beach Gazette',`<h3>Edition ${g.turn} from ${place(spot())}</h3><h1>${g.lead}</h1><p>Die ${g.roll} + help ${g.help} = ${g.roll+g.help}. ${g.result}</p>${button('continue',g.over?'Last edition':'Next edition','go')}`,'pigpaper')
}
function pigFinish(){
 sheet('end','The Beach Gazette',`<h3>Final edition, day three</h3><h1>${headlines[7]}</h1><p>${g.score>=4?'The beach wins.':'The Pig wins.'} The Question made page one ${g.score} time${g.score===1?'':'s'} in six editions.</p>${button('quit','Title','go')} ${button('log','Back issues','plain')}`,'pigpaper')
}
