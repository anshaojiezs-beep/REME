const $=sel=>document.querySelector(sel),more=$('#more'),dialog=$('dialog'),hint=$('aside'),defaultHint=hint.textContent
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let page=0,auto=false,flight=null,startAt=0,fromFilm=null,down=null,extra=false,notice,autoStep=0,screen
let times=[4.36,5,7.2,6,5,5,6,6,5,7,9,8,7,7,8,0]
function toast(msg){clearTimeout(notice);hint.textContent=msg;notice=setTimeout(()=>hint.textContent=defaultHint,3100)}
function mark(el,id){
 el.setAttribute('data-do',id);el.setAttribute('tabindex','0');el.setAttribute('role','button')
}
mark(elem[0].at(-1),'next')
for(let j=0;j<3;j++)mark(elem[1][7+j],'answer'+j)
mark(elem[2].at(-1),'next');mark(elem[4].at(-1),'saveAnger');mark(elem[5].at(-1),applause.length?'praise':'next')
const adds=scenes.map(s=>node('g',{},s))
const carry=node('g',{})
function controls(){
 $('#now').textContent=stamp(page)+' / 16';$('#next').disabled=page===15;$('#prev').disabled=page===0
 $('#toggle').textContent=auto?'Ⅱ 暂停':page===15?'↻ 重播':'▶ 连播'
 $('#sound').textContent=muted?'静音':'有声'
 $('nav').innerHTML=names.map((name,j)=>'<button aria-current="'+(j===page)+'" data-index="'+j+'"><span>'+stamp(j)+'</span>'+(j===0?'开场':name)+'</button>').join('')
}
function oldUI(i,enabled=true){
 let ui=''
 if(i===1){
  for(let j=0;j<3;j++){
   let c=elem[1][7+j].firstElementChild
   c.setAttribute('fill',!enabled||st.choice<0?W:j===1?'#AAD0AE':j===st.choice?'#EE987B':W)
  }
  if(!stats.quiz)st.choice=1
  if(enabled)ui=st.choice===-1?copy('点选一个答案',769,K,15):
    '<g class="dialogue">'+r(34,265,322,208,20,bg[1])+t(195,294,stats.omitFirst?'第一条消息的时间在上面。':stats.quiz&&st.choice===1?'答对了，就是这一句。':'我替你找到了第一句。',16,G)+
    g(0,0,1,0,r(92,319,261,51,21,G)+t(223,351,stats.first,14,W))+
    g(0,0,1,0,r(36,387,270,58,21,W)+t(171,422,stats.echo,16))+'</g>'+
    chip('next',195,751,'去看那封信  →',true,209)
  for(let j=7;j<=9;j++)elem[1][j].style.display=enabled&&st.choice!==-1?'none':''
 }
 if(i===3){
  for(let j of [18,19,20])elem[3][j].style.display=st.shown&&enabled&&j!==20?'':'none'
  if(st.shown){
   elem[3][18].textContent='你猜了 '+st.guess.toLocaleString('en-US')+' 条。'
   elem[3][19].textContent=st.guess===stats.total?'一条不差，记性真好。':(st.guess<stats.total?'比你猜的多了 ':'比你猜的少了 ')+Math.abs(st.guess-stats.total).toLocaleString('en-US')+' 条。'
   ui=link('details','展开聊天统计  ＋',788,W)
   if(extra)ui+=act('details',r(26,231,338,349,24,W)+title('这段时间，我们聊了多少？',299,26)+stats.details.map((s,j)=>copy(s,358+j*45,G,21)).join('')+copy('收起  −',548,K,14))+chip('saveData',195,620,'保存聊天卡',true,145)
  }else{
   ui=act('wheel',e(193,366,125,110,'transparent')+t(195,457,'↕  上下拖动调整',14,G))+chip('minus',89,709,'− 100',false,93)+chip('plus',301,709,'＋ 100',false,93)+t(195,714,'猜一猜',16,W)+chip('reveal',195,772,'揭晓答案  →',false,193)
  }
 }
 if(i===5&&applause.length)ui=link('next','接着往下看  ↓',800)
 adds[i].innerHTML=enabled?ui:''
}
function originalPose(i,u){render(i,u)}
function make(i){
 if(i<6)return scenes[i]
 let s=node('svg',{viewBox:'0 0 390 820'},more);s.innerHTML=builders[i-6]();wind.add(s,i);return s
}
function resetLayers(){
 for(let n of layer.children)n.style.opacity=0
}
function refresh(id){
 if(page<6){oldUI(page);return}
 let tmp=screen;screen=make(page);tmp.remove();life.attach(page,screen,id||'refresh');life.frame(performance.now())
 let el=screen.querySelector('[data-do="'+id+'"]')
 if(reduce||page===9||page===6)return
 if(id&&id.startsWith('flip')){
  for(let card of screen.querySelectorAll('[data-do^="flip"]')){
   if((el===card||id==='flipAll')&&card.dataset.do!=='flipAll'){
    card.style.transformBox='fill-box';card.style.transformOrigin='center'
    card.animate([{transform:'scaleX(.04)'},{transform:'scaleX(1.05)',offset:.75},{transform:'scaleX(1)'}],{duration:310,delay:id==='flipAll'?45*Number(card.dataset.do.slice(-1)):0,fill:'backwards'})
   }
  }
 }
 else if(id!=='privacy'&&id!=='hideText'){
  const prior=Array.from(tmp.querySelectorAll(':scope > text'),n=>n.textContent)
  for(let n of screen.querySelectorAll(':scope > text'))if(!prior.includes(n.textContent)){
   n.animate([{opacity:.6,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
  }
 }
}
function enter(i,play=true){
 if(page===14)clearSky()
 const arrived=!!(flight&&flight.end&&flight.dir===1&&flight.to===i)
 if(flight?.incoming)flight.incoming.release()
 main.style.background=bg[i]
 life.release()
 flight=null;down=null;page=i;autoStep=0;startAt=performance.now();extra=false
 resetLayers();more.replaceChildren()
 for(let [j,s] of scenes.entries()){
  s.style.visibility=i===j?'visible':'hidden';s.style.transform='';clean(j);adds[j].innerHTML=''
 }
 screen=make(i)
 if(i<6){oldUI(i);originalPose(i,play&&!reduce?0:8)}
 if(i===15)auto=false
 controls()
 if(play){music(tracks[i],.95);cue(i,arrived);accent(i)}
 if(!play)startAt-=i<6?(grid[i+1]-grid[i])*1000:5000
 life.attach(i,screen);life.frame(performance.now())
}
function accent(i){
 if(reduce||i<6||i===9||i===11)return
 let obj=screen.querySelector('[data-motif]')
 if(obj){
  obj.style.transformBox='fill-box';obj.style.transformOrigin='center'
  obj.animate([{transform:'scale(.88) rotate(-4deg)'},{transform:'scale(1.05) rotate(2deg)',offset:.44},{transform:'scale(1)'}],{duration:490,easing:'ease-out'})
 }
 if(i===10||i===7){
  screen.querySelectorAll('[data-do^="file"],[data-do^="flip"]').forEach((n,k)=>{
   n.animate([{transform:'translateY(18px)'},{transform:'translateY(-4px)'},{transform:'none'}],{duration:410,delay:(i===10?26:44)*k,fill:'backwards'})
  })
 }
}
function animState(i){
 if(i===10)revealLead()
 if(!auto)return
 if(i===3)st.shown=true
 if(i===9&&st.level<0)st.level=1
 if(i===11)st.month=0
}
const passes=[
 [278,312,195,351,sun(0,0,1.1,R),bubble(0,0,1.67,-4,G,(words[st.word]?.[0]||'…'),20)],
 [195,351,104,302,bubble(0,0,1.5,-4,G),fl(0,0,1.35,0)],
 [286,548,192,435,post(0,0,1,6),fl(0,0,1.87,7,W,R)],
 null, // The folder and the stage meet behind two curtain panels.
 null, null,
 [157,304,195,282,plane(0,0,.45,-6),heart(0,0,.46)],
 null, null,
 [258,476,195,309,plane(0,0,.44,-15),sun(0,0,1.7,R)]
]
function changeSound(i){
 if(revised&&(i===3||i===4||i===5||i===8||i===9))return
 if(fresh){
   if(i<5)fx(grid[i+1]-spans[i],spans[i],.8)
   else if(i===8)playProp('flap',.72,.24)
   else if(i===11)playProp('air',.53)
   return
 }
 // Let the score carry the quiet scenes. No prop accents on these cuts.
 if(i===10||i===13)return
 if(i===9||i===12){fx(3.08,.65,i===9?.44:.34);return}
 fx(...shifts[i],.85)
}
function prepare(to,drag=false){
 if(to<0||to>15||flight||to===page)return
 if(page===14)clearSky()
 life.freeze();animState(to);cutFx()
 let i=Math.min(page,to),dir=to>page?1:-1
 if(i===3){if(dir<0)oldUI(3,true)}
 else if(i<6){oldUI(i,false);if(i<5)oldUI(i+1,false)}
 let other=make(to);other.style.visibility='visible'
 let a=dir===1?screen:other,b=dir===1?other:screen
 if(i>=6&&dir<0)more.prepend(other)
 let pair=passes[i-5]
 if(pair){
  pair=pair.slice()
  if(i===5)pair[5]=bubble(0,0,1.67,-4,G,(words[st.word]?.[0]||'…'),(words[st.word]?.[0]||'…').length>7?15:20)
  if(i===11){
   const [x,y,z,a]=page===11&&!reduce?monthRun.plane():skyPath(0)
   const slot=0
   pair[slot]=x;pair[slot+1]=y;pair[4]=plane(0,0,z,a)
  }
  carry.innerHTML='<g>'+pair[4]+'</g><g>'+pair[5]+'</g>'
 }
 const dur=(spans[i]||[1.1,1.09,1.16,1,.91,1.08,1.13,.87,1.46,1.18][i-5])*1000
 flight={to,i,dir,a,b,pair,dur:reduce?180:dur,drag,t:performance.now(),x:0,end:1,init:0}
 if(!drag){changeSound(i);music(tracks[to])}
 if(!pair&&i>=8&&!reduce){
  flight.other=other;flight.incoming=createLife()
  flight.incoming.attach(to,other);flight.incoming.frame(performance.now())
 }
 paintFlight(0)
}
function paintFlight(f){
 const {i,dir,a,b,pair}=flight;flight.x=f
 let v=dir>0?f:1-f,u=ease(v),wave=Math.sin(Math.PI*v)
 resetLayers()
 scoreFlight(flight,v)
 if(flight.incoming){if(i===8)theatre(flight,v);else sceneChange(flight,v);return}
 if(i<5&&!reduce){
  clean(i);originalPose(i,8);clean(i+1);life.restore(page);bridge(i,v)
  if(i===2&&!st.shown)number.textContent=st.guess.toLocaleString('en-US')
  return
 }
 if(i<6){clean(i);originalPose(i,8);life.restore(page)}
 if(i<5){clean(i+1);originalPose(i+1,8)}
 a.style.opacity=1;b.style.opacity=u
 if(reduce)return
 a.style.transform='translateY('+(-12*u)+'%) scale('+(1-.1*u)+')'
 b.style.transform='translateY('+(10*(1-u))+'%)'
 main.style.background=bg[i]
 let [x1,y1,x2,y2]=pair
 let x=mix(x1,x2,u)+wave*(i%2?64:-63),y=mix(y1,y2,u)-wave*95
 let fade=ease((v-.05)/.2)*(1-ease((v-.76)/.23)),morph=ease((v-.34)/.33)
 if([6,11,14].includes(i)){
   const from=a.querySelector('[data-motif]');if(from)from.style.opacity=1-ease(v/.23)
 }
 if([5,7].includes(i)){
   const dest=b.querySelector('[data-motif]');if(dest)dest.style.opacity=ease((v-.76)/.24)
 }
 paint(carry,x,y,1+wave*(i===6?.12:.57),-23*Math.sin(v*Math.PI*2),fade)
 carry.children[0].style.opacity=1-morph;carry.children[1].style.opacity=morph
 stars.forEach((n,k)=>{let w=k*2.4+v*1.2,h=37+10*(k%6);paint(n,x+h*Math.cos(w),y+h*Math.sin(w),wave*(.26+k%4*.21),v*120+k*25,wave)})
}
function navigate(dir){if(!flight){stopAuto();prepare(page+dir)}}
function jump(i,play=true){
 stopAuto();cutFx();enter(i,play)
}
function showCard(key){
 st.returnTo=page;st.share=Math.max(0,listCards().findIndex(n=>n[0]===key));jump(15)
}
function action(id){
 if(flight||!id)return
 if(id==='star'){if(page===14)sendStar();return}
 if(id==='again'){st.praise=0;paintPraise();st.choice=-1;st.shown=false;st.level=-1;st.joke=0;st.archive=-1;st.month=0;st.returnTo=0;st.share=0;st.flip.clear();st.last=-1;jump(0);return}
 if(id==='ending'){jump(14);return}
 if(id==='github'&&page===14){if(config.repository&&screen.querySelector('[data-do=github][aria-hidden=false]'))window.open(config.repository,'_blank','noopener,noreferrer');return}
 if(id==='perform'){if(page===14){sendStar();return}if(page===11){stopAuto();monthRun.choose(st.month)}else {life.respond();if(revised&&page===9)return;if(revised&&page===5){spot('smile',.65);return}if(fresh)playProp(['air','mail','keys','gear','pulse','praise','pop','turn','folder','mic','flap','air','step','soft','fall','flip'][page],.8)}return}
 stopAuto()
 let k=Number(id.match(/\d+$/)?.[0]),s=st
 if(id==='next'){navigate(1);return}
 if(id==='return'){jump(st.returnTo);return}
 if(id==='praise'&&applause.length){
  st.praise=(st.praise+1)%applause.length;paintPraise(true);life.respond();tick(4,.72);return
 }
 if(id==='export'){download();fresh?playProp('stamp'):tick(4);return}
 if(id.startsWith('save')){showCard(({saveWord:'word',saveAnger:'anger',saveFile:'file'+s.archive,saveJoke:'joke',saveRole:'role',saveQuote:'quote',saveData:'data'})[id]);return}
 if(id.startsWith('answer')){s.choice=k;tick(k===1?4:5)}
 else if(id==='plus'||id==='minus'){s.guess=Math.max(0,Math.min(Math.max(9999,stats.total),s.guess+(id==='plus'?100:-100)));tick(3)}
 else if(id==='details'){extra=!extra;tick(1)}
 else if(id==='reveal'){s.shown=true;startAt=performance.now();cue(3)}
 else if(id.startsWith('word')){s.word=(s.word+k)%words.length;tick(s.word%3)}
 else if(id==='flipAll'){s.flip=new Set([0,1,2,3,4,5]);s.last=5;fresh?playProp('flipAll'):fx(24.58,1.2)}
 else if(id==='resetFlip'){s.flip.clear();s.last=-1;tick(3)}
 else if(id.startsWith('flip')){if(s.flip.has(k))s.flip.delete(k);else s.flip.add(k);s.last=s.flip.has(k)?k:[...s.flip].at(-1)??-1;tick([0,2,5,4,3,8][k])}
 else if(id==='files'){revealLead();jump(10);return}
 else if(id.startsWith('level')){s.level=k;s.joke=0;tick([2,5,6][k])}
 else if(id==='moreJoke'){s.joke=(s.joke+1)%roasts[s.level].length;revised?(reduce&&spot('knock2')):fresh?playProp(['step','rim','drum'][(s.joke+Math.max(0,s.level))%3]):tick(6+s.joke)}
 else if(id==='readFirst'||id.startsWith('file')){s.archive=id==='readFirst'?Math.max(0,stats.primary):k;s.featured=s.archive===stats.primary;fresh?personaProp(s.archive):fx(3.07,1.22,.77)}

 else if(id==='skip'){if(s.archive===notes.length-1){s.archive=-1;navigate(1);return}s.archive++;tick(1)}
 else if(id==='alternate'){if(s.alt.has(s.archive))s.alt.delete(s.archive);else s.alt.add(s.archive);tick(2)}
 else if(id==='backFiles'){s.featured=false;s.archive=-1;tick(0)}
 else if(id==='monthStep'){monthRun.next();return}
 else if(id.startsWith('month')){monthRun.choose(k);return}
 else if(id.startsWith('role')){s.role=k;tick(k)}
 else if(id==='moreQuote'){s.quote=(s.quote+1)%sayings.length;tick(8)}
 else if(id==='privacy'||id==='hideText'){s[id]=!s[id];tick(1)}
 else if(id.endsWith('Card')){let n=listCards().length;s.share=(s.share+n+(id==='prevCard'?-1:1))%n;tick(2)}
 refresh(id)
}
function stopAuto(){
 if(!auto&&!fromFilm)return
 focusFire=false;auto=false;fromFilm=null;stopFilm();music(tracks[page],.7);startAt=performance.now()-5000;controls()
}
function startAuto(){
 if(flight)return
 if(auto){stopAuto();return}
 if(page===15){st.returnTo=0;st.share=0;st.choice=-1;st.flip.clear();st.last=-1;enter(0,false)}
 auto=true;controls()
 if(!page){
  st.praise=0;paintPraise();st.shown=true;oldUI(1,false);oldUI(3,false);original(0);fromFilm={at:performance.now(),time:ctx?.currentTime??0,idx:-1}
 }else{
  let i=page;animState(i);enter(i)
 }
}
function movie(now){
 let time=bank&&film?ctx.currentTime-fromFilm.time:(now-fromFilm.at)/1000
 let i=Math.min(5,grid.filter(t=>time>=t).length-1)
 if(focusFire&&time>=grid[6]-.93){
  focusFire=false;stopAuto();enter(5,false);return
 }
 if(time>=grid[6]-.88){
  fromFilm=null;stopFilm();enter(5,false);prepare(6);return
 }
 if(i!==fromFilm.idx){
  page=i;screen=scenes[i];fromFilm.idx=i;clean(i);life.attach(i,screen);controls();scenes.forEach((s,k)=>{s.style.visibility=i===k?'visible':'hidden';adds[k].innerHTML=''})
  if(i===3){for(let j of [18,19])elem[3][j].style.display=''
   elem[3][20].style.display='none';elem[3][18].textContent=stats.daysLine;elem[3][19].textContent=stats.runLine}
  if(i===1){st.choice=1;oldUI(1,true)}
 }
 resetLayers();clean(i);render(i,8*(time-grid[i])/(grid[i+1]-grid[i]))
 life.frame(now,time-grid[i])
 if(i<5&&grid[i+1]-time<spans[i]){clean(i+1);bridge(i,1-(grid[i+1]-time)/spans[i])}
}
function advance(){
 if(page===15){auto=false;controls();return}
 if(page===14){st.share=0;st.returnTo=0}
 prepare(page+1)
}
function loopFrame(now){
 requestAnimationFrame(loopFrame)
 if(fromFilm){movie(now);return}
 if(flight){
  wind.draw(flight.a,now);wind.draw(flight.b,now)
  if(flight.incoming){life.frame(now);flight.incoming.frame(now)}
  if(flight.drag)return
  let u=clamp((now-flight.t)/flight.dur)
  paintFlight(mix(flight.init,flight.end,u))
  if(u>=1&&flight.incoming){finishStage(flight,now);return}
  if(u>=1){let next=flight.end?flight.to:page;enter(next,!!flight.end)}
  return
 }
 let elapsed=(now-startAt)*.001
 if(dialog.open)return
 if(page===14)starFrame(now)
 if(page<6)originalPose(page,reduce?8:Math.max(0,elapsed*8/(grid[page+1]-grid[page])))
 life.frame(now);wind.draw(screen,now)
 if(!auto)return
 let updated=false
 if(page===7&&autoStep<6&&elapsed>.72+autoStep*.68){st.flip.add(autoStep);st.last=autoStep;tick(autoStep++);updated=true}
 if(page===10&&elapsed>5.8&&autoStep<1&&st.featured){st.featured=false;st.archive=-1;tick(0,.62);autoStep++;updated=true}
 if(page===11&&autoStep<monthStops.length-1&&elapsed>1.43+2*autoStep)monthRun.choose(++autoStep)
 if(updated)refresh(page===7?'flip'+st.last:undefined)
 if(elapsed>=times[page])advance()
}
function pointerAction(ev){return ev.target.closest('[data-do]')?.dataset.do}
main.addEventListener('pointerdown',ev=>{
 if(flight||ev.button!==0||!ev.isPrimary)return
 ready().then(()=>{if(!flight&&!fromFilm)music(tracks[page],.56)})
 if(fromFilm){stopAuto();enter(page,false);return}
 down={guess:st.guess,y:ev.clientY,x:ev.clientX,id:pointerAction(ev),at:performance.now(),key:ev.pointerId}
 main.setPointerCapture(ev.pointerId)
})
main.addEventListener('pointermove',ev=>{
 if(!down||ev.pointerId!==down.key)return
 let d=down.y-ev.clientY
 if(down.id==='wheel'){
  let value=Math.max(0,Math.min(Math.max(9999,stats.total),down.guess+Math.round(d*820/main.clientHeight/7)*10))
  if(st.guess!==value){st.guess=value;number.textContent=value.toLocaleString('en-US');if(!down.beep||performance.now()-down.beep>115){down.beep=performance.now();fresh?playProp('gear',.56):fx(16.22,.105,.8)}}
  return
 }
 if(!flight&&Math.abs(d)>12&&Math.abs(d)>Math.abs(ev.clientX-down.x)){
  stopAuto();prepare(page+Math.sign(d),true)
 }
 if(flight?.drag)paintFlight(clamp(d*flight.dir/(main.clientHeight*.54)))
})
function release(ev){
 if(!down||ev.pointerId!==down.key)return
 let tap=down;down=null
 if(flight?.drag){
  let f=flight,dist=(tap.y-ev.clientY)*f.dir
  f.drag=false;f.init=f.x;f.t=performance.now()
  f.end=ev.type!=='pointercancel'&&(f.x>.29||dist>32&&f.t-tap.at<380)?1:0
  f.dur=Math.max(120,Math.abs(f.end-f.x)*f.dur*.74)
  if(f.end){music(tracks[f.to]);changeSound(f.i)}
 }else if(ev.type!=='pointercancel'&&Math.hypot(tap.y-ev.clientY,tap.x-ev.clientX)<14){
  if(tap.id&&tap.id!=='wheel')action(tap.id)
  else if(auto)stopAuto()
  else if(page===2||page===3&&st.shown&&!extra||page===1&&st.choice!==-1)navigate(1)
 }
}
main.onpointerup=main.onpointercancel=release
main.addEventListener('click',ev=>{if(ev.detail===0)action(pointerAction(ev))})
function stopAtCurrent(){
 if(flight)enter(flight.x>.5?flight.to:page,false)
 if(fromFilm){stopAuto();enter(page,false)}else stopAuto()
 cutFx()
}
$('#menu').onclick=()=>{stopAtCurrent();dialog.showModal()}
$('header button').onclick=()=>dialog.close()
$('nav').onclick=async ev=>{
 let b=ev.target.closest('button');if(!b)return
 let i=Number(b.dataset.index);dialog.close();await ready()
 if(i===15){st.returnTo=page===15?0:page;st.share=0}
 if(i===10)revealLead()
 if(i===5){st.praise=0;paintPraise()}
 if(i===1)st.choice=-1
 if(i===3)st.shown=false
 jump(i)
}
$('#prev').onclick=async()=>{await ready();if(fromFilm)stopAtCurrent();navigate(-1)}
$('#next').onclick=async()=>{await ready();if(fromFilm)stopAtCurrent();navigate(1)}
$('#toggle').onclick=async()=>{await ready();if(auto){stopAtCurrent();return}startAuto()}
$('#sound').onclick=async()=>{muted=!muted;controls();await ready();if(ctx){master.gain.setTargetAtTime(muted?0:.94,ctx.currentTime,.027);if(!fromFilm)music(tracks[page])}}
document.addEventListener('keydown',ev=>{
 if(dialog.open||ev.repeat)return
 if((ev.key==='Enter'||ev.key===' ')&&pointerAction(ev)){ev.preventDefault();['github','star'].includes(pointerAction(ev))?action(pointerAction(ev)):ready().then(()=>action(pointerAction(ev)));return}
 if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(ev.key)){
  ev.preventDefault();$('#'+(['ArrowDown','ArrowRight'].includes(ev.key)?'next':'prev')).click()
 }else if(ev.key===' '&&ev.target.tagName!=='BUTTON'){ev.preventDefault();$('#toggle').click()}
})
let wheelAt=0
main.addEventListener('wheel',ev=>{
 if(Math.abs(ev.deltaY)<15||performance.now()-wheelAt<1100||flight||dialog.open)return
 wheelAt=performance.now();if(fromFilm)stopAtCurrent();navigate(Math.sign(ev.deltaY))
})
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){stopAtCurrent();ctx.suspend()}else ctx.resume()})

if($('#fire')){
 $('#fire').onclick=async()=>{
  await ready();if(!bank)return
  stopAtCurrent();enter(3,false);st.shown=true;oldUI(3,false);oldUI(1,false)
  focusFire=true;auto=true
  const begin=grid[4]-1.74
  original(begin);fromFilm={at:performance.now()-begin*1000,time:ctx.currentTime-begin,idx:-1};controls()
 }
 $('#toNight').onclick=async()=>{await ready();stopAtCurrent();jump(14)}
 $('#toCards').onclick=async()=>{await ready();stopAtCurrent();st.share=0;st.returnTo=0;jump(15)}
}
enter(0,false);requestAnimationFrame(loopFrame)
