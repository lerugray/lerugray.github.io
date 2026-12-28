// Four screens. Each impression uses the same cuts, down to the worn edges.
const navy='#0b2540', aqua='#40c7be', blue='#097689', red='#ff4c28', gold='#ffce46', pink='#ff93b3', white='#fff', green='#76b852'
function rng(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function grain(){
 const c=document.createElement('canvas'),r=rng(121)
 c.width=c.height=430
 const g=c.getContext('2d')
 for(let i=0;i<98000;i++){
  g.fillStyle=r()>.51?'#041334':'#fff'
  g.globalAlpha=Math.pow(r(),3)*.16
  g.fillRect(r()*430,r()*430,1.4,1.3)
 }
 for(let i=0;i<620;i++){
  g.globalAlpha=r()*.46
  g.fillRect(r()*430,r()*430,r()*3,r()*2)
 }
 document.body.style.setProperty('--grain','url('+c.toDataURL()+')')
}
const path=(d,c=navy)=>`<path fill="${c}" fill-rule="nonzero" d="${d}"/>`
const group=(x,y,s,a,body)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`
const dot=(x,y,r,c=navy)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const svg=(body,w=1400,h=730)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
function palm(x,y,s,a=0,c=navy){
 const r=rng(31)
 let b=path('M-18 318Q19 145 -6 0L7 -5Q38 150 14 320Z',c)
 for(let i=0;i<21;i++) b+=path(`M${8*Math.sin(i/6)} ${i*15} l12 2 -13 2Z`,'#ffffff44')
 for(let [ang,len,sag] of [[-58,117,75],[-31,154,58],[-6,171,63],[19,140,58],[48,113,42],[119,114,-48],[153,145,-55],[178,162,-65],[212,143,-56],[236,93,-55]]){
  let d='M0 0',q=Math.sign(sag)
  for(let i=0;i<25;i++){
   let t=i/25,k=len*t,v=sag*(t*t-.51*t)
   let L=(Math.sin(t*Math.PI)*31+10)*(.55+r()*.6)
   d+=`L${k} ${v} l${L*(.45+t)} ${q*L} L${k+9} ${v+q*4}`
  }
  d+=`L${len+17} ${sag*.78} Q${len*.59} ${-sag*.42} 0 0`
  b+=group(0,0,1,ang,path(d,c))
 }
 return group(x,y,s,a,b)
}
function plane(x,y,s,a,c=navy){
 let b=path('M-88 -2Q-84 -10 -62 -10L-54 -14 -30 -14 -23 -9 -11 -9 -1 -81 13 -80 22 -10 79 -4 85 -24 95 -23 94 -2 100 0 94 2 95 23 85 24 79 4 22 10 13 80 -1 81 -11 9 -52 10Q-84 9 -88 2Z M-54 -10l7 0v4h-11z',c)
 for(let k of [-38,38]) b+=group(0,k,1,0,path('M-40 -3L-34 -6 15 -5 30 0 14 5 -34 6 -40 2Z M-39 -24L-37 0 -40 24 -41 0Z',c))
 return group(x,y,s,a,b)
}
function ship(x,y,s,c=navy){
 let b=path('M0 6L-246 -1 -268 -52 -207 -52 -201 -41 -102 -42 -102 -62 -52 -61 -48 -45 -7 -41Z M-12 -26L-12 -94H-17V-117H-84V-92H-73V-24Z M-49 -116V-129H-46V-149H-42V-118Z M-63 -135H-19V-132H-63Z M-98 -41V-96H-81V-37Z M-135 -26L-150 -139H-145L-130 -28Z M-166 -119H-114V-116H-166Z M-235 -49V-86H-232V-45Z M-196 -36V-63H-156V-38Z M-207 -38L-127 -110 -126 -108 -201 -38Z M-159 -131L-245 -48 -241 -49 -157 -127Z M-146 -137L-83 -64 -84 -69Z M-38 -62L46 -58 45 3 -45 4Z M-46 -131L29 -47 31 -47Z M-13 -58V-80H9V-57Z',c)
 for(let i=0;i<7;i++)b+=path(`M${-79+9*i} -112h6v7h-6Z`,aqua)
 for(let i=0;i<12;i++)b+=dot(-197+i*14,-30,2.2,blue)
 return group(x,y,s,0,b+path('M-259 -44l41 -2 12 10 -40 -2Z M-247 -29l60 15 -57 -7Z M-74 -88h59v3h-58Z M-47 -69l24 -4v12h-24Z',blue))
}
function masthead(){
 const letters={
 B:'M0 0H50L62 11V41L53 48 64 57V88L52 100H0ZM24 17V39H36V17ZM24 58V82H38V58Z',
 A:'M0 100L14 0H50L64 100H39L38 84H25L24 100ZM27 65H36L32 23Z',
 Y:'M0 0H26L33 39 40 0H64L45 64V100H20V64Z',
 O:'M0 10L12 0H52L64 10V90L53 100H11L0 88ZM25 19V81H39V19Z',
 F:'M0 0H58V21H26V40H51V60H26V100H0Z',
 P:'M0 0H52L64 10V55L53 66H26V100H0ZM26 19V47H39V19Z',
 I:'M0 0H26V100H0Z',
 G:'M0 10L11 0H52L64 10V34H38V20H26V80H39V63H33V45H64V90L54 100H11L0 90Z',
 S:'M0 10L12 0H52L64 10V34H39V19H26V35L64 57V90L54 100H11L0 90V65H26V81H39V66L0 44Z'}
 let line=(word,c)=>{let x=0;return [...word].map(k=>{let m=group(x,0,1,0,k===' '?'':path(letters[k],c).replace('nonzero','evenodd'));x+=k===' '?17:k==='I'?32:70;return m}).join('')}
 let ink=c=>group(0,0,'1.44 1.43',0,line('BAY OF',c))+group(0,153,'2.154 1.94',0,line('PIGS',c))
 return group(78,90,1,-2,group(-4,3,1,0,white)+ink(navy))
}
function cover(){
 let r=rng(119),b=path('M0 0H1400V730H0Z',aqua)+dot(995,294,259,red)
 for(let i=0;i<47;i++){
  let x=610+800*r(),y=265+r()*147
  b+=path(`M${x} ${y}l${r()*145} -2 -73 ${r()*5}Z`,i%4?'#ffbf5b':'#ffffff')
 }
 b+=path('M0 464L631 449 724 422 817 421 958 393 1028 414 1155 380 1400 399V730H0Z',blue)
 b+=path('M0 466L632 458 916 431 1400 424V730H0Z',aqua)
 for(let i=0;i<450;i++){
  let x=r()*1460-60,y=432+r()*210
  b+=path(`M${x} ${y}l${r()*174} -5 -59 ${r()*8}Z`,[blue,white,red][i%3])
 }
 b+=ship(744,448,.42)+ship(1153,472,1.24)
 b+=plane(804,177,.52,13)+plane(1001,191,1.09,19)+plane(883,287,.38,16)
 b+=path('M0 453L593 446 740 493 598 501 893 522 770 533 1052 561 1400 511V730H0Z')
 for(let i=0;i<180;i++){
  let x=r()*800+626,y=489+(.14*(x-626))+r()*127
  b+=path(`M${x} ${y}l${r()*153} -5 -63 ${r()*10}Z`,[blue,aqua,navy][i%3])
 }
 b+=palm(1332,334,1.14,13,blue)+palm(1260,94,2.17,-13)+palm(1429,235,1.63,16)
 b+=path('M797 730L1071 612 1230 591 1400 550V730Z')
 for(let i=0;i<95;i++){
  let x=985+r()*480,y=735-(x-970)*.324+r()*36
  b+=group(x,y,r()+.45,r()*90-54,path('M0 0Q-9 -68 -26 -96Q2 -64 6 1Z',i%5?navy:blue))
 }
 return svg(b+masthead())
}
grain()
function printMap(pig){
 const r=rng(199),w=1150,h=615
 let sea=path('M0 0H1150V615H0Z',pig?'#71bfe2':aqua),soil=path('M0 0H1150V615H0Z','#a9cb5c'),marsh='',reef='',details=''
 let shore='M-10 610L48 549 66 501 97 472 111 434 160 424 187 392 204 355 253 337 280 341 321 355 361 366 392 376 461 389 490 417 541 439 574 457 601 479 611 496 650 519 701 495 732 496 758 480 821 491 882 522 910 525 932 546 975 548 1008 536 1031 545 1099 532 1160 560'
 let coast=shore.replace(/L(.+)/,(_,pairs)=>{
  let out='',x=-10,y=610
  const n=pairs.split(' ').map(Number)
  for(let i=0;i<n.length;i+=2){
   const a=n[i],b=n[i+1]
   for(let j=1;j<=9;j++)out+='L'+(x+(a-x)*j/9+r()*6-3).toFixed(1)+' '+(y+(b-y)*j/9+r()*6-3).toFixed(1)
   x=a;y=b
  }
  return out
 })
 let clip=coast+'V-10H-10Z'
 let wet='M-10 119L154 161 263 142 323 164 415 131 503 155 580 119 631 177 693 125 789 154 832 207 891 173 961 196 1045 273 1152 252 1160 387 1054 393 1008 358 873 341 812 318 681 327 571 290 492 320 433 278 373 306 356 365 143 514 -10 663Z'
 let defs=`<defs><clipPath id="land"><path d="${clip}"/></clipPath><clipPath id="wet"><path d="${wet}"/></clipPath></defs>`
 let stroke=(d,c,t,attr='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${t}" ${attr}/>`
 for(let i=0;i<850;i++){
  let x=Math.floor(r()*w),y=Math.floor(335+r()*300)
  sea+=path(`M${x} ${y}l${Math.floor(r()*54)} -2 -12 3Z`,[blue,white,white,blue][i%4])
 }
 for(let j=0;j<4;j++)for(let i=-2;i<13;i++){
  const x=i*108+j*31,y=j*164
  let c=['#89bd58','#bad755','#94c959','#cad950','#72b957'][Math.floor(r()*5)]
  soil+=group(x,y,1,-17,path('M0 0H106V169H0Z',c)+Array.from({length:14},(_,k)=>path('M'+k*8+' 0l3 0 1 169 -4 0Z','#164f5333')).join(''))
 }
 marsh=path(wet,'#329e80')
 let rushes=''
 for(let i=0;i<1100;i++){
  let x=Math.round(r()*w),y=Math.round(110+r()*390)
  rushes+=group(x,y,(.45+r()).toFixed(2),0,path(i%3?'M-17 2L24 0 9 3Z M-7 6L11 5 4 7Z':'M-12 1H14L11 3H-6ZM-5 0L-9 -9 -3 -3 0 -15 1 -4 9 -11 4 1Z',i%3?'#66c899':'#0c7161'))
 }
 marsh+='<g clip-path="url(#wet)">'+rushes+'</g>'
 for(let i=0;i<95;i++){
  let x=Math.round(r()*w),y=Math.round(r()*506)
  const tree='M-1 0L-2 -18 -13 -12Q-10 -20 -4 -20L-14 -22Q-11 -26 -4 -23L-8 -30 -2 -27 0 -23 8 -28 5 -23Q11 -25 15 -19L4 -20 11 -13 2 -18 2 0Z'
  details+=group(x,y,(.4+r()*.65).toFixed(2),Math.floor(r()*26-13),path(tree,'#115e50')+group(13,1,.68,11,path(tree,'#115e50')))
 }
 for(let i of [1,12])details+=group(locations[i][1]-109,locations[i][2]-14,.66,0,path('M0 0V-23L18 -32V-22L36 -33V-24L50 -32V0ZM5 -26L7 -55H12V-26ZM18 -25L20 -67H26V-25Z',navy)+path('M4 -14H11V-7H4Z M16 -14H23V-7H16Z M28 -14H35V-7H28Z',gold))
 details+=group(780,406,1,-30,path('M-101 -8H85V9H-101Z',navy)+stroke('M-96 0H81',white,2,'stroke-dasharray="10 7"'))
 // Voronoi edges, clipped to the two sides of the shoreline.
 let borders='',territory=''
 for(let i=0;i<land;i++){
  const [_,x,y]=locations[i]
  let poly=[[0,0],[w,0],[w,h],[0,h]]
  for(let j=0;j<=land;j++)if(i!==j){
   let [,a,b]=j===land?['',98,363]:locations[j],f=([p,q])=>(p-(a+x)/2)*(a-x)+(q-(b+y)/2)*(b-y)
   poly=poly.flatMap((p,k)=>{
    const q=poly[(k+1)%poly.length],u=f(p),v=f(q),t=u/(u-v)
    const edge=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
    return u<=0?v>0?[p,edge]:[p]:v<=0?[edge]:[]
   })
  }
  const contour='M'+poly.map(p=>p.join(' ')).join('L')+'Z'
  borders+=stroke(contour,'#12445596',1.8,'stroke-dasharray="6 4"')
  if(!pig)territory+='<path id="ink'+i+'" d="'+contour+'" fill="'+navy+'" opacity="0"/>'
 }
 let b
 b=defs+path('M0 0H1150V615H0Z',pig?'#71bfe2':aqua)+'<g opacity=".32">'+sea+'</g>'
 b+=stroke(coast,'#79e0c5',38)+stroke(coast,white,25)+stroke(coast,'#f5cc62',21)
 b+='<g clip-path="url(#land)">'+soil+marsh+territory+borders+details+'</g>'+stroke(coast,'#216c5a',3)
 b+=`<g fill="${navy}" font-family="Archivo" font-weight="700" text-anchor="middle"><text transform="translate(78 351) rotate(-27)" font-size="21" letter-spacing="4">ZAPATA</text><text transform="translate(95 370) rotate(-27)" font-size="17" letter-spacing="5">SWAMP</text><text transform="translate(335 445) rotate(24)" font-size="23" letter-spacing="4">BAHÍA DE</text><text transform="translate(350 471) rotate(24)" font-size="24" letter-spacing="2">COCHINOS</text></g>`
 for(let [x,y] of [[391,295],[547,178],[530,383],[749,489]]){
  b+=group(x,y,.67,0,path('M-26 0V-15H6V0Z M10 4V-11H38V4Z',gold)+path('M-30 -15L-21 -24H1L10 -15Z M5 -12L14 -21H32L42 -12Z',red)+path('M-17 0V-10H-10V0Z M22 4V-6H29V4Z'))
 }
 for(let [i,j] of roads){
  if(pig&&i>=land)continue
  const [,x,y]=locations[i],[,a,z]=locations[j],d=`M${x} ${y}L${a} ${z}`
  const cause=[2,7,13].some(n=>i===n||j===n)
  b+=i>=land?stroke(d,navy,3,'stroke-dasharray="5 7"'):stroke(d,navy,cause?10:6)+stroke(d,cause?gold:white,cause?6:3)
 }
 b+=group(1087,60,1,0,dot(0,0,27,navy)+dot(0,0,25,'#a9cb5c')+path('M0 -32L7 -7 33 0 6 6 0 32 -5 5 -33 0 -6 -6Z')+path('M0 -31L6 -6 0 0Z M0 31L-5 5 0 0Z',white)+'<text x="-6" y="-35" fill="#0b2540" font-family="Archivo" font-weight="bold">N</text>')
 b+=palm(1100,477,.59,-9,navy)+palm(1037,531,.39,13,blue)+path('M929 615L1051 590 1150 575V615Z')
 return svg(b,w,h)
}
const signs={
 foot:'M1 34L4 24 10 21 10 17 7 13 4 13Q3 2 15 2Q25 2 25 11L28 13 23 13 24 17 21 17 20 21 16 21 17 23 24 26 24 34Z M15 34L30 13 31 8 34 8 37 1 39 2 36 10 36 14 23 34Z',
 tank:'M2 20L6 15H10L13 9H23L26 12H39V15H25L32 17 35 22 31 29H8Z M14 9V6H19V9Z',
 gun:'M1 28L15 18 32 5 35 9 19 22 10 30Z M12 12H17V26H12Z',
 para:'M2 15Q3 -1 19 0Q34 0 36 15Q30 10 24 15Q19 11 14 15Q7 10 2 15ZM3 14L18 27 13 14 20 25 25 14 22 25 35 14 21 29 21 34H16V28Z',
 ship:'M0 17L7 29H33L39 17H27V10H22V4H18V10H12V17Z M1 32L13 30 20 32 28 30 39 32 26 34 19 33 8 34Z',
 domino:'M5 2H22V32H5Z M24 10L34 7 39 28 25 31Z',
 band:'M1 13H21L35 5V30L21 21H1Z M10 9H13V26H10Z M16 9H19V26H16Z',
 chair:'M5 2H11L16 17H32V21H26L33 33H29L21 23 12 33H7L17 21H12Z M11 3H24L26 12H13Z',
 boat:'M1 22L38 20 31 31H9Z M17 19V1L3 19Z M20 4V19H33Z'
}
function icon(k,c=navy,bg=gold){
 let b=path(signs[k]||'',c)
 if(k==='foot')b+=path('M6 12L24 11 9 14Z M10 21L16 24 9 23Z',bg)
 if(k==='tank')for(let x of [10,17,24,30])b+=dot(x,23,2,bg)
 if(k==='gun')b+=dot(19,25,9,c)+dot(19,25,4,bg)
 if(k==='domino')b+=dot(12,8,2,bg)+dot(16,24,2,bg)+dot(10,21,2,bg)+path('M6 15H21V17H6Z',bg)
 if(k==='air')b=plane(19,17,.19,-28,c)
 if(k==='pig')b=group(0,0,.95,0,path('M4 9L1 0 14 5Q19 3 24 5L37 0 34 12Q39 23 25 25H14Q-1 21 4 9Z',c)+dot(11,11,2,white)+dot(26,11,2,white)+path('M11 16Q18 11 27 16V21H11Z',pink)+dot(16,18,1.5)+dot(22,18,1.5)+path('M15 24H23L21 27 24 36 20 39 15 36 18 27Z','#dc1828'))
 return svg(b,39,36)
}
