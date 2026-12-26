// The opening owns the scene entrance and type. The character rig owns all joints and held props.
const number=scenes[3].querySelector('text[font-size="73"]')
const hand=scenes[0].children[7].children[3], wand=scenes[5].children[11].querySelector('g[transform^="translate(117 -85)"]')
const initial=new WeakMap()
function move(el,x,y,angle=0,size=1){
 if(!initial.has(el))initial.set(el,el.getAttribute('transform')||'')
 el.setAttribute('transform','translate('+x+' '+y+') '+initial.get(el)+' rotate('+angle+') scale('+size+')')
}
function render(i,u){
 const rise=(t,d=.7)=>1-(1-clamp((u-t)/d))**3
 const wave=Math.sin(u*Math.PI),hop=t=>Math.sin(clamp(u-t)*Math.PI)
 const h=elem[i]
 if(i===0){move(h[7],0,42*(1-rise(0,1.4)),2*wave);move(hand,0,0,13*wave)}
 if(i===1)for(let j=0;j<3;j++)move(h[7+j],390*(1-rise(j+1)),0)
 if(i===2){move(h[42],0,5*Math.sin(u*Math.PI/4),-4*wave);move(h[88],0,2*wave)}
 if(i===3){
  move(h[8],0,0,wave*2,.85+.15*rise(0,2)+.045*hop(3))
  const value=!st.shown?st.guess:Math.round(mix(fromFilm?0:st.guess,stats.total,clamp(u/3)**1.3))
  const label=value.toLocaleString('en-US')
  if(number.textContent!==label)number.textContent=label
 }
 if(i===4&&!reduce)volcano(u*(grid[5]-grid[4])/8)
 if(i===4)[1,2,3,2.5,2.5].forEach((t,n)=>move(h[8+n],0,-12*hop(t),0,rise(t-.5,.5)+.12*hop(t)))
 // The pencil arrives during the preceding transition. Continue from the landing point.
 if(i===5){
  const cheer=reduce?0:hop(.5)
  move(h[11],0,7*wave-11*cheer,wave*2+3*cheer)
  move(wand,0,0,45*u,1+.25*hop(3)+.18*cheer)
 }
}

// Draw before the transition so the quote is present from the first visible frame.
function paintPraise(animate=false){
 const h=elem[5], box=h[6],entry=applause[st.praise]
 if(!entry){
  box.innerHTML=copy('这批记录里没找到合适的夸奖。',213,G,17)+copy('那就先给自己画一朵小红花。',246,K,17)
  return
 }
 const [m,d]=entry.day.split('.').map(Number)
 const rows=balanced(entry.quote)
 const caption=m+' 月 '+d+' 日　·　'+(entry.excerpt?'原话节选':'你的原话')
 box.innerHTML=t(195,190,caption,14,G,S,500,.55)+
   rows.map((v,k)=>voiceText(v,232+(k-(rows.length-1)/2)*28,21,336,195,Pen,500)).join('')
 h[13].textContent=entry.lines[0];h[14].textContent=entry.lines[1]
 if(animate&&!reduce){
  for(let n of [box,h[13],h[14]])n.animate([{opacity:.2,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:390,easing:'ease-out'})
  for(let k=0;k<9;k++){
    const x=273,y=334,a=k*2.4,dist=34+13*(k%3)
    const fleck=node('g',{'pointer-events':'none'},adds[5])
    fleck.innerHTML=spark(x,y,.34+(k%3)*.1,[G,W,R][k%3])
    const motion=fleck.animate([{opacity:0,transform:'translate(0,0)'},{opacity:1,offset:.27},{opacity:0,transform:'translate('+dist*Math.cos(a)+'px,'+dist*Math.sin(a)+'px)'}],{duration:650+k*27,easing:'ease-out'})
    motion.onfinish=()=>fleck.remove()
  }
 }
}
paintPraise()
