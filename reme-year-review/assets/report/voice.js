const {stage:roastType,page:pageType,share:shareType}=layout
const Pen='REMEPen,REMERound,sans-serif'
const inkGreen='#254F43'
const lengthOf=s=>Array.from(s).reduce((n,c)=>n+(/[ -~]/.test(c)?.66:1),0)
const fitLine=(str,sz,width)=>Math.min(sz,Math.floor(width/lengthOf(str)*10)/10-.25)
const escText=s=>s
function smallBlack(x,y,z=1){
 return g(x,y,z,0,p('M-11 2Q-10-10 0-10Q10-10 11 2Q12 10 0 10Q-12 10-11 2')+
 e(-3,0,1.7,3.1,W)+e(2,0,1.7,3.1,W)+l('M2 -8 Q2 -12 6 -13',K,1.4)+fl(7,-13,.22,8,Y,K))
}
function autograph(x,y,z){
 return g(x,y,z,-6,l('M12 -9 Q13 0 11 11 L7 8 M5 -3 Q3 2 0 4 M17 -3 L22 3 M28 -8 L28 -1 L44 -2 L46 -10 L29 -9 M32 -7 l1 2 M40 -8 l-1 3 M36 -9 L35 4 M29 2 L43 1 M26 6 L46 4 M28 9 l-2 3 M33 9 l1 3 M39 8 l1 3 M44 7 l3 3',inkGreen,1.8))
}
function voiceText(s,y,z,w=336,x=195,font=F,weight=650,anchor='middle',color=K){
 return t(x,y,escText(s),fitLine(s,z,w),color,font,weight,.1,anchor)
}
function balanced(raw){
 const flat=raw.replaceAll('|',''),quote='“'+flat+'”'
 if(lengthOf(quote)<=15.7)return [quote]
 if(raw.includes('|')){const cut=raw.indexOf('|')+1;return [quote.slice(0,cut),quote.slice(cut)]}
 let choices=[]
 for(let i=3;i<quote.length-2;i++){
  const a=quote.slice(0,i),b=quote.slice(i)
  if(/^[、，。：！？）.”\s]/.test(b)||/[a-zA-Z0-9]$/.test(a)&&/^[a-zA-Z0-9]/.test(b))continue
  const score=Math.abs(lengthOf(a)-lengthOf(b)) - (/[，！、。？]/.test(a.at(-1))?5:0) - (i===raw.indexOf('|')+1?5:0)
  choices.push([score,a,b])
 }
 if(!choices.length)return [quote]
 return choices.sort((a,b)=>a[0]-b[0])[0].slice(1)
}
function datedVoice(raw,comment,date,compact=false){
 const mode=compact?shareType:pageType, day=date?date.split('.').map(Number):null
 const dateCN=day?day[0]+' 月 '+day[1]+' 日':'',dateUS=day?date.replace('.',' / '):''
 const y=compact?346:464, rws=balanced(raw), max=Math.max(...rws.map(lengthOf))
 const center=compact?(day?396:378):528
 const q=(mid,sz,gap,wide,x,font,wt,anchor='middle')=>rws.map((s,i)=>t(x,mid+(i-(rws.length-1)/2)*gap,escText(s),Math.min(sz,(wide-5)/max),K,font,wt,.15,anchor,font===Pen?.28:0)).join('')
 const replyY=compact?452:602
 const outer=(a,b)=>'<g data-voice="source">'+a+'</g><g data-voice="reply">'+b+'</g>'
 const row=(yy,size,avatar=true)=>{
  const z=fitLine(comment,size,290),width=lengthOf(comment)*(z+.1)
  return (avatar?smallBlack(195-width/2-5,yy-5,.88):'')+t(avatar?211:195,yy,escText(comment),z,inkGreen,S,500,.1)
 }
 if(mode==='A'){
  const dateLine=day?fl(124,y-6,.43,-16,W,'#B45C3F')+fl(266,y-6,.43,9,W,'#B45C3F')+
   t(195,y,dateCN,compact?15:18,inkGreen,S,500,.7):''
  return outer(dateLine+q(center,compact?19:22,compact?26:31,338,195,F,650),row(replyY,compact?15:17))
 }
 if(mode==='B'){
  const dateLine=day?t(29,y,dateUS,compact?17:20,inkGreen,A,750,.35,'start')+
    l('M126 '+(y-6)+' H'+(compact?353:280),inkGreen,1)+
    (!compact?t(360,y-1,'那天你说',14,inkGreen,S,500,.4,'end'):''):''
  const yy=replyY-(compact?2:6)
  return outer(dateLine+q(center,compact?19:22,compact?26:31,333,26,F,700,'start'),
    l('M29 '+(yy-16)+' v19',inkGreen,2.7)+voiceText(comment,yy,compact?15:17,305,41,S,500,'start',inkGreen)+
    (!compact?t(41,yy+25,'— 小黑',13,inkGreen,F,500,.6,'start'):''))
 }
 if(mode==='C'){
  const cy=center-(compact?6:8),h=rws.length===1?50:compact?68:79
  const dateLine=day?t(195,y-6,dateCN,compact?14:17,inkGreen,F,600,.45):''
  const width=Math.min(350,Math.max(178,Math.ceil(max*(compact?18:20))+40))
  const xx=195-width/2
  const panel=r(xx,cy-h/2,width,h,19,W)+p('M'+(xx+43)+' '+(cy+h/2-2)+'l-8 13 26-13Z',W)
  return outer(dateLine+panel+q(cy+6,compact?18:20,compact?24:29,width-34,195,S,500),row(replyY+(compact?5:10),compact?15:17))
 }
 const dateLine=day?t(195,y,(compact?dateCN:dateCN+'，你说'),compact?17:19,inkGreen,Pen,400,.3)+
  l('M'+(compact?153:133)+' '+(y+8)+' q45 -5 '+(compact?84:124)+' -1',inkGreen,1.7):''
 const signY=compact?461:626
 return outer(dateLine+q(center,compact?20:23,compact?28:33,332,195,Pen,400),
  voiceText(comment,replyY-13,compact?15:17,318,195,F,550,'middle',inkGreen)+l('M242 '+signY+' h18',inkGreen,1.5)+autograph(269,signY,compact?.78:.93)+spark(320,signY-6,.36,inkGreen))
}
function roastCard(tag,label,c){
 const z=Math.max(0,st.level),j=st.joke,src=roastSources[z][j]
 return r(0,0,390,532,0,c)+top(label)+title(tag,96,33)+
  stageRows(src.quote).map((s,i,v)=>voiceText(s,153+(i-(v.length-1)/2)*23,17,340)).join('')+
  pic('mic',195,288,.93)+voiceText(roasts[z][j][0],414,16,343,195,S,500)+voiceText(roasts[z][j][1],454,18,343)+
  l('M25 482H365',K,1)+t(25,510,signature,12,K,F,550,1,'start')+
  t(365,510,st.privacy?'RE:ME ✳':src.when,13,K,S,500,.2,'end')
}
const stageRows=balanced
function roastBody(z,j){
 const [setup,payoff]=roasts[z][j]
 const dark='#61372A',type=roastType
 let res=voiceText(setup,595,16,340,195,S,500,'middle',dark)+voiceText(payoff,634,19,342,195,F,700)
 if(type==='B')res=voiceText(setup,595,16,334,28,F,500,'start',dark)+voiceText(payoff,634,19,334,28,F,750,'start')
 if(type==='C')res=smallBlack(195,571,.84)+voiceText(setup,605,16,345,195,S,500,'middle',dark)+voiceText(payoff,639,19,344,195,F,700)
 if(type==='D')res=voiceText(setup,593,16,344,195,F,550,'middle',dark)+
  l('M121 644 Q190 639 268 643','#AE523A',2.2)+voiceText(payoff,632,20,342,195,F,700)
 return '<g data-voice="reply">'+res+'</g>'
}
function roastOriginal(z,j){
 const src=roastSources[z][j],rows=stageRows(src.quote),two=rows.length===2
 const mw=Math.max(...rows.map(lengthOf)),brown='#713F30',cream='#FFF9E9'
 const q=(y,sz,width,font,weight,col=K,x=195,anchor='middle',gap=24,space=.15)=>rows.map((s,i)=>t(x,y+gap*(i-(rows.length-1)/2),escText(s),Math.min(sz,(width-4)/mw),col,font,weight,space,anchor,font===Pen?.28:0)).join('')
 const info=(y,col=brown,font=S)=>t(195,y,src.when,12.5,col,font,500,.55)
 let block
 if(roastType==='A'){
  block=l('M94 248H124 M266 248H296',brown,1)+info(253)+q(two?297:294,two?19:21,246,F,650)
 }else if(roastType==='B'){
  const h=two?92:74,y=278-h/2
  block=r(44,y,302,h,8,cream)+l('M61 '+(y+13)+'v'+(h-26),R,2.6)+
  t(76,y+23,src.when,12,brown,F,600,.45,'start')+q(y+(two?59:54),18,258,F,600,K,73,'start',23)
 }else if(roastType==='C'){
  const h=two?87:68,y=278-h/2,w=Math.min(320,Math.max(195,mw*18+34))
  block=r(195-w/2,y,w,h,20,G)+p('M207 '+(y+2)+'l-19 -13 3 14Z',G)+info(y+22,'#F9E1A9')+q(y+(two?57:50),18,w-32,S,500,cream)
 }else{
  const width=Math.min(234,lengthOf(rows.at(-1))*19-15)
  block=info(250,brown,F)+l('M'+(195-width/2)+' '+(two?312:301)+'q'+(width/2)+' -4 '+width+' -1','#FFF1C7',7)+
   q(two?295:296,21,246,Pen,400,K,195,'middle',26,.35)
 }
 return '<g data-voice="source">'+block+'</g>'
}
