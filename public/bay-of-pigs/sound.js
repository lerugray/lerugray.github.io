// The browser may only start the band on a gesture. File previews use media elements
// since local files cannot be fetched into a Web Audio buffer on all browsers.
const band=(()=>{
 const ext=new Audio().canPlayType('audio/ogg; codecs="vorbis"')?'ogg':'m4a'
 const local=location.protocol==='file:'
 let ctx,master,started=false,resuming=false
 const channels={},cache=new Map()
 const volume=()=>opt.mute?0:opt.volume*.01
 function level(){
  if(master)master.gain.setTargetAtTime(volume(),ctx.currentTime,.012)
  for(let part of Object.values(channels))if(part?.audio)part.audio.volume=volume()
 }
 async function cue(channel,name,loop=false){
  if(!started)return
  const old=channels[channel]
  if(channel!=='fx'&&old?.name===name)return
  if(old?.audio)old.audio.pause()
  if(old?.source){
   const now=ctx.currentTime
   old.gain.gain.setTargetAtTime(0,now,.075)
   old.source.stop(now+.4)
  }
  const part=channels[channel]={name}
  if(!name)return
  const url='sound/'+name+'.'+ext
  try{
   if(local){
    const a=part.audio=new Audio(url)
    a.loop=loop;a.volume=volume()
    await a.play()
   }else{
    if(!cache.has(name))cache.set(name,fetch(url).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)))
    const buffer=await cache.get(name)
    if(channels[channel]!==part)return
    const source=part.source=ctx.createBufferSource(),gain=part.gain=ctx.createGain()
    source.buffer=buffer;source.loop=loop
    gain.gain.value=channel==='fx'?1:0
    gain.gain.setTargetAtTime(1,ctx.currentTime,.08)
    source.connect(gain).connect(master)
    source.start(ctx.currentTime+(channel==='music'&&!loop?.38:0))
   }
  }catch(err){if(err.name!=='AbortError'&&channels[channel]===part)console.warn('Sound unavailable',name,err.message)}
 }
 function update(){
  if(!started)return
  level()
  if(opt.mute)return
  const pig=g?.pig||menu==='parody'
  const night=g&&!pig&&[0,1].includes(g.turn%4)
  const music=g?.over?(pig?'raspberry':g.winner?'brigade':'cuba'):pig?'pig':!g?'title':night?'causeway':'watch'
  cue('music',music,!g?.over)
  cue('bed',g?.over?null:night?'swamp':'surf',true)
 }
 function unlock(){
  if(!started){
   started=true
   if(!local){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);master.gain.value=volume()}
  }
  if(ctx?.state==='suspended'&&!resuming){
   resuming=true
   ctx.resume().catch(err=>{
    if(err.name!=='InvalidStateError')console.warn('Sound cannot start',err.message)
   }).finally(()=>{resuming=false})
  }
  update()
 }
 function play(name){if(!opt.mute)cue('fx',name)}
 function event(e){
  if(opt.fast||e.mode==='pass')return
  const kinds=g.units.filter(u=>e.ids?.includes(u.id)).map(u=>u.kind)
  play(e.mode==='air'?'fighter':e.from>=land?'ship':e.mode==='attack'?
   (kinds.includes('gun')?'field-guns':kinds.length>1?'machine-gun':'rifles'):
   e.die?'die':kinds.includes('tank')?'tank':e.mode==='hold'?'paper':'trucks')
 }
 document.addEventListener('pointerdown',unlock)
 document.addEventListener('keydown',unlock)
 return {update,play,event,channels}
})()
