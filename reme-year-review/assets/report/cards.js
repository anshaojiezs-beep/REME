function listCards(){
 const a=words[st.word],z=Math.max(0,st.level),j=st.joke,role=roles[st.role]
 return [
 ...[stats.primary,...notes.map((_,i)=>i).filter(i=>i!==stats.primary)].filter(i=>i>=0&&notes[i][5]).map(i=>{
  const n=notes[i],second=st.alt.has(i)&&n[8]
  const label=i===stats.primary?(stats.annual?'年度主人格':'这一刻的你'):n[0]
  return ['file'+i,n[10]+'   /   '+label,n[1],n[2],n[3],n[second?9:6],n[second?8:5],n[second?11:4]]
 }),
 ['anger',names[4],'那一刻','anger',bg[4],front[4][7],front[4][3]+'|'+front[4][4],front[4][2].slice(0,5)],
 a&&['word','年度口头禅',a[0],'mail',bg[6],a[1]+' 条消息表达了这个意思。',a[2]],
 roasts[z][j]&&['joke','AI 吐槽大会',['温柔一点','实话实说','别留面子'][z],'mic',bg[9],roasts[z][j][1],roasts[z][j][0]],
 roles.length>1&&role&&['role','聊天关键词','幕后搭档','pair',bg[12],role[0]+'占所列话题提及量的 '+role[1]+'%',role[3]],
 ['quote','AI 的一句话评价','这一年，AI 眼中的我','garden',bg[13],'—— 和你一起的小黑',sayings[st.quote]],
 ['data','聊天记录',stats.total.toLocaleString('en-US')+' 条文字消息','plane',mint,stats.daysLine,stats.details.slice(0,2).join('，')]
 ].filter(Boolean)
}
function portrait(key){
 let old=elem[4].slice(7,23)
 let a=old.map(n=>{let m=n.cloneNode(true);m.removeAttribute('style');m.setAttribute('transform',orig[4][elem[4].indexOf(n)]);return m.outerHTML}).join('')
 if(key==='anger')return '<defs><clipPath id="crater"><rect x="62" y="133" width="266" height="225" rx="108"/></clipPath></defs><g clip-path="url(#crater)">'+g(195,243,.68,0,g(-195,-430,1,0,a))+'</g>'
 return g(195,254,.67,0,g(-195,-430,1,0,a))
}
function cardMarkup(n){
 const markup=cardBody(n)
 return n[0].startsWith('file')?markup+creditLine(509,234,true):markup
}
function cardBody(n){
 let [key,label,tag,kind,c,foot,quote,date]=n,num=quote.split('|').length
 let show=!(st.hideText&&(key.startsWith('file')||['word','anger','joke'].includes(key)))
 if(!show&&key.startsWith('file'))foot='这一幕，留给自己。'
 if(!show&&key==='word')tag='我的年度常用语'
 if(!show&&key==='word')foot='我的年度常用语。'
 if(!show&&key==='joke')foot='小黑说完，默默关掉了麦克风。'
 if(!show&&key==='anger')foot='这张提醒卡由小黑签收。'
 if(!show&&key==='anger')tag='这次得改'
 if(key==='joke'&&show)return roastCard(tag,label,c)
 if(key.startsWith('file')&&show){
  return r(0,0,390,532,0,c)+top(label)+title(tag,99,34)+pic(kind,195,219,.9)+
    datedVoice(quote,foot,st.privacy?null:date,true)+
    l('M25 482H365',K,1)+t(25,510,signature,12,K,F,550,1,'start')+
    t(365,510,st.privacy?'RE:ME ✳':String(year),13,K,A,700,1,'end')
 }
 return r(0,0,390,532,0,c)+top(label)+title(tag,114,tag.length>8?29:35)+
 (kind==='anger'?portrait(kind):pic(kind,195,kind==='heart'?255:247,kind==='heart'?.97:1.04))+
 (show?lines(quote,404-(num-1)*16,Math.min(18,Math.floor(342/Math.max(...quote.split('|').map(s=>s.length)))),K,29,F,650):sun(195,391,.56,G))+
 copy(foot,461,G,Math.min(15,Math.floor(336/foot.length-.5)))+l('M25 482H365',K,1)+t(25,510,signature,12,K,F,550,1,'start')+t(365,510,st.privacy?'RE:ME ✳':String(year)+(date?' . '+date:''),13,K,A,700,1,'end')
}
function sharing(){
 let cards=listCards(),i=st.share%cards.length,n=cards[i],key=n[0]
 return stage(15,title('这一张，很像我。',105,29)+
 g(55,142,.718,0,r(-5,-5,400,542,6,W)+cardMarkup(n))+
 ['prevCard','nextCard'].map((id,j)=>act(id,g(j?364:26,330,1,0,r(-24,-95,48,190,0,'transparent')+e(0,0,18,18,W)+l(j?'M-3 -6L3 0 -3 6':'M3 -6L-3 0 3 6',K,2)),j?'下一张':'上一张')).join('')+
 copy(stamp(i)+'   /   '+cards.length+'    ·    '+n[1],568,K,14)+
 chip('privacy',119,615,st.privacy?'显示日期':'隐藏日期',st.privacy,138)+
 (key.startsWith('file')||['word','anger','joke'].includes(key)?chip('hideText',271,615,st.hideText?'显示原话':'隐藏原话',st.hideText,138):chip('nextCard',271,615,'换一张',false,138))+
 pill('export','保存高清图片',662,G,W,238)+copy('PNG   ·   1560 × 2128   ·   仅保存到本机',747,K,13)+act(st.returnTo?'return':'again',t(103,793,st.returnTo?'回到刚才那页  ↩':'从头再看  ↩',15))+act('ending',t(288,793,'去看小黑接星星',15,G)))
}
async function download(){
 const n=listCards()[st.share%listCards().length],svg='<svg xmlns="'+ns+'" width="1560" height="2128" viewBox="0 0 390 532">'+document.getElementById("report-type").outerHTML+cardMarkup(n)+'</svg>'
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}))
 try{
 let im=new Image();im.src=url;await im.decode()
 let canvas=document.createElement('canvas');canvas.width=1560;canvas.height=2128;canvas.getContext('2d').drawImage(im,0,0)
 let blob=await new Promise(res=>canvas.toBlob(res,'image/png')),a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download='REME-'+n[1].replace(/\s*\/\s*/g,'-')+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch(err){console.error(err);toast('图片生成失败，请再试一次')}
 finally{URL.revokeObjectURL(url)}
}
