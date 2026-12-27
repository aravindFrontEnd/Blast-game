function assetUrl(name){
 return name==='bg'?'bg.jpg':name+'.png'
}
'use strict'
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false})
const gold='#ffcc34', cream='#fff5d9', rand=Math.random, sin=Math.sin
const art={}
async function load(name){
 const im=new Image()
 im.src=assetUrl(name)
 await im.decode()
 art[name]=im
}
// The masks use the recording's 612 by 1020 coordinate system.
let shadowPass=false
function piece(name,x,y,path,even=false){
 const im=art[name], sheet=document.createElement('canvas')
 sheet.width=im.width;sheet.height=im.height
 const g=sheet.getContext('2d')
 g.scale(2,2);g.translate(-x,-y)
 g.clip(new Path2D(path),even?'evenodd':'nonzero')
 g.drawImage(im,x,y,im.width/2,im.height/2)
 // Cache silhouettes instead of filtering each moving part every frame.
 const silhouette=document.createElement('canvas')
 silhouette.width=sheet.width;silhouette.height=sheet.height
 const ctx=silhouette.getContext('2d')
 ctx.drawImage(sheet,0,0)
 ctx.globalCompositeOperation='source-in'
 ctx.fillStyle='#00191b';ctx.fillRect(0,0,sheet.width,sheet.height)
 return (px,py)=>c.drawImage(shadowPass?silhouette:sheet,x-px,y-py,im.width/2,im.height/2)
}
let body,front,back,light,closed,toast,ropes
function prepare(){
 body=piece('body',185,758,'M264 777 Q262 761 281 761 L320 761 Q339 761 338 777 Q350 776 349 788 A112 112 0 1 1 254 788 Q251 778 264 777')
 light=piece('light',370,104,'M376 239 L403 212 L414 210 Q433 191 444 204 L421 144 Q416 128 426 126 L458 112 Q477 106 482 123 L504 181 Q508 195 496 199 L466 212 L468 222 L539 296 Q556 315 539 326 L545 328 L494 374 L490 370 Q478 380 458 357 L392 282 L402 269Z')
 closed=piece('closed',286,326,'M293 351Q292 333 313 333L372 331Q390 332 390 346L392 382L401 378L394 397L402 497Q402 522 386 524L384 529L320 530L316 525Q302 525 301 509Z')
 toast=piece('toast',418,140,'M425 187Q456 151 485 152L489 143L492 151Q526 157 546 199L484 192L477 255L480 256Q473 221 502 222Q531 235 549 227Q590 227 565 265L563 282L571 290L568 305L564 305L562 285L557 309Q556 322 542 320L486 313Q477 313 483 263L476 261Q475 300 459 280L462 277Q476 293 474 258L472 250L476 249L482 192Z')
 front=piece('tools',64,540,'M414 733Q318 740 226 695L193 665L181 665L155 628C91 644 42 566 97 549C146 536 195 582 172 616L193 641L221 653Z M155 611C181 577 94 547 92 577Q91 617 155 611Z',true)
 back=piece('tools',64,540,'M410 598Q303 600 220 642L191 669L181 669L147 708C97 695 42 766 85 784C124 801 181 760 164 718L192 692L218 679Z M146 725C164 749 102 780 91 761Q85 733 124 724Z',true)
 ropes=['red','blue'].map((n,i)=>{
  const s=document.createElement('canvas');s.width=108;s.height=410
  const g=s.getContext('2d',{willReadFrequently:true})
  for(let j=0;j<410;j++){
   const center=i?38-j*.023:25-2*sin(j/75)
   g.drawImage(art[n],center*2-54,j,108,1,0,j,108,1)
  }
  const data=g.getImageData(0,0,108,410)
  for(let j=0;j<data.data.length;j+=4){
   let [r,v,b]=data.data.subarray(j,j+3)
   if(v>r+16 && v>b-15)data.data[j+3]=0
  }
  g.putImageData(data,0,0)
  const braid=document.createElement('canvas')
  braid.width=108;braid.height=1100
  const brush=braid.getContext('2d')
  const head=i?156:144,repeat=i?88:82
  brush.drawImage(s,0,0)
  for(let y=head;y<550;y+=repeat){
   brush.clearRect(0,2*y,108,2*repeat)
   brush.drawImage(s,0,2*(head-repeat),108,2*repeat,0,2*y,108,2*repeat)
  }
  return braid
 })
}
function at(x,y,a,s,fn,sy=s){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy);fn();c.restore()
}
function oval(x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()
}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent');oval(x,y,r,r,g)
}
function label(str,x,y,size,color=cream,align='center'){
 c.font=size+'px Lilita, sans-serif';c.textAlign=align
 c.fillStyle='#072429bc';c.fillText(str,x,y+size*.075)
 c.fillStyle=color;c.fillText(str,x,y)
}
let audio,muted=false
function sound(f,end,time,noise=false){
 if(!audio||muted)return
 const a=audio,t=a.currentTime,g=a.createGain(),o=noise?a.createBufferSource():a.createOscillator()
 if(noise){
  o.buffer=a.createBuffer(1,Math.floor(a.sampleRate*time),a.sampleRate)
  const d=o.buffer.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=2*rand()-1
 }else{
  o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+time)
 }
 g.gain.value=.14;g.gain.exponentialRampToValueAtTime(.001,t+time)
 o.connect(g).connect(a.destination);o.start();o.stop(t+time)
}
let level=2,hits=1,streak=2,best=2,state='ready',side=0,target=0,ignition=0,since=0,limit=850,reaction=0,reason='',clock=0,now=0,pose=-1
try{best=Math.max(best,+localStorage.fuseBest||0)}catch{}
const dual=()=>level>=3
function round(){
 state='wait';since=now;side=dual()?-1:0
 limit=dual()?Math.max(660,1700-(level-3)*250):850
 target=dual()?Math.floor(rand()*2):0
 ignition=now+900+rand()*900
}
function fail(msg){
 state='lost';reason=msg;since=now;streak=0
 sound(160,28,.68);sound(0,0,.55,true)
}
function act(key){
 if(!playing||document.hidden)return
 advance(performance.now())
 if(!audio && window.AudioContext)audio=new AudioContext()
 audio?.resume()
 if(key==='m'){muted=!muted;return}
 if(state==='ready'||state==='lost'){
  if(state==='lost'){if(now-since<300)return;level=2;hits=0}
  round();sound(390,670,.12);return
 }
 if(state==='won')return
 if(key!=='cut'){
  if(dual()){side=key==='left'?0:1;sound(450,310,.05)}
  return
 }
 if(side<0)return
 sound(0,0,.095,true)
 if(state==='wait')return fail('TOO SOON!')
 if(side!==target)return fail('WRONG FUSE!')
 if(now>=ignition+limit)return fail('BOOM!')
 state='won';since=now;reaction=Math.max(0,Math.round((now-ignition)/10)*10)
 streak++;hits++;best=Math.max(streak,best)
 try{localStorage.fuseBest=best}catch{}
 sound(550,1100,.24)
}
window.onkeydown=e=>{
 const key={ArrowLeft:'left',ArrowRight:'right',a:'left',d:'right',' ':'cut',Enter:'cut',m:'m'}[e.key]
 if(key&&!e.repeat){e.preventDefault();act(key)}
}
canvas.onpointerdown=e=>{
 const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)*612/b.width,y=(e.clientY-b.top)*1020/b.height
 if(y>935&&dual()&&state!=='lost'){
  const delta=x-306
  act(Math.abs(delta)<55?'cut':delta<0?'left':'right');return
 }
 act(x>530&&y<100?'m':!dual()||Math.abs(x-306)<85?'cut':x<306?'left':'right')
}
document.onvisibilitychange=()=>{clock=performance.now()}
const X=i=>dual()?200+212*i:301
const topY=()=>dual()?282:234
function ropeX(i,y,t){
 const p=(770-y)/(770-topY())
 return X(i)+(dual()?(i?-1:1)*(22-15*p):-5*p)+sin(p*5+t*2)*8
}
function fuse(i,t,age){
 const cut=state==='won'&&i===target
 const start=cut?702:topY(),sheet=ropes[i]
 for(let j=0;j<774-start;j+=8){
  let y=start+j,x=ropeX(i,y+4,t),h=Math.min(8,774-y)
  c.drawImage(sheet,0,2*j,108,2*h,x-27,y,54,h+.5)
 }
 if(cut){
  at(ropeX(i,680,t)+(i?1:-1)*age*.27,675+age*age*.0008,age*.002,1,()=>{
   c.strokeStyle='#3a2416';c.lineWidth=13;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-32,-150,25,-382);c.stroke()
   c.drawImage(sheet,0,42,108,170,-27,-75,54,85)
  })
 }
}
function bomb(i,t,age,lx,ly){
 const s=dual()?.92:1,x=X(i),y=dual()?881:891
 const jump=state==='won'&&age>360?Math.max(0,sin((age-360)/150))*-44:0
 at(x,y+jump,dual()?(i?-1:1)*.19+.035*sin(3*t):.02*sin(t*3),s,()=>{
  body(301,891)
  for(const dx of [-38,42]){
   const blink=sin(t*3.2+i)>.992||(state==='won'&&i===target&&age<540)
   at(dx,-9,0,1,()=>{
    oval(0,0,26,37,'#071419')
    if(blink){glow(-7,-14,26,'#ffe7d69a');return}
    oval(0,0,25,36,cream)
    const a=Math.atan2(ly-y,lx-x-dx),px=14*Math.cos(a),py=19*sin(a)
    oval(px,py,9,11,'#05191a');oval(px-3,py-4,3.7,4,'white');oval(px+3,py-1,1.6,2,'white')
   })
  }
 })
}
function scissors(layer,age){
 const size=dual()?.79:1
 const shut=(state==='won'||state==='lost')?Math.min(1,age/45):0
 const angle=dual()?-(pose+1)*Math.PI/2:0
 at(dual()?306+118*pose:230,dual()?672:662,angle,size,()=>{
  at(0,0,(layer?-1:1)*.365*shut,1,()=>{
   if(layer){
    front(230,662)
    if(shadowPass)return
    c.fillStyle='#8ea8a9';c.fill(new Path2D('M5 9L104 45L12 13Z'))
   }
   else{
    back(230,662)
    if(shadowPass)return
    // Polished blade continues behind the braided cord.
    const g=c.createLinearGradient(70,-56,76,-31)
    g.addColorStop(0,'#f3ffff');g.addColorStop(.55,'#91aeb4');g.addColorStop(.59,'#486e78')
    c.fillStyle=g;c.fill(new Path2D('M52 -44 Q74 -51 99 -56 L99 -30 L52 -12Z'))
   }
  })
  if(layer&&!shadowPass){oval(0,0,14,13,'#90620d');oval(-1,-2,12,10,gold);at(0,0,-.42,1,()=>{c.fillStyle='#482909';c.fillRect(-11,-2,22,4)})}
 },dual()&&pose>0?-size:size)
}
function flame(x,y,t){
 glow(x,y-26,62,'#ffb004ba')
 for(let k=0;k<3;k++)at(x,y,0,1-k*.25,()=>{
  c.fillStyle=['#ff9221','#ffdc39','#fffce1'][k];c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-36,-28,15,-34,15*sin(t*20),-78-7*sin(t*43))
  c.bezierCurveTo(32,-30,14,-5,0,0);c.fill()
 })
}
function sparks(x,y,t,r=1){
 at(x,y,0,r,()=>{
 c.globalCompositeOperation='lighter'
 glow(0,0,135,'#ff8300bf');glow(0,0,63,'#ffdc40');glow(0,0,26,'white')
 for(let i=0;i<65;i++){
  const p=(i*.618+t*(1.7+i%4))%1,d=p*p*115,a=i*2.4
  c.globalAlpha=1-p;c.strokeStyle=i%3?'#ffc344':'white';c.lineWidth=1+i%3
  c.beginPath();c.moveTo(d*sin(a),d*Math.cos(a)+p*p*38);c.lineTo((d+16)*sin(a),(d+16)*Math.cos(a)+p*p*38);c.stroke()
 }
 })
}
function hud(age){
 label('Level',26,52,24,cream,'left');label(level,96,52,42,gold)
 for(let i=0;i<2;i++){oval(126+21*i,43,8,8,i<hits?gold:cream);if(i>=hits)oval(126+21*i,43,5.6,5.6,'#126662')}
 at(176,53,0,.23,()=>flame(0,0,0))
 label((limit/1000).toFixed(2)+' s',190,52,25,gold,'left')
 label('Streak',26,80,22,cream,'left');label(streak,93,80,22,gold,'left')
 label('Best '+best,131,80,22,cream,'left')
 at(576,31,0,1,()=>{
 c.fillStyle=cream;c.fill(new Path2D('M-11 -4H-7L0 -10V10L-7 4H-11Z'))
 c.strokeStyle=cream;c.lineWidth=2.8;c.stroke(new Path2D(muted?'M4 -5L12 5M4 5L12 -5':'M4 -5Q9 0 4 5M8 -8Q16 0 8 8'))
 })
 if(dual()&&state!=='lost'){
  const x=306
  oval(x,991,24,24,'#ade2db88');oval(x,991,20,20,'#143636');oval(x,991,15,15,cream)
  for(const sign of [-1,1])at(x+sign*111,991,0,1,()=>{
   c.strokeStyle=pose*sign>.9?'#fff4cd77':gold;c.lineWidth=9;c.lineCap='round'
   c.stroke(new Path2D('M0 -13L'+sign*13+' 0L0 13'))
  })
 }
 if(state==='won'){
  const left=limit-reaction
  at(306,171,-.05,Math.min(1,age/110),()=>label(left<160?'PHEW!':'CLEAN!',0,0,95))
  label('Time left',240,228,27);label(left,340,228,41,gold);label('ms',409,228,26)
  label('Reaction '+reaction+' ms',306,266,26)
 }
 if(dual()&&level===3&&hits===0&&state==='wait')label('Choose a side, then tap the center to cut',306,128,23)
 if(state==='ready'||state==='lost'){
  label(state==='ready'?'Tap to start':reason,306,139,state==='ready'?43:63)
  label(state==='ready'?'Cut when the fuse sparks':'Tap to retry',306,177,26,gold)
 }
}
// Inputs and animation share one clock, including taps between two frames.
function advance(stamp){
 if(clock&&!document.hidden)now+=Math.max(0,stamp-clock)
 clock=Math.max(stamp,clock)
 if(state==='wait'&&now>=ignition){state='lit';sound(0,0,.3,true)}
 if(state==='lit'&&now>=ignition+limit)fail('BOOM!')
 if(state==='won'&&now-since>860){
  if(hits===2){level++;hits=0}
  round()
 }
}
let playing=false
function resize(){
 const scale=Math.min(2,canvas.clientWidth*Math.min(devicePixelRatio,2)/612)
 canvas.width=Math.round(612*scale)
 canvas.height=Math.round(1020*scale)
}
function frame(){
 advance(performance.now())
 const age=now-since,t=now/1000,lit=state==='lit',won=state==='won'
 const move=side<0?0:side*2-1
 pose=move
 const fy=topY(),p=lit?(now-ignition)/limit:0
 const approach=state==='wait'?Math.max(0,1-(ignition-now)/290):lit?Math.max(0,1-p*3):0
 const dir=dual()?(target?1:-1):-1
 const bx=ropeX(target,fy,t)
 const lx=(dual()?304+sin(t*3)*16:465+sin(t*3)*12)*(1-approach)+(bx-dir*66)*approach
 const ly=won?390:335+sin(t*4)*14+(dual()?0:-54)+approach*12
 c.setTransform(canvas.width/612,0,0,canvas.height/1020,0,0);c.drawImage(art.bg,0,0,612,1020)
 c.fillStyle='#064b5750';c.fillRect(0,0,612,1020)
 const count=dual()?2:1
 for(let i=0;i<count;i++){
  at(X(i),979,0,1,()=>glow(0,0,170,'#001417'),.24)
  at(X(i)+77,943,-.28,1,()=>oval(0,0,124,58,'#002b3833'))
 }
 function drawLighter(){
  if(won||lit&&p>.24){at(lx,ly+40,.1*sin(t*6),1,()=>closed(348,427));return}
  const mirror=dir===1?-1:1
  const tilt=dual()?.77+.3*sin(t*4):0
  at(lx,ly,mirror*tilt*(1-approach),mirror,()=>{
   light(463,286)
   if(state==='wait'&&ignition-now<700&&c.globalAlpha===1)
    at(-67,-61,-.77,1,()=>flame(0,0,t))
  },1)
 }
 c.save();c.globalAlpha=.18;shadowPass=true;c.translate(160,150);drawLighter();scissors(1,age);scissors(0,age);shadowPass=false;c.restore()
 drawLighter()

 if(level>=4&&state==='wait')at(524,45+age*.105,.1*sin(t*6),1,()=>toast(520,261))
 scissors(0,age)
 for(let i=0;i<count;i++){
  bomb(i,t,age,lx,ly)
  fuse(i,t,age)
 }
 scissors(1,age)
 if(lit){
  c.fillStyle='#001d1799';c.fillRect(0,0,612,1020)
  const y=fy+475*p
  for(let j=fy;j<y;j+=3)oval(ropeX(target,j,t),j,16+rand()*2,7,'#361e13')
  sparks(ropeX(target,y,t),y,t)
 }
 if(won&&age<300)sparks(bx,658,t,1-age/300)
 if(state==='lost'){
  c.fillStyle='#280a1455';c.fillRect(0,0,612,1020)
  if(age<560)sparks(X(target),835,t,5*sin(age/560*Math.PI))
 }
 hud(age)
 requestAnimationFrame(frame)
}
Promise.all([...['bg','body','tools','light','closed','toast','red','blue'].map(load),document.fonts.load('24px Lilita')]).then(()=>{prepare();resize()
 window.addEventListener('resize',resize)
 playing=true
 requestAnimationFrame(frame)})
