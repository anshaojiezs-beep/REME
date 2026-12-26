const fresh=true
let revised=true,focusFire=false
const patchMap={"boom": [0.15, 2.12], "pressure": [2.42, 0.81], "marks": [3.38, 1.99], "smile": [5.52, 0.595011], "close": [6.265011, 0.55], "part": [6.965011, 0.65], "hem": [7.765011, 0.53], "fallDrape": [8.445011, 0.974989], "knock1": [9.57, 0.449977], "knock2": [10.169977, 0.35], "foot1": [10.669977, 0.475011], "foot2": [11.294989, 0.76], "foot3": [12.204989, 0.76], "jump": [13.114989, 0.25]}
tracks[5]=1
function spot(name,v=1){if(revised&&patchMap[name])fx(...patchMap[name],v,0,3)}
// Each threshold belongs to this particular transition. Dragging back and forth cannot retrigger the same pass.
function scoreFlight(f,v){
 if(!revised||reduce)return
 const forward=f.dir===1
 function once(id,at,name,gain=1){
   if((forward?v>=at:v<=at)&&!f[id]){
     f[id]=true
     if(f.end)spot(name,gain)
   }
 }
 if(f.i===3&&forward){
   once('pre',.49,'pressure')

 }
 if(f.i===4&&forward)once('arrive',.923,'smile')
 if(f.i===8){
   once('shut',forward?.008:.99,'close',.91)
   once('slide',forward?.465:.46,'part',.86)
 }
 if(f.i===9){
   if(forward){
     once('drop',.015,'close',1.04)
     once('edge',.485,'hem',.94)
   }else once('rise',.565,'part',.92)
 }
}
const reelMap={"wood": [31.033832, 0.46], "mail": [31.703832, 0.894989], "paper": [32.808821, 1.49], "keys": [34.508821, 0.36], "click": [35.078821, 0.36], "air": [35.648821, 0.53], "mic": [36.388821, 0.92], "gear": [37.518821, 0.14], "stamp": [37.868821, 0.25], "wind": [38.328821, 4.91], "night": [43.448821, 4.7], "card0": [48.358821, 0.39], "card1": [48.958821, 0.42], "card2": [49.588821, 0.43], "card3": [50.228821, 0.4], "land0": [50.838821, 0.54], "land1": [51.588821, 0.53], "land2": [52.328821, 0.65], "land3": [53.188821, 0.61], "folder": [54.008821, 1.89], "turn": [56.108821, 0.64], "drum": [56.958821, 1.19], "show": [58.358821, 2.12], "praise": [60.688821, 2.45], "star": [63.348821, 2.565011], "fall": [66.123832, 0.41], "lift": [66.743832, 0.57], "pop": [67.523832, 0.69], "flip": [68.423832, 0.675011], "step": [69.308844, 0.5], "rim": [70.018844, 0.3], "sign": [70.528844, 0.93], "soft": [71.668844, 1.57], "rustle": [73.448844, 0.65], "crack": [74.308844, 1.29], "wheel": [75.808844, 0.75], "bubbles": [76.768844, 1.2], "leaf": [78.178844, 1.57], "spark": [79.958844, 0.76], "flap": [80.928844, 0.49], "pulse": [81.628844, 0.59], "flipAll": [82.428844, 1.8]}
function playProp(name,volume=1,delay=0){if(fresh&&reelMap[name])fx(...reelMap[name],volume,delay)}
function personaProp(n){
 const prop=['wood','spark','leaf','air','rustle','paper','land3','keys','pulse','bubbles','wheel','crack','drum','soft','praise','stamp'][n]
 playProp('card'+(n%4),.60)
 playProp(prop,.93,.16)
}
function newPageSound(i,arrived=false){
 if(revised){
   if(i===4){fx(...patchMap.boom,1,reduce?0:.12,3);if(!reduce)spot('marks',.84);return}
   if(i===5){if(!arrived||reduce)spot('smile');return}
   if(i===9){if(reduce)spot('knock2',.74);return}
 }
 if(i<6){
  if(i===3&&!st.shown)return
  fx(grid[i],grid[i+1]-grid[i]-(spans[i]||1.1),1);return
 }
 if(i===10&&st.archive>=0){personaProp(st.archive);return}
 if(i===14){playProp('night',.69);return}
 playProp(['pop','turn','folder','show','paper','wind','pulse','soft','night','flip'][i-6],.93)
}
function bedLevel(i){return [ .625,.69,fresh?.355:.52 ][i]}
let ctx,master,musicBus,loaded,bank,muted=false,currentBed=-1,bed,film,ducker
let effects=new Set()
function ready(){
 if(!window.AudioContext&&!window.webkitAudioContext)return Promise.resolve()
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  master=ctx.createGain();master.gain.value=muted?0:.94;master.connect(ctx.destination)
  musicBus=ctx.createGain();musicBus.connect(master)
  loaded=Promise.all(clips.map(s=>ctx.decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer))).then(b=>{bank=b
  for(let k=0;k<3;k++){
   let stop=Math.floor([144/11,14.4,1920/145][k]*b[k].sampleRate),n=Math.floor(.64*b[k].sampleRate)
   for(let j=0;j<b[k].numberOfChannels;j++){
    let data=b[k].getChannelData(j)
    for(let h=0;h<n;h++){
     let a=h/n*Math.PI/2
     data[stop-n+h]=Math.cos(a)*data[stop-n+h]+Math.sin(a)*data[h]
    }
   }
  }}).catch(()=>toast('当前浏览器无法播放音乐'))
 }
 if(ctx.state==='suspended')ctx.resume()
 return loaded
}
function silence(obj,d=.1){
 if(!obj)return
 const now=ctx.currentTime,par=obj.vol.gain
 par.cancelScheduledValues(now);par.setValueAtTime(par.value,now);par.linearRampToValueAtTime(0,now+d)
 obj.src.stop(now+d+.02)
}
function voice(index,bus){
 const src=ctx.createBufferSource(),vol=ctx.createGain();src.buffer=bank[index];src.connect(vol);vol.connect(bus)
 return {src,vol}
}
function stopFilm(){if(film){silence(film,.38);film=null}}
function music(index,fade=1.64){
 if(!bank||currentBed===index)return
 silence(bed,fade)
 currentBed=index;bed=null
 if(index<0)return
 const obj=bed=voice(index,musicBus),a=ctx.currentTime
 obj.src.loop=true;obj.src.loopStart=.64;obj.src.loopEnd=[144/11,14.4,1920/145][index]
 obj.vol.gain.setValueAtTime(0,a);obj.vol.gain.linearRampToValueAtTime(bedLevel(index),a+fade)
 obj.origin=a;obj.src.start()
}
function original(time){
 if(!bank)return
 music(-1,.25);stopFilm();film=voice(4,master);film.src.start(0,time)
}
function fx(at,d,v=1,delay=0,index=5){
 if(!bank||muted||film)return
 let obj=voice(index,master),t=ctx.currentTime+delay,param=obj.vol.gain
 param.setValueAtTime(0,t);param.linearRampToValueAtTime(v,t+.009);param.setValueAtTime(v,t+d*.78);param.linearRampToValueAtTime(0,t+d)
 obj.src.start(t,at,d);effects.add(obj);obj.src.onended=()=>effects.delete(obj)
 if(v>=.85){musicBus.gain.setTargetAtTime(.71,ctx.currentTime,.045);clearTimeout(ducker);ducker=setTimeout(()=>musicBus.gain.setTargetAtTime(1,ctx.currentTime,.23),Math.min(700,d*770))}
}
function cutFx(){for(let obj of effects)silence(obj,.055);effects.clear()}
const flicks=[[4.94,.44],[5.45,.4],[6.01,.52],[12.33,.59],[17.76,.66],[21.42,.44],[22.04,.5],[24.84,.83],[27.52,.89]]
function tick(i,v=.85){
 if(revised&&page===9){if(reduce)spot('knock2');return}
 if(revised&&page===5){spot('smile',.74);return}
 if(fresh){
   if(page===10&&st.archive>=0){personaProp(st.archive);return}
   const key=page===7||page===15?'card'+(i%4):page===6?['keys','pop','wood'][i%3]:page===9?['step','rim','drum'][Math.max(0,st.level)]:page===12?['wood','click','pulse','step','keys'][i%5]:({1:'flip',3:'gear',5:'praise',10:'turn',13:'flap'})[page]||'wood'
   playProp(key,v);return
 }
 fx(...flicks[i%flicks.length],v)}
const shifts=[[2.95,1.4],[7.12,1.6],[14.36,1.55],[19.55,1.33],[24.28,1.53],[26.03,1.2],[12.31,.72],[3.13,1.15],[21.41,1],[25.01,.78],[7.37,1.35],[14.85,1.03],[3,1.36],[7.45,1.2],[24.53,1.23]]
function cue(i,arrived=false){
 if(fresh){newPageSound(i,arrived);return}
 if(i<6){if(i===3&&!st.shown)return;fx(grid[i],grid[i+1]-grid[i]-(spans[i]||1.3),.97);return}
 tick([2,3,1,6,0,8,4,1,7,2][i-6],.74)
}
