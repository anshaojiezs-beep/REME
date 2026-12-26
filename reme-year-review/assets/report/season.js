// Two opaque scene changes. Moving props stay inside their own illustrations.
const ridge=node('g',{'data-fx':'ridge','pointer-events':'none'})
const rim=['#DC9377','#F1B383'].map(fill=>node('path',{fill},ridge))
function hillReveal(p){
 const stage=scenes[4],smoke=elem[4][7]
 stage.style.visibility='visible'
 if(!flight||page!==4)render(4,0)
 if(reduce){stage.style.opacity=ease(p);return}
 // Both the incoming page and its narrow leading rim share a single moving edge.
 const h=mix(912,-95,ease(p)),sweep=Math.sin(Math.PI*p)
 const edge=Array.from({length:61},(_,i)=>{
  const u=i/60
  return [390*u,h+38*Math.sin(u*5.7+2.1*p)+18*Math.cos(8*u-3*p)]
 })
 stage.style.clipPath='polygon('+edge.map(([x,y])=>x/3.9+'% '+y/8.2+'%').join(',')+',100% 100%,0 100%)'
 for(let k=0;k<2;k++){
  let path=edge.map(([x,y],j)=>[x,y-(k?10:26)*sweep*(1+.32*Math.sin(j*.13+p*4))])
  rim[k].setAttribute('d','M'+path.map(pt=>pt.join(' ')).join(' L')+' L'+edge.slice().reverse().map(([x,y])=>x+' '+(y+1)).join(' L')+' Z')
 }
 ridge.style.opacity=clamp(sweep*12)
 if(!flight||page!==4)volcano((p-1)*spans[3],true)
}

function volcano(t,coveredByWipe=false){
 const h=elem[4],u=t-.12
 const charge=ease((t+1.06)/1.16)*(1-ease(u/.092))
 const phase=47*u+6*u*u
 const shake=charge*(Math.sin(phase)*3.5+.8*Math.sin(phase*1.7))
 const bounce=u>0?Math.sin(19*u)*Math.exp(-6.6*u):0
 const breath=ease((u-.53)/.5)
 function place(j,before='',after=''){
   const el=h[j];el.setAttribute('data-motion','1')
   el.setAttribute('transform',before+' '+orig[4][j]+' '+after)
 }
 const squash=charge*.133-bounce*.19
 const y=charge*7-14*bounce+1.5*breath*Math.sin(3*t)
 place(22,'translate('+shake+' '+y+')','rotate('+(shake*.65)+') scale('+(1+squash*.64)+' '+(1-squash)+')')
 place(21,'translate('+(shake*.48)+' '+(charge*4-8*bounce)+')')
 const burst=coveredByWipe?0:clamp(u/.245)
 const lift=(1-(1-burst)**3)+.12*Math.sin(Math.PI*burst)
 place(7,'translate('+(breath*1.6*Math.sin(t*3))+' '+(-4*bounce+breath*3*Math.sin(t*2.8))+')',
  'translate(0 '+(20*(1-burst))+') scale('+Math.max(.001,lift)+')')
 h[7].style.opacity=String(ease(burst/.23))
 for(const j of [16,17,18]){
  h[j].style.opacity=String(ease((burst-.05)/.5))
  place(j,'translate(0 '+(18*(1-burst)-bounce*8+(j===16?0:breath*4*Math.sin(t*5+j)))+')')
 }
}

const drapes=node('g',{'data-fx':'curtain','pointer-events':'none'})
function drape(){
 const panel=node('g',{},drapes)
 panel.innerHTML=p('M-70 -12H235 Q193 285 220 492 Q234 690 211 840H-70Z','#A34E40')+
 p('M-65 -12H223 Q181 285 208 492 Q222 690 199 840H-65Z','#CC765B')+
 p('M117 -12Q90 362 155 836H93Q60 450 117 -12Z','#BB604B')+
 p('M25 -12Q-8 398 54 840H4Q-29 394 25 -12Z','#B55B48')+
 p('M184 -12Q140 330 188 835H177Q116 351 184 -12Z','#D88667')+
 l('M222 -12 Q180 285 207 492 Q221 690 198 840','#F3C587',3)
 return panel
}
const drapeL=drape(),drapeR=drape()
function theatre(f,v){
 const close=ease(v/.475),open=ease((v-.455)/.545)
 const amount=close-open
 // Hinge the folder along its lower seam before the curtain closes.
 const flap=f.a.querySelector('[data-flap]')
 if(flap)flap.setAttribute('transform','translate(0 114) scale(1 '+(1-.66*ease(v/.39))+') translate(0 -114)')
 const slide=-249*(1-amount)
 drapes.style.opacity=1
 drapeL.setAttribute('transform','translate('+slide+' 0)')
 drapeR.setAttribute('transform','translate('+(390-slide)+' 0) scale(-1 1)')
 // Swap only under full coverage, in either direction and also on a cancelled drag.
 f.a.style.opacity=v<.465?1:0
 f.b.style.opacity=v<.465?0:1
}
// Scene-local transitions. The same progress drives touch, reverse and autoplay.
// Neither page lends a prop to the other. Keep both rigs alive until the last frame.
const fold=node('g',{'data-fx':'paper-edge','pointer-events':'none'})
fold.innerHTML=r(-22,-65,22,970,0,'#24372F0B')+r(-9,-65,9,970,0,'#24372F12')+r(0,-65,5,970,0,'#FFFAEC')
const valance=node('g',{'data-fx':'stage-fall','pointer-events':'none'})
const hem='M-5 0 Q45 35 95 0 Q145 35 195 0 Q245 35 295 0 Q345 35 395 0'
valance.innerHTML=p(hem+'V-903H-5Z','#AD5546')+l(hem,'#ECC28F',3)+
 loop(5,k=>g(30+86*k,-14,1,0,p('M-13 -875 Q-32 -414 0 17 Q-9 -388 26 -875Z','#994737')))
// Fade lettering independently of scenery, including text inside a button or speech bubble.
function lettering(f,v){
 if(!f.letters)f.letters=[f.a,f.b].map(svg=>Array.from(svg.children).filter(n=>n.localName==='text'||n.querySelector('text')||n.hasAttribute('data-voice')).map(n=>[n,n.style.opacity]))
 const gains=[1-ease((v-.07)/.31),ease((v-.56)/.33)]
 f.letters.forEach((group,k)=>group.forEach(([n])=>n.style.opacity=gains[k]))
}
function sceneChange(f,v){
 const {a,b,i}=f,u=ease(v)
 if(i===10||i===13)lettering(f,v)
 if(i===9){
  // The stage closes overhead. The curtain itself fades on the new paper.
  const fall=ease(v/.56)
  valance.setAttribute('transform','translate(0 '+mix(-28,838,fall)+')')
  valance.style.opacity=1-ease((v-.54)/.46)
  a.style.opacity=1-ease((v-.30)/.25)
  b.style.opacity=ease((v-.49)/.32)
  main.style.background='#BC6453'
 }else if(i===10){
  // Leave a pale sky between the two readings. The meadow rises from below.
  main.style.background='#DDE4CE'
  a.style.opacity=1-ease(v/.48)
  a.style.transform='translateY('+(-2.7*u)+'%)'
  b.style.opacity=ease((v-.30)/.57)
  b.style.transform='translateY('+(3.2*(1-u))+'%)'
 }else if(i===12){
  // Peel a sheet away from right to left. Both illustrations stay on their own pages.
  const x=418-446*u,skew=26*Math.sin(Math.PI*v)
  b.style.clipPath='polygon('+(x/3.9)+'% 0, 110% 0, 110% 100%, '+((x-skew)/3.9)+'% 100%)'
  fold.setAttribute('transform','translate('+x+' 0) skewX('+(-Math.atan(skew/820)*180/Math.PI)+')')
  fold.style.opacity=Math.min(1,8*Math.sin(Math.PI*v))
 }else if(i===13){
  // The warm page goes through mauve dusk. The stars arrive before the letter.
  main.style.background='linear-gradient(180deg,#55577C 0%,#AB91A7 62%,#E3B69B 100%)'
  a.style.opacity=1-ease(v/.49)
  b.style.opacity=ease((v-.36)/.56)
  const sky=Math.sin(Math.PI*clamp((v-.16)/.80))
  stars.forEach((n,k)=>paint(n,26+(k*83)%337,75+(k*157)%643,.25+.31*sky,0,sky*.83))
 }
}
function restorePage(svg){
 svg.style.opacity='1';svg.style.transform='';svg.style.clipPath=''
}
function finishStage(f,now){
 const keep=f.end?f.other:screen
 if(f.letters)for(const group of f.letters)for(const [n,opacity] of group)n.style.opacity=opacity
 if(f.end){life.release();life=f.incoming;page=f.to}
 else f.incoming.release()
 screen=keep;restorePage(screen);main.style.background=bg[page]
 for(const el of Array.from(more.children))if(el!==keep)el.remove()
 flight=null;down=null;autoStep=0;startAt=now;extra=false
 resetLayers();controls()
 if(f.end){music(tracks[page],.95);cue(page)}
}

// Air currents run independently from taps and month changes. Only meadow scenes opt in.
const wind=(()=>{
 const blades=[
  ['M-10 1Q-4 -8 10 -2Q4 7 -10 1Z','#527E61'],
  ['M-8 1 C-8 -5 -3 -7 1 -4 C6 -7 12 -3 7 2 Q1 7 -8 1Z','#FFFAEC'],
  ['M-9 0 Q0 -7 9 1 Q0 7 -9 0Z','#F7D3BC']
 ]
 // x, y, horizontal drift, vertical drift, duration, phase, type, size
 const paths={
  6:[[-20,406,131,78,9,.58,1,.97],[268,542,142,81,10,.29,0,1.02],
     [-22,523,167,99,12,.25,2,1.02],[294,398,117,82,10.5,.55,1,.83]],
  11:[[-22,264,170,96,11,.6,1,1],[87,277,138,79,10,.49,0,.81],
      [212,246,153,88,12,.56,2,.92],[257,297,162,94,10,.16,1,.76]]
 }
 const puff=new WeakMap()
 function add(svg,i){
  if(reduce||!paths[i])return
  const band=document.createElementNS(ns,'g')
  band.setAttribute('aria-hidden','true');band.setAttribute('pointer-events','none')
  band.setAttribute('data-breeze','')
  svg.insertBefore(band,svg.children[1])
  const parts=paths[i].map(row=>{
   const [d,fill]=blades[row[6]],n=node('g',{},band)
   node('path',{d,fill},n)
   if(!row[6])node('path',{d:'M-9 1Q-1 -1 6 -1',stroke:'#C6D5A9','stroke-width':.8,fill:'none'},n)
   return [row,n]
  })
  puff.set(svg,parts)
  draw(svg,performance.now())
 }
 function draw(svg,now){
  const parts=puff.get(svg)
  if(!parts)return
  for(let [j,[[x,y,dx,dy,dur,phase,type,size],n]] of parts.entries()){
   const u=(now*.001/dur+phase)%1,theta=u*Math.PI*2
   let w=theta+j*1.84
   const xx=x+u*dx+9*Math.sin(w*1.37)+4*Math.sin(w*2.4)
   const yy=y+u*dy+11*Math.sin(w*1.29+.5)+3*Math.cos(2.31*w)
   const roll=-35+23*Math.sin(w*1.69)+u*104
   const tilt=.38+.62*(.5+.5*Math.cos(w*2.07))
   const opacity=(type===0 ? .68 : .90)*ease(u/.18)*ease((1-u)/.22)
   n.setAttribute('transform','translate('+xx+' '+yy+') rotate('+roll+') scale('+size+' '+(size*tilt)+')')
   n.setAttribute('opacity',opacity)
  }
 }
 return {add,draw}
})()
