// Local SVG joints. Static artwork used for PNG export is kept separate.
const articulated=new Set(['paint','turn','hill','heart','skate','party','conduct'])
function perform(name,art){
 // Keep the tap area stable even when a prop moves or the character is airborne.
 if(name==='portrait'&&articulated.has(notes[st.archive]?.[2]))art+=r(15,182,360,278,0,'transparent')
 return act('perform','<g data-part="'+name+'">'+art+'</g>','和小黑互动')
}
function gig(on){
 const feet=l('M-46 -52Q-37 -20 -57 -7 M-13 -52Q-1 -35 -19 -9',K,13)
 const arms=l('M-55 -71Q-106 -55 -101 -96 M-4 -71Q21 -60 38 -93',K,11)
 const stand=l('M18 0H76',K,6)+mot(g(47,0,1,7,
   r(-7,-82,14,82,5,K)+g(0,-101,1,0,r(-22,-36,44,78,22,K)+
   l('M-32 8V19A32 32 0 0 0 32 19V8',K,6)+loop(4,i=>l('M-10 '+(-15+i*10)+'h20',Y,3)))))
 return perform('gig',g(195,514,on?.84:1,0,
   (on?g(0,0,1,0,sheets(-96,0,.58)+sheets(91,0,.58)):e(0,-6,128,18,rose))+
   e(-32,0,55,6,'#5B382B48')+feet+arms+bean(-32,-70,1.1,-8,4)+stand+
   l('M56 -149l17 -22 M78 -130l25 -6',K,4)+spark(-125,-71,.7,G)+spark(125,-35,.59,G)+r(-134,-211,268,224,0,'transparent')))
}
function createLife(){
 const pi=Math.PI,s=Math.sin,c=Math.cos
 const wave=(time,period,phase=0)=>s(2*pi*time/period+phase)
 const bump=(t,from,to)=>{let u=clamp((t-from)/(to-from));return 4*u*(1-u)}
 const hold=(x,a,b,d,f)=>ease((x-a)/(b-a))-ease((x-d)/(f-d))
 const tr=(x,y)=>'translate('+x+' '+y+') ',rot=(d,x=0,y=0)=>'rotate('+d+' '+x+' '+y+') '
 const scale=(x,y=x)=>'scale('+x+' '+y+') '
 const pivot=(x,y,z)=>tr(x,y)+z+tr(-x,-y)
 const strengths=[.72,.9,1.02,1.17]
 let extraJump=false,energy=1,energyFrom=1,energyAt=-1e6
 let active,idx,origin,hit,previous,offset,roots,flowers,actors,saved=new Map(),focus,detail,joints
 function set(el,k,v){
  if(!el)return
  if(!saved.has(el))saved.set(el,{})
  let data=saved.get(el)
  if(!(k in data))data[k]=el.getAttribute(k)
  el.setAttribute(k,v)
 }
 function pose(el,pre='',post=''){
  if(!el)return
  const data=saved.get(el)
  let base=data&&'transform' in data?data.transform:el.getAttribute('transform')
  set(el,'transform',pre+(base||'')+' '+post)
 }
 // A swipe must start with the pose actually on screen. clean() removes top-level transforms.
 let frozen=[]
 function freeze(){
  frozen=[]
  if(active&&idx<6)for(const el of roots)if(el.hasAttribute('transform'))frozen.push([el,el.getAttribute('transform')])
 }
 function restore(i){
  if(!active||idx!==i)return
  for(const [el,value] of frozen)el.setAttribute('transform',value)
 }
 function release(){
  if(!active)return
  frozen=[]
  for(let [el,attrs] of saved)for(let k in attrs){
   if(attrs[k]===null)el.removeAttribute(k)
   else el.setAttribute(k,attrs[k])
  }
  saved.clear();active=null
 }
 function attach(i,svg,id){
  let same=active&&i===idx&&id
  release()
  if(reduce||i===15)return
  idx=i;active=svg;previous=-Infinity
  const now=performance.now()
  if(!same){origin=now;hit=-1e6;offset=null}
  if(i===9){
   if(!same){extraJump=st.level===2;energy=strengths[st.level+1];energyFrom=energy;energyAt=-1e6}
   else if(id.startsWith('level')){energyFrom=energy;energyAt=(now-origin)*.001}
  }
  if(id&&/^(word|level|more|month|role|answer|alternate)/.test(id))respond()
  roots=i<6?elem[i]:Array.from(svg.children)
  focus=svg.querySelector('[data-part]')?.firstElementChild
  detail=focus?.children
  joints=idx===10&&focus?Object.fromEntries([...focus.querySelectorAll('[data-joint]')].map(n=>[n.dataset.joint,n])):null
  flowers=Array.from(svg.querySelectorAll('path[d^="M0 0 Q-14 43"]'),n=>n.parentNode)
  actors=Array.from(svg.querySelectorAll('path[d^="M-40 20 C-46"]'),n=>n.parentNode)
  const k=i===10&&focus&&st.archive>=0?notes[st.archive][2]:null
  if(articulated.has(k)&&(!same||k!==portraitKind)){
   origin=now;offset=null;hit=-1e6
   showAt=k==='skate'?.81:.44
  }
  portraitKind=k
  performPortrait=articulated.has(k)?bindPortrait(k,actors[0],joints):null
  tiles=i===10&&st.archive===-1?actors.map((b,n)=>articulated.has(notes[n]?.[2])?b.closest('[data-do]').firstElementChild.children[2]:null):null
  if(i<6){
   for(let j of [[7],[14,15,16],[88],[13,14],[22],[11]][i]){
    let el=roots[j];set(el,'data-do','perform');set(el,'aria-label','和小黑互动');set(el,'role','button');set(el,'tabindex','0')
   }
  }
  if(i===11)monthRun.attach(svg,now)

 }
 function respond(){
  if(!active||reduce)return
  const now=performance.now()
  if(now-hit<(idx===9?1450:idx===8?2210:idx===1?1450:idx===6?1150:590))return
  hit=now
 }
 function eyes(b,t,look,lift,blink=0,tip=0){
  const eye=b.lastElementChild
  let cycle=(t+2.1)%5.35
  let closed=Math.max(blink,bump(cycle,.34,.49),bump(cycle,3.2,3.37),bump(cycle,3.52,3.65)*.82)
  pose(eye,tr(look,lift),scale(1,1-.94*closed))
  if(b.children.length===4){
   let angle=5*wave(t,2.7)+tip
   pose(b.children[0],rot(angle,1,-32))
   pose(b.children[1],rot(angle,1,-32),rot(1.65*angle))
  }
 }
 function breeze(t,more){
  flowers.forEach((n,k)=>{
   let time=t-.14*k
   let a=wave(time,4.9)*5+2*wave(time,2.3)+1.4*wave(time,7.1,2)+more*5
   pose(n,'',rot(a,4,114))
   pose(n.lastElementChild,'',rot(4*wave(time-.21,2)+a))
  })
 }
 function early(i,t,tap,rush){
  const h=roots,cy=t%4.7
  if(i===0){
   let b=actors[0]
   pose(b,tr(0,2.3*wave(t,3.7)-6*rush))
   eyes(b,t,3*wave(t,5.4),-2*rush,0,rush*13)
   pose(h[12],tr(0,3*wave(t,1.1)), '')
  }
  if(i===1){
   // Lean toward the slot, push the envelope, then recover. Keep both feet planted.
   let push=Math.max(hold(cy,.26,1.03,1.56,2.38),hold(tap,.02,.44,.79,1.45))
   let step=9*push,reach=21*push,up=7*push+1.8*wave(t,2.85)
   pose(h[14],tr(step,-up)+rot(6*push,98,617))
   eyes(h[14],t,-5*hold(cy,2.6,2.9,3.76,4.06),-2*push,0,8*wave(t,1.6))
   set(h[13],'d','M'+(84+step)+' '+(640-up)+' Q84 697 62 701 M'+(110+step)+' '+(641-up)+' Q117 690 109 702')
   let x=184+reach+2*wave(t,3),y=600-up-3*push
   set(h[15],'d','M'+(98+step)+' '+(641-up)+' Q'+(129+step)+' '+(655-up)+' '+(x-23)+' '+(y+25)+' M'+(125+step)+' '+(624-up)+' L'+(x-21)+' '+(y+13))
   set(h[16],'transform',tr(x,y)+rot(-22+11*push+2*wave(t,2.5))+scale(.92))
   let a=-34*hold(cy,.87,1.2,1.86,2.48)-32*rush
   for(let j of [4,5])pose(h[12].children[j],rot(a,47,-32))
   set(h[17],'opacity',.2+.8*push)
  }
  if(i===2){
   let typing=hold(cy,.32,.61,1.7,2.11),nod=hold(cy,2.28,3.46,3.62,3.97)
   let key=typing*wave(t,.29)
   pose(actors[0],tr(0,key*2+9*nod-10*rush)+rot(12*nod-9*rush))
   eyes(actors[0],t,4*nod,1+nod,nod*.98,key*3)
   pose(h[86],tr(wave(t,5)*4,-5-6*wave(t,4.1))+rot(6*wave(t,4.3),291,455))
   for(let j=8;j<16;j++)set(h[j],'opacity',.64+.33*wave(t,3.1+j*.1,j*2))
  }
  if(i===3){
   let tilt=Math.max(hold(cy,.32,.96,1.86,2.82),rush)
   pose(actors[0],tr(-4*tilt,-3*tilt)+rot(-10*tilt,0,28))
   eyes(actors[0],t,1,-3*tilt,0,-6*tilt)
   set(h[14],'transform',tr(226,609)+rot(-5+14*tilt)+scale(.84))
   let drops=tilt*(.55+.45*wave(t,.38))
   pose(h[16],tr(-4*tilt,4*wave(t,.4)-7*tilt));set(h[16],'opacity',.25+.73*drops)
   pose(h[7],rot(wave(t,3.8)*3,193,575))
  }
  if(i===4&&rush>0)h[22].setAttribute('transform',h[22].getAttribute('transform')+rot(-6*rush))
  if(i===5){
   actors.forEach((b,k)=>{
    eyes(b,t+.65*k,2*wave(t,3,k),-1.5*rush)
    if(k>0)pose(b,tr(3*wave(t,2,k),7*wave(t,2.8,k)-16*Math.max(rush,bump(t,.36+k*.12,.92+k*.12))))
    else pose(b,rot(4*wave(t,2.5)+7*rush,0,0))
   })
   pose(h[12],tr(-6*wave(t,.8),0));set(h[12],'opacity',.55+.4*wave(t,.82))
  }
 }

 function meadow(t,beat,tap,rush){
  const [left,right,body]=detail
  let q=t%5.65,look=hold(q,.4,.76,2,2.46),cheer=Math.max(hold(q,.92,1.33,2.18,2.63),hold(tap,0,.22,.76,1.15))
  let x=7*wave(t,4.7)+3*look,y=4*wave(t,3.6)+2*c(pi*beat)-7*rush
  pose(body,tr(x,y)+rot(6*wave(t,4.6)-9*look))
  eyes(body,t,10*look+3*wave(t,5.5),-3.5*look-2.4*rush,0,6*wave(t,2.3)+rush*11)
  for(let side of [-1,1]){
   let wobble=wave(t,1.97,side*.55),wrist=wave(t,.46,side*.9)*cheer
   let wristX=x+side*(69+8*wobble+13*wrist),wristY=y-31-10*wobble-16*cheer+6*wrist
   let elbow=x+side*(62+9*wobble)
   set(side<0?left:right,'d','M'+(x+side*30)+' '+(y+1)+' Q'+elbow+' '+(y+12-14*cheer)+' '+wristX+' '+wristY)
  }
 }
 function peek(t,tap){
  let q=t%5.7
  let sink=hold(q,2.72,3.27,3.83,4.29),spring=bump(q,4.2,4.62)
  let high=Math.max(hold(q,.18,.73,1.86,2.66),hold(tap,0,.28,.86,1.52))
  let hide=hold(tap,.85,1.26,1.56,1.99)
  const reacting=hold(tap,0,.31,1.92,2.30)
  sink=mix(sink,hide,reacting)
  spring=mix(spring,bump(tap,1.91,2.2),reacting)
  let x=11*wave(t,4.8)-22*high,dy=46*sink-24*high-10*spring+2*wave(t,2)
  let b=detail[3]
  pose(b,tr(x,dy)+rot(8*wave(t,4.3),27,-35))
  eyes(b,t,-11*hold(q,.88,1.07,2.17,2.42),1.5-4*high,0,12*spring-13*high)
  pose(detail[2],tr(0,-11*sink+4*high)+rot(-6*sink))
  pose(detail[4].lastElementChild,'',rot(24*spring+6*wave(t,3.5)))
 }
 let soundedAt=-1e6,readyToLand=false,hadLean=false,priorAir=0,stepCount=0,micCount=0
 let latestMic=-1e6,lastLaunch=-1e6
 function stageFoley(t,lean,air,land){
   if(!revised||page!==9||flight||dialog.open||document.hidden||muted||!bank){
    soundedAt=-1e6;return
   }
   const restart=t<soundedAt||t-soundedAt>.23
   soundedAt=t
   if(restart){
     readyToLand=air>.12;hadLean=lean>.5;priorAir=air
     if(t<.05){stepCount=micCount=0;latestMic=lastLaunch=-1e6}
     return
   }
   if(lean<.19)hadLean=false
   if(!hadLean&&lean>.57){
     hadLean=true
     if(!readyToLand&&air<.06&&land<.02&&t-latestMic>.63){
       spot(++micCount%2?'knock1':'knock2',.86);latestMic=t
     }
   }
   if(air>.07&&priorAir<=.07&&!readyToLand&&t-lastLaunch>.42){
     spot('jump',.73);lastLaunch=t
   }
   if(air>.32)readyToLand=true
   if(readyToLand&&(land>.015||priorAir>.008&&air<=.008)){
     readyToLand=false
     const alt=++stepCount%2
     spot(st.level===2&&!alt?'foot3':alt?'foot1':'foot2',st.level===2?.97:.83)
   }
   priorAir=air
 }
 function stageShow(t,beat,tap){
  let [floor,shadow,feet,arms,b,base,stand,sound,spark1,spark2]=detail
  const z=st.level
  energy=mix(energyFrom,strengths[z+1],ease((t-energyAt)/.36))
  // Beat three is the first landing. Contact, takeoff and landing use separate curves.
  let q=(beat+5)%8
  let h=hold(q,.02,.58,1.34,1.92),answer=hold(tap,.02,.28,.43,.72)
  let lean=Math.max(h,answer),counter=wave(beat,4)
  let shot=tap*145/60
  function jump(b,delay,len){
   let u=b-delay
   // Join takeoff and landing with zero slope. The apex stays on the same beat.
   const arc=(t,x,y)=>s(pi*clamp((t-x)/(y-x)))**2
   return [arc(u,0,len),arc(u,-.48,0),arc(u,len,len+.45)]
  }
  let jumps=[jump(q,2.52,1.48),jump(shot,1.42,1.58)]
  if(q<5.1)extraJump=z===2
  if(extraJump)jumps.push(jump(q,5.81,1.19))
  // Blend the tap response with the ongoing jump instead of resetting mid-air.
  let weight=hold(shot,0,.8,3.36,4.27)
  jumps=jumps.map((v,k)=>k===1?v:v.map(n=>n*(1-weight)))
  let [air,prep,land]=jumps.reduce((max,a)=>max.map((n,j)=>Math.max(n,a[j])),[0,0,0])
  stageFoley(t,lean,air,land)
  const force=prep+land*.75,down=3.4*c(beat*pi*2)
  let x=-34+11*lean-6*air+4.2*counter
  let y=-70+10*force-39*air*energy+down+4*lean
  let pitch=8*counter+15*lean-11*air-5
  set(b,'transform',tr(x,y)+rot(pitch)+scale(1.12+.085*force-.04*air,1.12-.15*force+.045*air))
  eyes(b,t,1+3*lean-4*air,-2*air,Math.min(1,air**3),15*air+9*wave(beat,2)-18*land)
  let pole=6-10*lean+6*air+3*counter+land*7
  let theta=pole*pi/180
  pose(stand.firstElementChild,'',rot(pole-7))
  let mx=47+101*s(theta),my=-101*c(theta)
  let tipX=mx-28,tipY=my+16
  let left=x-66+air*13-7*counter
  let high=y-14-35*air-18*wave(beat,2,.2)+11*prep-14*lean
  let gripX=mix(tipX,x+54,air),gripY=mix(tipY,y-52,air)
  set(arms,'d','M'+(x-32)+' '+y+' Q'+(x-71)+' '+(y+21-27*air)+' '+left+' '+high+
    ' M'+(x+31)+' '+y+' Q'+(x+53)+' '+(y+5-16*air)+' '+gripX+' '+gripY)
  let leg=''
  for(let sign of [-1,1]){
   let footX=-34+sign*(25+17*air),footY=-7+air*(-46*energy+6*sign)
   leg+='M'+(x+sign*18)+' '+(y+19)+' Q'+(footX+sign*(force*9+8))+' '+(footY-8-air*9)+' '+footX+' '+footY+' '
  }
  set(feet,'d',leg)
  pose(shadow,pivot(-32,0,scale(1-.34*air,1-.36*air)))
  set(shadow,'opacity',1-.58*air)
  pose(sound,tr(mx-60,my+100))
  set(sound,'opacity',clamp(.08+lean*.9+.47*c(beat*2*pi)+land))
  for(const [k,sp] of [spark1,spark2].entries())pose(sp,'',rot(air*54)+scale(.85+.24*wave(beat,2,k)+air*.72))
 }
 // Local time begins when a portrait opens. Changing its quote preserves the motion.
 let portraitKind,performPortrait,tiles,showAt
 const pulse=(x,a,b)=>s(pi*clamp((x-a)/(b-a)))**2
 function bindPortrait(kind,body,j){
  const path=(parent,name,data,width)=>{
   const n=document.createElementNS('http://www.w3.org/2000/svg','path')
   n.setAttribute('data-limb',name)
   n.setAttribute('d',data);n.setAttribute('stroke',K);n.setAttribute('fill','none')
   n.setAttribute('stroke-width',width);n.setAttribute('stroke-linecap','round')
   parent.insertBefore(n,body)
   return n
  }
  const line=(el,d)=>set(el,'d',d)
  if(kind==='paint'){
   const arm=path(focus,'wrist','',10)
   const tip=j.brush.lastElementChild
   // Swatch centers in the tilted palette's coordinate space.
   const swatches=[2,1,0,1].map(i=>{
    const x=-80+47*i,y=-22-Math.sin(i)*26,q=-pi/9
    return [8+x*c(q)-y*s(q),x*s(q)+y*c(q),[R,Y,G][i]]
   })
   return (t,beat,tap,press)=>{
    const u=t%2.75,idx=Math.floor(t/2.75)%4,[x,y,color]=swatches[idx]
    const dab=hold(u,.26,1.05,1.36,2.31)
    const reach=dab+(1-dab)*.35*press
    const xTip=mix(-10,x,reach)-11*s(pi*reach),yTip=mix(-19,y,reach)+4*s(pi*reach)+2*(1-reach)*wave(t,2.75)
    const lean=reach*(idx===2?10:4)
    pose(body,tr(-lean,2*reach)+rot(-4*reach,68,72))
    eyes(body,t,-1-2*reach,-2*reach,0,-5*reach)
    // The brush is rigid. Solve the wrist from the tip, letting the elbow flex.
    const theta=Math.atan2(57-yTip,52-lean-xTip),len=Math.hypot(65,77)
    const hx=xTip+len*c(theta),hy=yTip+len*s(theta)
    line(arm,'M'+(53-lean)+' 52 Q'+(43-lean)+' '+(hy+14)+' '+hx+' '+hy)
    pose(j.brush,tr(xTip,yTip)+rot((theta-Math.atan2(77,65))*180/pi)+tr(10,19))
    set(tip,'fill',u>1.04?color:swatches[(idx+3)%4][2])
    pose(tip,'',pivot(-10,-19,scale(1+.16*pulse(u,.98,1.39),1-.18*pulse(u,.98,1.39))))
   }
  }
  if(kind==='turn'){
   const stack=[...j.drafts.firstElementChild.children]
   return (t,beat,tap,press)=>{
    const u=t%4.15,back=hold(u,.48,1.38,1.92,2.67),land=pulse(u,2.55,2.98)
    const check=back+(1-back)*.65*press
    stack.forEach((page,i)=>{
     const lift=hold(u,.48+(5-i)*.048,1.38,1.92,2.67+(5-i)*.035)
     const h=(lift+(1-lift)*press*.65)*(i/5)**2
     pose(page,tr(-22*h,-11*h+2*land*i/5)+rot(5*h,54,-45))
    })
    pose(j.undo,tr(-11*check+3*land,-9-9*check)+rot(-3*check+2*land,34,4))
    pose(body,tr(-7*check,3*land)+rot(-8*check+3*land,39,51))
    eyes(body,t,-2*check,3*check,0,4*land)
   }
  }
  if(kind==='hill'){
   const route=j.path.firstElementChild,total=route.getTotalLength()
   const legs=path(focus,'steps','',6),arms=path(focus,'runner','',5.6)
   return (t,beat,tap,press)=>{
    const progress=1-(1-clamp(t/2.65))**1.38,foot=route.getPointAtLength(total*progress)
    const run=1-ease((t-2.18)/.46),phase=progress*pi*12,step=s(phase)*run
    const cheer=hold(t,2.58,2.96,3.77,4.19),jump=pulse(t,2.62,3.21)*12+press*10
    const k=.56+.14*progress,x=foot.x,y=foot.y-jump
    const bob=2.6*Math.abs(step)+1.5*wave(t,2.6)*(1-run)
    const left=step*10-6,right=-step*10+6
    line(legs,'M-6 -13L'+left+' '+(-7*Math.max(0,step))+' M6 -13L'+right+' '+(-7*Math.max(0,-step)))
    pose(legs,tr(x,y))
    const lift=cheer+press*(1-cheer)
    line(arms,'M-13 0Q-23 5 '+(-29+6*step)+' '+(-3-15*lift-8*step)+' M13 0Q24 5 '+(29+5*step)+' '+(-5-14*lift+8*step))
    const center=tr(x,y-39*k-7-bob)
    pose(arms,center)
    set(body,'transform',center+rot(8*run+5*step-5*lift)+scale(k))
    eyes(body,t,2*step,-2*lift,0,6*step)
    // The hoist is sewn to the pole. Only the fabric beyond x=50 bends.
    const w=6*wave(t,1.54)+2*wave(t,.84)+3*press
    line(j.flag.firstElementChild,'M50 -88 Q79 '+(-77-w)+' 121 '+(-70+w)+' Q85 '+(-63-w)+' 50 -51Z')
   }
  }
  if(kind==='heart'){
   return (t,beat,tap,press)=>{
    const u=t%4.6,hug=hold(u,.62,1.41,2.4,3.31)
    const snug=hug+(1-hug)*press,lean=3*wave(t,4.6)
    const throb=.042*pulse(u,1.45,1.84)+.028*pulse(u,1.85,2.18)
    const lift=5*snug+1.5*wave(t,4.6)
    const cradle=rot(lean,0,45)
    pose(body,cradle+tr(-3*snug,1.5*snug)+rot(-4*snug,0,16))
    eyes(body,t,-snug,-4*snug,Math.max(hold(u,1.13,1.31,2.35,2.63),press),-5*snug)
    const sx=1-.055*snug+throb,sy=1+.03*snug+throb
    pose(j.hug,cradle+tr(0,-lift)+pivot(6,34,scale(sx,sy)))
    pose(j.arms,cradle)
    line(j.arms.firstElementChild,'M-46 '+(-8+4*snug)+' Q'+(-93+8*snug)+' '+(39-lift)+' '+(6-52*sx+7*snug)+' '+(34+8*sy-lift)+' M44 '+(-12+4*snug)+' Q'+(91-8*snug)+' '+(26-lift)+' '+(6+50*sx-7*snug)+' '+(34+9*sy-lift))
   }
  }
  if(kind==='skate'){
   const deck=j.skater.firstElementChild
   return (t,beat,tap,press)=>{
    const u=t-showAt
    const prep=pulse(u,-.31,.05),air=bump(u,0,.84),land=pulse(u,.8,1.14)
    const bend=11*prep+9*land+1.2*wave(t,1.9)
    const tilt=(-13+20*clamp(u/.84))*air
    // Board, soles and wheels share a frame. Only the knees and torso compress.
    set(deck,'transform',tr(4*wave(t,3.8),1-32*air)+rot(tilt,0,59))
    pose(j.shadow,pivot(0,92,scale(1-.32*air,1-.18*air)))
    set(j.shadow,'opacity',1-.48*air)
    pose(j.trail,tr(-5*wave(t,.95),-16*air))
    pose(j.rider,tr(0,bend)+rot(4*wave(t,3.8)+4*prep-tilt*.58,0,24))
    line(j.rider.firstElementChild,'M-37 -5 Q-75 '+(-24-10*air)+' -94 '+(-19-19*air+7*land)+' M34 8 Q60 23 87 '+(-6-24*air+8*land))
    line(j.knees.firstElementChild,'M-22 '+(25+bend)+' Q'+(-8+bend)+' 46 -42 56 M23 '+(25+bend)+' L'+(36-bend*.7)+' 50 L54 56')
    eyes(body,t,1.4*air,1.6*land,0,5*air)
   }
  }
  if(kind==='party'){
   const [green,white,...bits]=j.confetti.children
   const targets=bits.map(el=>{const m=el.transform.baseVal.getItem(0).matrix;return [m.e,m.f]})
   const strings=[green,white].map(el=>[el,el.getTotalLength()])
   for(const [el,len] of strings)set(el,'stroke-dasharray',len+' '+len)
   return (t,beat,tap,press)=>{
    const u=t-showAt,ready=pulse(u,-.3,.05),kick=pulse(u,0,.36),settle=pulse(u,.33,.67)
    const rock=2*wave(t,3.8)+4*ready-6*kick+2*settle-3*press
    const base=rot(rock,-29,72)
    pose(j.celebrate,base)
    pose(j.popper,base+rot(6*ready-7*kick+2*settle,0,31))
    eyes(body,t,1,-2*kick,pulse(u,-.03,.19))
    // Streamers unroll from the rim; the paper fans out, tumbles and then falls.
    strings.forEach(([el,len],i)=>{
     let q=u-i*.04
     set(el,'stroke-dashoffset',len*(1-ease(q/.4)))
     set(el,'opacity',ease(q/.09)*(1-ease((q-.74)/.51)))
     pose(el,tr(0,14*ease((q-.48)/.83))+rot(5*wave(t,.98,i),53,8))
    })
    bits.forEach((el,i)=>{
     const [dx,dy]=targets[i],q=clamp((u-.019*(i%4))/(1.48+.12*(i%4)))
     const spread=1-(1-q)**4
     const x=48+(dx-48)*spread+6*s(q*10+i)*q
     const y=12-(58-.65*dy)*4*q*(1-q)+57*q*q
     const z=ease(q/.12)
     pose(el,tr(x,y)+rot((i%2?1:-1)*q*250)+scale(z*(.77+.23*c(12*q+i)),z)+tr(-dx,-dy))
     set(el,'opacity',1-ease((q-.69)/.3))
    })
   }
  }
  if(kind==='conduct'){
   return (t,beat,tap,press)=>{
    const down=.5+.5*c(pi*beat),swing=s(pi*beat/2)
    const lean=5*swing+3*press,dy=5*down-2-5*press
    // One chest transform carries both shoulders, the knot and both bow wings.
    pose(j.maestro,tr(3*swing,dy)+rot(lean,0,32))
    line(j.legs.firstElementChild,'M'+(-21+3*swing)+' '+(23+dy)+' Q-27 40 -26 54 M'+(20+3*swing)+' '+(23+dy)+' Q29 39 31 54')
    pose(j.baton,rot(-11+28*down-6*press,41,8))
    pose(j.wand,rot(9*c(pi*(beat-.13))+8*press,80,-21))
    pose(j.cue,rot(11*swing+6*down+10*press,-40,6))
    eyes(body,t,2*swing,down-1,0,-lean)
    for(const [i,el] of [...j.music.children].entries()){
     const accent=.5+.5*c(pi*(beat-.22-i))
     pose(el,tr(i===0?-10:0,1-8*accent-6*press),rot(8*accent)+scale(.94+.13*accent))
    }
   }
  }
 }


 function special(t,beat,tap,rush){
  if(performPortrait){
   const press=pulse(tap,0,.59)
   if(portraitKind==='skate'||portraitKind==='party'){
    const skate=portraitKind==='skate'
    const cycle=skate?3.8:3.6
    if(t-showAt>=cycle-.32)showAt+=cycle
    if(tap<.1&&t-showAt>(skate?1.15:2.02))showAt=t+.31
   }
   performPortrait(t,beat,tap,press)
   return
  }
  const a=actors[0],v=wave(t,3.5),sway=wave(t,4.6,.4)
  let kind=idx===12?'pair':idx===10&&st.archive>=0?notes[st.archive][2]:''
  actors.forEach((b,j)=>{
   if(idx===10&&st.archive===-1){
    const sel=Math.floor(t/1.38)%notes.length
    if(tiles?.[j]){
     const lift=sel===j?pulse(t%1.38,.05,1.25):0
     pose(tiles[j],'',tr(0,-6*lift)+rot(3*lift)+scale(1+.025*lift))
     eyes(b,t+j,2*lift,-lift)
    }else if(sel===j){let up=bump(t%1.38,.05,1.25);pose(b,tr(0,-14*up));eyes(b,t+j,3*sway*up,-2*up)}
    else {pose(b);eyes(b,t+j,0,0)}
   }else{
    pose(b,tr(2*sway,3*v-8*rush),rot(4*sway+6*rush,0,28))
    eyes(b,t+1.4*j,3*sway,-2*rush,0,5*v)
   }
  })
  if(idx===7){
   const mail=active.querySelector('[data-do="flip5"]>g')?.lastElementChild
   if(mail?.tagName==='g')pose(mail,'',rot(10*wave(t,3.7)))
  }
  if(idx===10&&!focus){
   if(st.archive===2&&a)pose(a.parentNode.lastElementChild,tr(0,-6*v),rot(4*sway))
   return
  }
  if(!focus)return
  let d=detail
  if(kind==='pair'){
   let lean=Math.max(hold(t%4.8,.59,1.16,2.1,2.71),rush)
   pose(a,tr(7*lean,3*v)+rot(6*lean,-46,21))
   pose(d[4],tr(-7*lean,3*sway)+rot(-6*lean,53,21))
   pose(d[5],tr(0,-5-6*v-9*lean),scale(1+.25*lean+.05*wave(t,1.2)))
   let blink=bump(t%4.8,1.66,1.84)
   for(let k of [1,2])pose(d[4].children[k],pivot(0,-4,scale(1,1-.95*blink)))
  }
  if(kind==='glass'){
   for(let k=3;k<8;k++)pose(d[k],tr(9*v,4*sway))
   pose(d[7],tr(9*v+4*sway,4*sway))
  }
  if(joints){
   const j=joints
   if(kind==='ice'){
    const shiver=hold(t%4,.45,.7,1.14,1.46)+rush
    pose(j.ice,tr(1.9*wave(t,.17)*shiver,0)+rot(2*v+4*rush,-4,79))
    pose(j.flakes,tr(4*v,-8*sway-8*rush))
   }else if(kind==='balloon'){
    pose(j.flight,tr(5*sway,6*v-10*rush)+rot(3*sway,0,-42))
    pose(j.cloud,tr(-9*sway,2*v))
   }else if(kind==='signal'){
    pose(j.headset,tr(0,2*wave(t,1.3)-4*rush)+rot(6*wave(t,2.6)+8*rush,0,39))
    for(let i=0;i<6;i++)pose(j['pulse'+i],scale(1,.76+.34*wave(t,1.3,i*1.2)+.35*rush))
   }else if(kind==='lab'){
    pose(j.flask,rot(5*v+10*rush,46,69))
    pose(j.bubbles,tr(6*sway,8*v-8*rush))
   }else if(kind==='repair'){
    const spin=12*v+16*rush
    pose(j.cog,rot(spin,-80,29))
    pose(j.pinion,rot(-spin,-48,-47))
    pose(j.wrench,rot(-spin*.58,68,42))
   }else if(kind==='beacon'){
    pose(j.beam,rot(7*v+4*rush,-51,-46))
    pose(j.sea,tr(7*sway,3*v))
   }else if(kind==='check'){
    let sign=Math.max(hold(t%4,.35,.65,.82,1.08),rush)
    pose(j.pencil,tr(3*sign,-2*v-3*sign)+rot(2*sway+4*sign,83,23))
    pose(j.tick,pivot(-34,0,scale(1+.22*sign)))
   }
  }
  if(kind==='garden'){
   for(let j=0;j<3;j++){
    const xy=[[-31,27],[5,12],[19,16]][j],a=rot(7*wave(t,3.7,.4*j),...xy)
    pose(d[2+j],a);pose(d[5+j],a)
   }
  }
  if(idx===13)pose(d[1].firstElementChild,tr(-5*v,-8*v-10*rush),rot(-8*sway))
  if(idx===14){
   const fly=hold(t%6,.6,1.6,2.8,4)
   pose(d[2].firstElementChild,tr(33*fly,-45*fly-7*v-15*rush),rot(-13*fly+5*sway))
   catchStar(d,a,t,v,sway,performance.now())
   roots.slice(4,38).forEach((star,j)=>set(star,'opacity',.57+.41*wave(t,3+j%4,j)))
  }
 }
 function frame(now,filmTime){
  if(!active||reduce||dialog.open)return
  now=previous=Math.max(previous,now)
  let t=filmTime??Math.max(0,(now-origin)*.001),tap=(now-hit)*.001
  let rush=bump(tap,0,.59)
  let rate=[110,100,145][tracks[idx]]/60
  const synced=bed&&currentBed===tracks[idx]&&bed.origin!==undefined
  if(idx===9){
   // During a drag the stage can be visible before the new track starts.
   // Ease toward its nearest beat instead of resetting the singer on release.
   const phase=synced?(ctx.currentTime-bed.origin-t)*rate:0
   if(offset===null)offset=phase
   else if(synced){const diff=phase-offset;offset+=(diff-Math.round(diff))*.014}
  }else if(synced&&offset===null)offset=(ctx.currentTime-bed.origin-t)*rate
  const beat=t*rate+(offset??0)
  if(flowers.length)breeze(t,rush)
  if(idx<6)early(idx,t,tap,rush)
  else if(idx===6)meadow(t,beat,tap,rush)
  else if(idx===8)peek(t,tap)
  else if(idx===9)stageShow(t,beat,tap)
  else if(idx===11)monthRun.frame(now,eyes)
  else special(t,beat,tap,rush)
 }
 return {attach,release,frame,respond,freeze,restore}
}
let life=createLife()

