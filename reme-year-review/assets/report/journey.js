// Keep a single character on the path. Only the caption and active marker change on contact.
const monthStops=[[59,513],[150,504],[241,477],[332,440]].slice(0,milestones.length)
function skyPath(seconds){
 const x=(seconds*35+165)%500-50
 const distance=ease((x-12)/248)
 const y=307-52*distance+4*Math.sin(x*.034)
 return [x,y,.39-.175*distance,4+7*Math.cos(x*.034)]
}
function monthLabel(j){
 const u=milestones[j]
 return t(195,593,u[0]+' 月  /  '+u[1],18,G)+voiceText(u[2]?'“'+u[2]+'”':'这一站，没有留下短句。',645,16,338,195,S,500)+copy(u[3],685,K,16)
}
function monthButton(j){return j===monthStops.length-1?'看看我们的关系':'去下一个月份'}
function journey(){
 const j=st.month,[x,y]=monthStops[j]
 return stage(11,title('一起走过的几站。',117,28)+copy('这些日子，你来过。',150,G,14)+
 memoryCounts.map(([v,w],i)=>t(61+89*i,199,v,35,G,A,700)+t(61+89*i,226,w,13)).join('')+
 mot(plane(...skyPath(0)),'glider')+
 // Paint each hillside over the roots. Their sway pivots remain below the ridge.
 plant(20,357,.84,-9)+p('M-6 510 Q126 249 393 427 V544H-6Z','#8CB59C')+
 plant(362,305,.83,4)+p('M-6 461Q168 545 400 350V545H-6Z',G)+
 l('M14 502Q129 559 372 415',W,3)+
 monthStops.map(([x,y],i)=>act('month'+i,e(x,y,19,19,i===j?Y:W)+t(x,y+4,milestones[i][0]+'月',12)+r(x-28,y-29,56,58,0,'transparent'))).join('')+
 '<ellipse data-shadow="" cx="'+x+'" cy="'+(y-19)+'" rx="21" ry="3.5" fill="#162C22" opacity=".21"/>'+
 act('perform','<g data-walker="" transform="translate('+x+' '+(y-19)+') scale(.77) translate(0 -38)">'+bean(0,0,1,0,4)+'</g>','让小黑跳一下')+
 '<g data-memory="">'+monthLabel(j)+'</g>'+pill('monthStep',monthButton(j),728))
}
const monthRun=(()=>{
 let svg,walker,shadow,craft,copyBlock,step,markers,hop,pending,clock,planePose
 function attach(root,now){
  svg=root;clock=now;hop=null;pending=null;planePose=skyPath(0)
  walker=root.querySelector('[data-walker]');shadow=root.querySelector('[data-shadow]')
  craft=root.querySelector('[data-motif="glider"]>g')
  copyBlock=root.querySelector('[data-memory]');step=root.querySelector('[data-do="monthStep"]')
  markers=monthStops.map((_,i)=>root.querySelector('[data-do="month'+i+'"]'))
 }
 function contact(i){
  st.month=i
  markers.forEach((el,k)=>{
   el.firstElementChild.setAttribute('fill',k===i?Y:W)
   el.setAttribute('aria-pressed',String(i===k))
  })
  copyBlock.innerHTML=monthLabel(i)
  step.querySelector('text').textContent=monthButton(i)
  step.setAttribute('aria-label',monthButton(i))
  fresh?playProp('land'+i,.95):tick([1,2,4,8][i],.78)
 }
 function start(to,now){
  const from=st.month,span=Math.abs(to-from)
  hop={from,to,at:now,air:[325,435,535,625][span],height:[22,44,56,65][span],landed:false}
  if(fresh)playProp(to%2?'lift':'air',.75);else if(to!==from)fx(4.94,.28,.34)
 }
 function choose(to){
  if(reduce){st.month=to;fresh?playProp('land'+to,.8):tick([1,2,4,8][to]);refresh();return}
  if(hop){pending=to===hop.to?null:to;return}
  start(to,performance.now())
 }
 function next(){
  const planned=pending??hop?.to??st.month
  if(planned<monthStops.length-1)choose(planned+1)
  else if(!hop)navigate(1)
 }
 function frame(now,eyes){
  if(!svg)return
  const t=(now-clock)*.001
  planePose=skyPath(t)
  const [px,py,k,angle]=planePose
  craft.setAttribute('transform','translate('+px+' '+py+') rotate('+angle+') scale('+k+')')
  let [x,base]=monthStops[st.month],lift=0,squish=0,stretch=0,lean=0,gaze=0,lag=0,apex=0
  if(hop){
   let {from,to,at,air,height}=hop
   let dt=now-at,launch=135,land=launch+air,dir=Math.sign(to-from)
   let u=clamp((dt-launch)/air),anticipate=Math.sin(Math.PI*clamp(dt/launch))**2
   let absorb=Math.sin(Math.PI*clamp((dt-land)/146))**2
   let rebound=Math.sin(Math.PI*clamp((dt-land-146)/115))**2
   let [ax,ay]=monthStops[from],[bx,by]=monthStops[to]
   // Arc in world coordinates, relative to the sloping line between both footholds.
   apex=4*u*(1-u)
   x=mix(ax,bx,u);base=mix(ay,by,u)
   lift=height*apex
   squish=.16*anticipate+.17*absorb-.035*rebound
   stretch=.09*Math.sin(2*Math.PI*u)
   lean=dir*(-6*anticipate+14*Math.sin(2*Math.PI*u)+6*absorb-2*rebound)
   gaze=dir*ease(dt/100)*(1-ease((dt-land)/200))
   lag=dir*(9*anticipate-17*Math.sin(2*Math.PI*u)+14*absorb-5*rebound)
   if(!hop.landed&&dt>=land){hop.landed=true;contact(to)}
   if(to!==from)copyBlock.setAttribute('opacity',dt<land?1-ease((dt-land+130)/130):ease((dt-land)/156))
   if(dt>=land+262){
    hop=null
    if(pending!==null){const dest=pending;pending=null;start(dest,now)}
   }
  }
  let breathe=.018*Math.sin(t*3.5),tilt=lean-3+2*Math.sin(t*2.5)
  let sx=.77*(1+squish*.64-stretch*.56-breathe*.42),sy=.77*(1-squish+stretch+breathe)
  walker.setAttribute('transform','translate('+x+' '+(base-19-lift)+') rotate('+tilt+') scale('+sx+' '+sy+') translate(0 -38)')
  eyes(walker.firstElementChild,t,5*gaze-3,-3*apex,0,lag+3*Math.sin(t*3))
  shadow.setAttribute('cx',x);shadow.setAttribute('cy',base-19)
  shadow.setAttribute('rx',21-10*apex+8*squish);shadow.setAttribute('opacity',.21-.16*apex)
 }
 return {attach,frame,choose,next,plane:()=>planePose||skyPath(0)}
})()
