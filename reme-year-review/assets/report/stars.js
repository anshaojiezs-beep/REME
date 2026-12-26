// Sky state is local to a single visit. No navigation or request on a gift.
let sky=null
function clearSky(){
 if(!sky)return
 sky.pool.replaceChildren();sky.rain.replaceChildren()
 sky=null
}
function sendStar(){
 if(page!==14||flight)return
 stopAuto()
 const now=performance.now()
 if(!sky)sky={pool:screen.querySelector('[data-gifts]'),rain:screen.querySelector('[data-rain]'),link:screen.querySelector('[data-do=github]'),last:-1e5,start:now,run:0,drops:[],trails:[],sound:-1e5,fall:-1e5,shower:-1e5,hit:-1e5}
 const a=sky
 if(now-a.last>850)a.run=0
 if(now-a.last>1660){
  const release=clamp((now-a.last-1660)/590)
  a.start=now-530*(1-release)
 }
 a.last=now;a.run++
 if(a.link){
  a.link.setAttribute('aria-hidden','true');a.link.setAttribute('tabindex','-1')
  a.link.style.visibility='hidden'
 }
 if(a.drops.length)a.drops.at(-1).replaced=now
 if(a.drops.length>=24)a.drops.shift().el.remove()
 const n=a.run-1,el=node('g',{'data-gift':n,opacity:0},a.pool)
 const shape=n%3===1?'#fff7d9':'#ffdf8a'
 el.innerHTML=e(0,0,26,26,'#ffed9a29')+starlet(0,0,.285,shape)+spark(23,-12,.32,W)+spark(-21,9,.25,Y)
 a.drops.push({el,time:now,dx:[31,-80,85,-139,55,-41][n%6],height:83+6*(n%3),big:n===0,duration:reduce?0:680+40*(n%3)})
 if(!reduce&&a.run>=6&&now-a.shower>1050){
  a.shower=now
  for(let j=0;j<19;j++){
   const trail=node('g',{'data-meteor':'',opacity:0},a.rain)
   const b=[Y,'#fff5d4','#ffc994'][j%3]
   trail.innerHTML=p('M-2 -2 Q9 -15 43 -65 Q19 -18 2 2Z',b+'75')+starlet(0,0,.103,b)+e(0,0,11,11,'#FFE69C1E')
   const x=(43+j*143+7*a.run)%430
   a.trails.push({trail,x,y:j%4===0?66:267+j%5*22,time:now+j*76,duration:740+103*(j%5),size:.52+(j%6)*.13})
  }
 }
 if(!reduce&&now-a.fall>320){playProp('fall',.47);a.fall=now}
 starFrame(now)
}
function starFrame(now){
 const a=sky
 if(!a||page!==14||flight)return
 const quiet=now-a.last
 if(a.link&&quiet>1100&&a.link.getAttribute('aria-hidden')==='true'){
   a.link.setAttribute('aria-hidden','false');a.link.setAttribute('tabindex','0')
   a.link.style.visibility='visible'
   if(!reduce)a.link.animate([{opacity:0},{opacity:1}],{duration:260})
 }
 a.trails=a.trails.filter(m=>{
   const u=(now-m.time)/m.duration
   if(u<0)return true
   if(u>=1){m.trail.remove();return false}
   const y=m.y+u*223,x=m.x-u*151
   const safe=1-.91*ease((y-65)/38)*(1-ease((y-242)/33))*ease((x-22)/28)*(1-ease((x-337)/39))
   paint(m.trail,x,y,m.size,0,Math.sin(u*Math.PI)*safe*(1-ease((y-512)/55)))
   return true
 })
 const [handX,handY]=palm(now)
 a.drops=a.drops.filter(d=>{
   const dt=now-d.time,after=dt-d.duration
   const u=d.duration?clamp(dt/d.duration):1
   if(after>=0&&!d.hit){
     d.hit=true;a.hit=now
     if(now-a.sound>260&&after<160){playProp('star',d.big?.78:.44);a.sound=now}
   }
   const latest=d.replaced===undefined
   const linger=latest?1000:Math.min(1000,Math.max(195,d.replaced-d.time-d.duration))
   if(after>linger+390){d.el.remove();return false}
   const disperse=reduce?0:ease((after-linger)/410)*(latest?0:1)
   const x=handX+d.dx*(1-ease(u))+disperse*d.dx*.28
   const y=handY-18-(reduce?0:(d.height+12)*(1-u*u))-40*disperse
   const size=(latest?1:1-.32*ease((now-d.replaced)/195))*(1+.13*Math.sin(Math.PI*clamp(after/260))-.28*disperse)
   paint(d.el,x,y,size,reduce?0:-98*(1-u), (reduce?1:ease(u/.18))*(1-ease((after-linger)/390)))
   return true
 })
}
function palm(now){
 if(!sky||reduce)return [58,-6,0,0]
 const reach=ease((now-sky.start)/530)*(1-ease((now-sky.last-1660)/590))
 const settle=5*Math.sin(Math.PI*clamp((now-sky.hit)/330))
 return [58+10*reach,-6-32*reach+settle,reach,settle]
}
function catchStar(d,a,t,v,sway,now){
 const [x,y,hold,settle]=palm(now)
 a.setAttribute('transform','translate('+(-5+3*sway)+' '+(9+3*v-5*hold+settle*.5)+') rotate('+(-6-10*hold)+') scale(1.05)')
 const face=a.lastElementChild
 const blink=sky?.hit??-1e6
 face.setAttribute('transform','translate('+(6+4*hold)+' '+(-9-6*hold)+') scale(1 '+(1-.89*Math.sin(Math.PI*clamp((now-blink-110)/150)))+')')
 d[3].setAttribute('d','M22 11 Q'+(54+12*hold)+' '+(32-26*hold)+' '+x+' '+y)
 d[5].setAttribute('d','M-35 14 Q-60 25 -64 '+(4-16*hold+3*v))
}
function finale(){
 const offer=config.repository?'<g data-do="github" role="link" aria-hidden="true" tabindex="-1" style="visibility:hidden">'+r(73,714,244,35,17,'transparent')+t(195,736,'去 GitHub 给项目点 Star  ↗',13,'#F6E4C1',S,500,.2)+'</g>':''
 return stage(14,loop(34,i=>e((i*73+23)%380,70+i*19,1.14,1.14,'#FFF5D484'))+
 '<g data-rain="" pointer-events="none"></g>'+
 t(195,111,'明 年 见   /   '+(year+1),15,Y,S,500,.7)+title('谢谢你，来找我。',166,31,W)+
 voiceText(farewell[0],219,17,337,195,S,500,'middle',W)+
 voiceText(farewell[1],252,17,337,195,S,500,'middle',W)+
 perform('night',g(196,433,1,0,
 p('M73 -86 A110 110 0 1 0 113 22 Q-25 92 73 -86Z',Y)+
 bean(-5,9,1.05,-8,6).replaceAll(Y,'#FFF7D9')+mot(plane(108,4,.32,-15))+
 l('M23 13 Q46 33 58 -6',K,10)+'<g data-gifts="" pointer-events="none"></g>'+
 l('M-35 12 Q-60 22 -61 0',K,10)))+
 spark(72,355,1,W)+spark(335,491,.73,W)+
 copy('如果这份回忆让你笑了一下，',600,W,17)+
 copy('可以送我一颗星星吗？',629,W,17)+
 act('star',g(195,684,1,0,r(-115,-26,230,52,26,Y)+starlet(-78,-1,.17,K)+t(10,6,'送小黑一颗星星',17,K,F,650,.5)))+
 offer+act('again',r(34,750,127,48,20,'transparent')+t(97,779,'从头再看  ↩',15,W))+act('next',r(172,750,186,48,20,'transparent')+t(264,779,'直接去选分享卡   →',15,W))+creditLine(807),night,W)
}

