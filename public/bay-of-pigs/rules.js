// Sources in the field guide. The three approach roads follow FIRST, G1 to G16.
// Distances on the print are schematic. Force, modifiers and die thresholds are game values.
const sides=['Cuba','Brigade 2506'], periods=['Night','Morning','Afternoon','Evening']
const locations=[
 ['Jagüey Grande',119,53],['Australia mill',321,78],['North causeway',167,182],
 ['Pálpite',343,219],['Playa Larga',280,328],['Soplillar',518,222],
 ['Caleta Buena',888,516],['Horquita',884,222],['San Blas',704,294],
 ['Girón airstrip',759,405],['Playa Girón',713,523],['Caleta del Rosario',464,334],
 ['Covadonga mill',698,67],['Canal de Muñoz',692,180],['Yaguaramas',908,93],
 ['Cienfuegos',1063,197],['Punta Perdiz',537,444],['Guasasa',1063,449],
 ['Cienfuegos field',959,334],['Aguada',507,49],['Red anchorage',168,435],
 ['Blue anchorage',360,538],['Open sea',116,543],['Air patrol',68,297]
]
const roads=[[0,1],[0,19],[1,19],[1,2],[2,3],[3,4],[3,5],[5,4],[5,11],[4,11],[11,16],[16,10],[10,9],[10,6],[9,8],[8,7],[8,13],[12,13],[12,14],[12,19],[14,15],[14,7],[15,18],[15,17],[17,6],[20,4],[21,10],[22,20],[22,21]]
const goals=[4,9,10],land=20
const adj=locations.map((_,i)=>roads.filter(r=>r.includes(i)).map(r=>r.find(n=>n!==i)))
const dist=locations.map((_,a)=>locations.map((_,b)=>a===b?0:adj[a].includes(b)?1:99))
for(let k=0;k<land;k++)for(let row of dist)for(let j=0;j<land;j++)row[j]=Math.min(row[j],row[k]+dist[k][j])
const place=i=>locations[i][0]
// The strength of each piece is an abstraction. Entries group arrivals into six-hour turns.
// The first wave off Girón groups the 4th and 6th, the morning follow-up the redirected 3rd.
const ob=[
 [1,4,0,'foot',1,'Shore militia'],[1,10,0,'foot',1,'Village patrol'],
 [1,1,0,'foot',3,'339th Militia'],
 [1,20,1,'foot',5,'2nd Battalion'],[1,21,1,'foot',5,'4th Battalion'],[1,21,1,'foot',4,'6th Battalion'],
 [2,20,1,'foot',3,'5th Battalion'],[2,21,1,'foot',5,'3rd Battalion'],[2,21,1,'tank',5,'Light tanks'],
 [2,8,1,'para',4,'1st Airborne'],[2,1,0,'foot',3,'Matanzas school'],
 [3,12,0,'foot',2,'117th West'],[3,14,0,'foot',2,'117th East'],
 [3,1,0,'tank',4,'Column 1 tanks'],[3,1,0,'gun',3,'Howitzers'],
 [3,15,0,'foot',3,'326th Militia'],[4,12,0,'gun',2,'Anti-tank guns'],
 [4,3,0,'foot',2,'111th Militia'],[4,3,0,'foot',2,'144th Militia'],
 [5,1,0,'foot',3,'180th Militia'],[6,12,0,'foot',3,'123rd Militia'],
 [9,1,0,'foot',3,'Police battalion'],[10,14,0,'tank',4,'Eastern tanks']
]
const ships=['Houston','Río Escondido','Atlántico']
const events=[
 ['Washington calls off the second strike','Cuban aircraft can fly at dawn.','16 April, 9:30 p.m. FRUS X, 108, paragraph 1.','The strike goes ahead. No morning sortie.'],
 ['Washington orders the ships south','The ships still afloat put out to sea.','17 April, noon. FRUS X, 198, p. 435 and 231, paragraphs 49 and 59.','The convoy stays. Three more supply loads.'],
 ['Washington rules out a destroyer escort','The last run turns back.','Night of 18 to 19 April. FRUS X, 231, paragraphs 67 to 69.','An escort comes. Three loads reach Girón.'],
 ['Navy jets miss the bombers','The bombers fly too early.','19 April, 6:30 to 7:30 a.m. FRUS X, 140 and 231, paragraphs 70 to 72.','The flights meet. No morning sortie.']
]
const newsAt={1:0,3:1,9:2,10:3}
const cards=[
 [
  ['Charcoal burners','Pálpite was a village of charcoal makers.','march'],
  ['José Ramón Fernández','Fernández directs the ground forces.','attack'],
  ['Literacy campaign','Ezequiel González Díaz teaches in the swamp.','hold'],
  ['Sea Fury','Enrique Carreras flies against the ships.','attack'],
  ['Militia school','The Matanzas column reaches Pálpite.','march'],
  ['Mariano Mustelier','The militia post spots a light at sea.','hold'],
  ['Night column','The 180th arrives at Australia mill.','march'],
  ['Samuel Rodiles','The police battalion attacks Girón.','attack']
 ],
 [
  ['Pérez San Román','The Brigade commander comes ashore.','hold'],
  ['The frogmen','The demolition team marks the beach.','attack'],
  ['C-46','A transport lands before dawn.','ammo'],
  ['Tank company','Light tanks head up the coast to Larga.','attack'],
  ['The runners','Messengers carry orders to San Blas.','march'],
  ['1st Battalion','Parachutists hold the road junction.','hold'],
  ['Air drop','Scattered crates reach the beach.','ammo'],
  ['B-26','Bombers catch a column on the coast road.','attack']
 ]
]
function nextRand(seedRef) {
  seedRef.v = (seedRef.v + 0x6D2B79F5) >>> 0;
  let t = seedRef.v;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function pubRoll(s) {
  const ref = { v: s.publicSeed };
  const r = nextRand(ref);
  s.publicSeed = ref.v;
  return r;
}
const pubDie = s => 1 + Math.floor(pubRoll(s) * 6);
function pubShuffle(s, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(pubRoll(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function aiRand(mind) {
  mind.rng = (mind.rng + 0x6D2B79F5) >>> 0;
  let t = mind.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function start(seed,seat=0,on=true,uncertain=false,plans=[seed%2,(seed>>1)&1]){
 const s={seat,on,uncertain,publicSeed:seed,mind:{rng:seed^789,plans},turn:0,units:[],owner:locations.map((_,i)=>+(i>=land)),fleet:[true,true,true],ammo:5,log:[],news:[],decks:[],hands:[[],[]],bonus:['','']}
 if(on)s.decks=cards.map(row=>pubShuffle(s,row.map((_,i)=>i)))
 nextTurn(s)
 return s
}
const at=(s,a)=>s.units.filter(u=>u.a===a)
const active=s=>s.queue[0]
const ready=(s,a)=>at(s,a).filter(u=>u.side===active(s)&&!u.used)
const light=s=>[2,3].includes(s.turn%4)
const won=s=>s.owner[9]&&(s.owner[4]||s.owner[10])
const dateOf=t=>(17+Math.floor((t-1)/4))+' April, '+periods[(t-1)%4]
function log(s,text){s.log.push([s.turn,text])}
function nextTurn(s){
 if(s.turn===12){
  s.over=true;s.winner=+won(s)
  log(s,sides[s.winner]+' wins.')
  return
 }
 s.turn++
 s.queue=pubShuffle(s,[0,1,0,1,0,1])
 s.summary=sides[active(s)]+" has the first order."
 s.played=[false,false]
 s.air=light(s)&&!(s.turn===2&&s.news.some(([n,alt])=>n===0&&alt))
 s.bonus=['','']
 for(const u of s.units){u.used=false;u.hit=false}
 for(let side of [0,1])if(s.on&&s.hands[side].length<3&&s.decks[side].length)s.hands[side].push(s.decks[side].pop())
 ob.forEach(([t,a,side,kind,p,name],id)=>{
  if(t!==s.turn)return
  if(a>=land&&at(s,a).length>=3)a=a===21?20:21
  if(at(s,a).length>=3||s.owner[a]!==side&&(kind!=='para'||at(s,a).length)){
   if(a>=land){log(s,name+' cannot find a berth.');return}
   const fallback=(side?[10,4,9]:[0,1,12,14,15,19]).filter(i=>s.owner[i]===side&&at(s,i).length<3).sort((i,j)=>dist[a][i]-dist[a][j])[0]
   if(fallback===undefined)return
   a=fallback
  }
  s.summary=name+' at '+place(a)+'.'
  s.units.push({id,a,side,kind,p,name})
  s.owner[a]=side
  log(s,name+' at '+place(a)+'.')
 })
 if(s.turn in newsAt){
  const n=newsAt[s.turn],alt=s.uncertain&&pubDie(s)>=5
  s.news.push([n,alt,s.turn])
  s.summary=alt?'An alternative decision from Washington.':events[n][1]
  if(alt){
   if(n===0||n===3)s.air=false
   else s.ammo+=3
  }
  log(s,(alt?'Alternative. '+events[n][3]:events[n][0]+'. '+events[n][1]))
 }
 if(s.turn===3){
  s.ammo+=s.fleet.reduce((v,f,i)=>v+(f?[2,4,2][i]:0),0)
  for(let u of s.units)if(u.a>=land)u.a=-1
  s.summary='The Brigade has '+s.ammo+' loads ashore.'
  log(s,'Unloaded stores bring supply to '+s.ammo+'. Unlanded troops leave the bay.')
 }
}
const sortie=s=>active(s)===0&&s.air&&targets(s).length>0
function targets(s){
 const list=locations.map((_,i)=>i).filter(i=>i<land&&at(s,i).some(u=>u.side))
 if(s.turn===2)s.fleet.forEach((yes,i)=>{if(yes)list.push(i+20)})
 return list
}
function card(s,i){
 const b=active(s),hand=s.hands[b],c=cards[b][i]
 if(!hand.includes(i)||s.played[b])return
 s.played[b]=true
 hand.splice(hand.indexOf(i),1)
 if(c[2]==='ammo')s.ammo+=2
 else s.bonus[b]=c[2]
 s.summary=sides[b]+' plays '+c[0]+'.'
 log(s,s.summary)
}
function orders(s,a,units=ready(s,a)){
 if(!units.length)return []
 const b=active(s),out=[],bonus=s.bonus[b]
 if(a<land&&!at(s,a).some(u=>u.hold))out.push({to:a,mode:'hold'})
 for(let to of a===21&&s.owner[10]?[10,9]:adj[a]){
  if(to>=land)continue
  const enemy=at(s,to).some(u=>u.side!==b)
  if(enemy||at(s,to).length+units.length<=3)out.push({to,mode:enemy?'attack':'move'})
  if(a>=land||enemy||s.owner[to]!==b)continue
  for(let j of adj[to]){
   if(j>=land||j===a||(s.owner[j]!==b&&(bonus!=='march'||at(s,j).length))||at(s,j).length+units.length>3||out.some(o=>o.to===j))continue
   out.push({to:j,mode:'march',via:to,risk:!b&&light(s)&&bonus!=='march'})
  }
 }
 return out
}
const force=us=>us.reduce((v,u)=>v+u.p,0)
function forecast(s,us,to){
 const b=active(s),them=at(s,to)
 const base=force(us),def=force(them),mods=[]
 if(s.bonus[b]==='attack')mods.push(['Card',2])
 if(us[0].a>=land)mods.push(['Landing',1])
 if(them.some(u=>u.hold))mods.push(['Dug in',-Math.max(...them.map(u=>u.hold||0))])
 if(them.some(u=>u.hit))mods.push(['Air strike',2])
 if(!s.ammo)mods.push(['No stores',b?-1:1])
 if([2,7,13].includes(to))mods.push(['Crossing',-1])
 const need=4+def-base-mods.reduce((v,m)=>v+m[1],0)
 return {base,def,mods,need,chance:Math.max(1,Math.min(5,7-need))}
}
function damage(us,n){
 for(let i=0;i<n;i++){
  const u=us.filter(u=>u.a>=0).sort((a,b)=>b.p-a.p)[0]
  if(!u)return
  if(--u.p<=0)u.a=-1
 }
}
function retreat(s,them,to,from){
 let dest=adj[to].filter(i=>i!==from&&i<land&&s.owner[i]===them[0].side)
 dest.sort((a,b)=>dist[a][9]-dist[b][9])
 for(let u of them)if(u.a!==-1){
  u.a=dest.find(i=>at(s,i).length<3)??-1
  u.hold=0
 }
}
function resolve(s,o){
 const side=active(s),{mode,to,ids}=o,us=s.units.filter(u=>ids?.includes(u.id))
 let ev={...o,side,from:us[0]?.a,name:us.map(u=>u.name).join(' + '),result:''}
 if(mode==='air'){
  ev.from=23;ev.name='Cuban aircraft';s.air=false;ev.die=pubDie(s)
  if(to>=land){
   ev.target=ships[to-20];ev.rule='Hit on 3+'
   if(ev.die>=3){
    s.fleet[to-20]=false
    if(to===20)for(let u of at(s,to))u.a=-1
    ev.result='Cargo lost'
   }else ev.result='Missed the ship'
  }else{
   ev.rule='Suppression +2, hit on 6'
   const them=at(s,to)
   them.forEach(u=>{u.hit=true})
   if(ev.die>=6)damage(them,1)
   ev.result=ev.die>=6?'Suppressed, one loss':'Suppressed this turn'
  }
 }else if(mode==='pass'){
  ev.name=sides[side]; ev.result='Passed'
 }else{
  us.forEach(u=>{u.used=true;u.hold=0})
  if(mode==='hold'){
   at(s,to).forEach(u=>u.hold=s.bonus[side]==='hold'?3:2)
   ev.result='Dug in, defense +'+us[0].hold
  }else{
   ev.advance=true
   if(mode==='attack'){
    const them=at(s,to)
    ev.vs=them.map(u=>u.name).join(' + ')
    ev.f=forecast(s,us,to)
    ev.die=pubDie(s)
    ev.advance=ev.die===6||(ev.die>1&&ev.die>=ev.f.need)
    s.ammo=Math.max(0,s.ammo-1)
    them.forEach(u=>u.hold=0)
    if(ev.advance){
     damage(them,1)
     retreat(s,them,to,ev.from)
     const back=[...new Set(them.filter(u=>u.a>=0).map(u=>place(u.a)))]
     ev.result=back.length?'Retreat to '+back.join(', '):'Defense broken'
    }else{
     damage(us,1)
     ev.result='Repulsed, one loss'
    }
   }else if(o.risk){
    ev.die=pubDie(s);ev.rule='Road exposed, loss on 1 or 2'
    if(ev.die<=2)damage(us,1)
    ev.result=ev.die<=2?'Strafed, one loss':'Through safely'
   }else ev.result=mode==='march'?'Marched two roads':ev.from>=land?'Landed':'Moved'
   if(ev.advance&&us.some(u=>u.a>=0)){
    us.forEach(u=>{if(u.a>=0)u.a=to})
    s.owner[to]=side
   }else ev.advance=false
  }
  if(s.bonus[side]===mode)s.bonus[side]=''
 }
 ev.detail=ev.f?[ev.f.base+' vs '+ev.f.def,...ev.f.mods.map(([n,m])=>n+' '+(m>0?'+':'')+m),'Need '+(7-ev.f.chance)+'+'].join('. '):ev.rule
 const where=ev.target||locations[to]?.[0]
 s.summary=mode==='pass'?ev.name+' passes.':where+'. '+ev.result+'.'
 log(s,[ev.name,ev.vs?'Defenders include '+ev.vs:'',ev.target||locations[to]?.[0],ev.detail,ev.die?'Die '+ev.die:'',ev.result,ev.advance&&mode==='attack'?'Advanced':''].filter(Boolean).join('. '))
 if(mode!=='air')s.queue.shift()
 if(!s.queue.length)nextTurn(s)
 return ev
}
// Both seats score the same destinations and forecasts shown to a human.
// No knowledge of the next roll. Plans favour different roads and supply risks.
function choose(s){
 const b=active(s),plan=s.mind.plans[b],rand=()=>aiRand(s.mind)
 if(sortie(s)){
  let score=t=>t>=land?[7,9,3][t-20]+at(s,t).length*5+(plan?-6:0):force(at(s,t))*.4+adj[t].filter(j=>at(s,j).some(u=>!u.side)).length*2+(goals.includes(t)?3:0)
  return {mode:'air',to:targets(s).sort((a,c)=>score(c)-score(a))[0]}
 }
 const hand=s.hands[b]
 const available=k=>!s.played[b]?hand.find(i=>cards[b][i][2]===k):undefined
 if(s.ammo<4&&available('ammo')!==undefined)return {mode:'card',i:available('ammo')}
 let best={mode:'pass'},value=0
 for(let a=0;a<22;a++){
  let all=ready(s,a).sort((u,v)=>v.p-u.p)
  for(let n=all.length;n>0;n--){
   let us=all.slice(0,n)
   for(const o of orders(s,a,us)){
    const {to,mode}=o,atGoal=goals.includes(a),goal=goals.includes(to),strip=to===9
    const front=adj[to].some(j=>j<land&&s.owner[j]!==b)
    const near=adj[a].some(j=>at(s,j).some(u=>u.side!==b))
    const leaving=at(s,a).length===n
    const pressure=adj[to].reduce((v,j)=>v+force(at(s,j).filter(u=>u.side!==b)),0)
    let v=rand()*.85,play
    if(mode==='hold'){
     v+=pressure?3.4:goal?1.7:-1
     if(b&&goal)v+=1.6
     if(!b&&s.turn<4&&a!==4)v-=2
     if(!b&&a===10&&s.turn===1)v+=8
     play=available('hold')
    }else{
     if(mode==='attack'){
      const f=forecast(s,us,to)
      play=available('attack')
      let chance=play===undefined?f.chance:Math.max(1,Math.min(5,9-f.need))
      v+=chance*2.1-6+force(us)*.28
      if(b&&!goal)v-=4
      if(goal)v+=strip?5:3
      if(s.turn>10&&goal)v+=6
      if(!b&&plan===0&&to===4)v+=2
     }else{
      if(!b){
       const target=plan===0&&s.owner[4]&&dist[a][4]<4?4:[0,1,2,3,5,11,16].includes(a)?10:9
       v+=(dist[a][target]-dist[to][target])*2.3+n*.58
       if(dist[to][target]>=dist[a][target])v-=5
       if(front)v+=1
       if(plan&&[3,5,11,16].includes(to)&&!at(s,to).length)v+=2.2
       if(goal)v+=2
      }else{
       v+=(dist[a][9]-dist[to][9])*1.9
       if(goal)v+=1.6
       if(strip&&at(s,to).length<2)v+=2.5
       if(pressure)v+=1.2
       if(a===8&&plan===1&&s.turn<6)v-=8
       if(a===8&&!plan&&to===9&&at(s,9).length<2)v+=5
       if(!goal&&!front)v-=2
      }
      if(o.risk){play=available('march');if(play===undefined)v-=plan?1:2}
     }
     if(a>=land)v+=20+n*2+(strip?4:0)
     else if(atGoal&&leaving){
      if(b&&((a===10||a===9)&&!(!s.owner[9]&&to===9)||a===4&&near))v-=13
      if(!b&&(a===9||a===10)&&!goal)v-=13
     }
     if(b&&!plan&&a===4&&to===11&&at(s,a).length>1&&n===1&&s.turn<6)v+=6
     if(b&&plan&&a===4&&to===11&&s.owner[4])v-=6
     if(b&&a===10&&to===9&&at(s,9).length===0&&n===1)v+=3
     if(b&&to===10&&at(s,to).length===0)v+=5
     if(b&&atGoal&&leaving&&s.owner[a]&&mode==='move'&&!goal)v-=14
     if(b&&[9,10].includes(a)&&!goal&&at(s,a).length<=3)v-=12
     if(b&&a===10&&to===9&&at(s,9).length>=2&&s.owner[9])v-=8
     if(b&&[9,10].includes(a)&&goal&&s.owner[to]&&at(s,to).length>=1&&at(s,a).length<=2)v-=10
    }
    if(v>value){
     value=v
     best=play===undefined?{...o,ids:us.map(u=>u.id)}:{mode:'card',i:play}
    }
   }
  }
 }
 return best
}
