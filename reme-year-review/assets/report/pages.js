const stamp=(i)=>String(i+1).padStart(2,'0')
function say(){
 if(!words.length)return stage(6,title('你的年度口头禅',123,33)+bubble(195,301,1.4,-4,W,'保密得真好。',16)+copy('没找到反复出现的完整表达。',442)+field(659)+perform('meadow',g(195,622,1,0,l('M-34 0Q-66 0 -72 -41',K,12)+l('M33 -1 Q73 -10 66 -43',K,12)+bean(0,0,1.16,10,-6)))+link('next','下一页  ↓',774,W))
 let w=words[st.word]
 return stage(6,title('你的年度口头禅',123,33)+floating(
 (words.length>1?act('word1',bubble(109,210,.83,-8,W,words[(st.word+1)%words.length][0],16)):'')+(words.length>2?act('word2',bubble(280,241,.86,8,'#E3D5E6',words[(st.word+2)%words.length][0],16)):''))+
 mot(act('word1',bubble(195,351,1.67,-4,G,w[0],w[0].length>7?15:20)))+
 t(195,457,String(w[1]),50,K,A,700,-1)+copy('条消息表达了这个意思',487,G,14)+copy(w[2],525,K,16)+
 field(659)+perform('meadow',g(195,622,1,0,l('M-34 0 Q-66 0 -72 -41',K,12)+l('M33 -1 Q73 -10 66 -43',K,12)+bean(0,0,1.16,10,-6)))+
 (words.length>1?chip('word1',122,736,'换一句',false,122):'')+chip('saveWord',words.length>1?267:195,736,'留张卡片',false,122)+link('next','下一页  ↓',795,W))
}
function deck(){
 let j=st.last
 return stage(7,title('有些数字，',120)+title('我猜你没数过。',163)+copy('点一下，翻开你的六张底牌。',211,K,16)+
 facts.map(([q,v],i)=>{let x=104+(i%2)*182,y=302+123*Math.floor(i/2),o=st.flip.has(i)
 return act('flip'+i,g(x,y,1,[ -3,3,1,-2,-2,2][i],r(-79,-55,158,110,15,o?W:[G,lav,rose,'#9BB9A5',B,G][i])+(o?t(0,-8,v,23,K,F,700)+t(0,26,q,13):t(-57,-28,stamp(i),13,W,A,700)+[fl(0,1,1.3,0),sun(0,1,1.15,W),heart(0,0,.6,W),spark(0,0,1.63,W),bean(0,2,.52,5),post(0,2,.46,-12)][i])),q)}).join('')+
 copy(j<0?'从最想知道的那一张开始。':facts[j][2],667,K,16)+
 pill(st.flip.size===6?'next':'flipAll',st.flip.size===6?'看看未拆档案':'全部翻开',706)+link(st.flip.size===6?'resetFlip':'next',st.flip.size===6?'重新盖上':'留一点悬念  ↓'))
}
function envelope(){
 return stage(8,title('还有几件事，',135)+title('我没好意思说。',180)+
 perform('peek',g(195,392,1,-6,r(-135,-76,121,52,14,G)+r(-135,-52,270,163,18,G)+
 g(-9,-19,1,-7,r(-100,-86,216,150,9,W)+sun(-72,-63,.52,G)+l('M-53 -66 H-18 M-53 -56 H-33',G,3))+
 bean(27,-35,1.4,9,7)+'<g data-flap="1">'+p('M-150 -12Q-152 -31 -128 -31 H127 Q153 -31 147 -10 L134 102 Q131 115 111 115 H-111 Q-132 115 -134 100Z','#759C84')+
 mot(fl(-8,43,1.87,7,W,R))+'</g>'))+
 spark(61,269,.93,W)+spark(315,241,.6,G)+copy('这回，换我拿起话筒。',579,K,19)+
 copy('你确定要听吗？',617,G,18)+pill('next','拆开我的秘密档案',681,K,W,242)+link('files','先看人格档案  →',790))
}
function roast(){
 const z=st.level,j=st.joke,on=z>=0&&!!roasts[z][j]
 return stage(9,title(z>=0?['轻轻说一句','那我直说了','这可是你选的'][z]:'我能说实话吗？',129,35)+
 ['温柔一点','实话实说','别留面子'].map((s,i)=>chip('level'+i,78+i*117,194,s,z===i)).join('')+
 p('M0 251Q36 290 68 249L0 612Z M390 251Q358 283 321 249L390 612Z','#CA7962')+
 p(on&&'AD'.includes(roastType)?'M68 230 L30 525 Q182 583 358 525 L322 230Z':'M126 240 L30 525 Q182 583 358 525 L264 240Z','#F6CE9E')+e(194,527,154,23,'#AC5545')+
 gig(on)+(on?roastOriginal(z,j):'')+
 (on?roastBody(z,j)+(roasts[z].length>1?chip('moreJoke',120,707,'再来一条',false,130):'')+chip('saveJoke',271,707,'晒这条',true,130):copy(z<0?'这些话，我憋到今天。':'这一档没找到合适的原话。',623)+copy(z<0?'你来选，我能说到什么程度。':'小黑不能为了包袱编故事。',657))+
 link('next',on?'行了，下一份档案  ↓':'先放我一马  ↓',785))
}
function revealLead(){
 st.archive=stats.primary
 st.featured=st.archive>=0
 if(st.featured)st.alt.delete(st.archive)
}
function archives(){
 let i=st.archive
 if(i<0)return stage(10,title(stats.primary>=0?'原来，我还有这么多面。':'翻翻小黑的观察笔记。',114,27)+copy(stats.primary<0?'还没找到合适的原话，先看看角色吧。':'点开一张，看看小黑记住了什么。',160,G,15)+
 notes.map(([label,name,kind,color,,,,,,,code],j)=>{
  const col=j%4,row=Math.floor(j/4)
  const tile=r(-40,-53,80,106,9,j===stats.primary?G:W)+r(-36,-49,72,59,6,color)+pic(kind,0,-19,.235)+
   t(0,27,code,11.5,j===stats.primary?W:G,A,700,1)+t(0,44,label,12.5,j===stats.primary?W:K,F,600)
  return act('file'+j,g(61.5+col*89,248+116*row,1,[1.6,-2,1.3,-1.2][(col+row)%4],tile),stamp(j)+' '+code+' '+name)
 }).join('')+
 pill('readFirst',stats.primary<0?'从第一份读起':'回看我的人格卡',690)+link('next','去看看我们走过的几站  ↓',781))
 let n=notes[i],alt=st.alt.has(i)&&!!n[8]
 if(st.featured&&i===stats.primary)return stage(10,
  t(195,102,(stats.annual?'年度主人格':'这一刻的你')+'    ·    '+n[10],16,G,F,650,1)+title(n[1],161,36)+
  perform('portrait',pic(n[2],195,310,1))+
  datedVoice(n[alt?8:5],n[alt?9:6],n[alt?11:4])+
  (n[8]?chip('alternate',107,674,'换个瞬间',false,132):'')+
  chip('saveFile',n[8]?270:195,674,'保存我的人格卡',true,158)+
  act('backFiles',r(23,705,344,65,15,'transparent')+copy('等等，你以为自己只有这一面吗？',730,G,16)+copy('展开全部档案  →',757,K,15))+
  link('next','继续下一章  ↓',801),n[3])
 return stage(10,t(195,106,stamp(i)+' / '+notes.length+'    ·    '+n[10]+'    ·    '+n[0],15,G,F,650,.7)+title(n[1],167,36)+
 perform('portrait',pic(n[2],195,316,.99))+(n[5]?datedVoice(n[alt?8:5],n[alt?9:6],n[alt?11:4]):copy('这一页，没找到合适的原话。',511)+copy('小黑先把位置留给你。',552,G))+
 (n[8]?chip('alternate',112,677,'换个瞬间',false,137):'')+(n[5]?chip('saveFile',n[8]?278:195,677,'晒我的'+n[7],true,137):'')+
 chip('backFiles',112,739,'全部档案',false,137)+chip('skip',278,739,i===notes.length-1?'看成长回顾':'下一份 →',false,137)+link('next','跳到下一章  ↓',798),n[3])
}
function relation(){
 if(roles.length<2)return stage(12,title('聊过的那些事。',155,30)+perform('friends',pic('pair',195,363,1.1))+copy(roles.length?roles[0][0]+' · '+roles[0][3]:'没有足够的线索给话题排个名。',560)+pill('next','听听小黑怎么说',701))
 let j=st.role,offset=0
 return stage(12,title('我们是幕后搭档。',119,32)+copy('这些词，在对话里出现过。',160,K,17)+copy('按提及消息数占比，同一条可计多个词',190,G,13)+
 roles.map(([n,v,c],i)=>{let arc='<circle cx="195" cy="346" r="127" fill="none" stroke="'+c+'" stroke-width="'+(i===j?32:20)+'" pathLength="100" stroke-dasharray="'+Math.max(0,v-.7)+' '+(100.7-v)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 195 346)"/>';offset+=v;return act('role'+i,arc,n)}).join('')+
 perform('friends',pic('pair',195,333,.68))+t(195,430,roles[j][1]+'%',28,K,A,700)+
 roles.map(([name,v,c],i)=>{let x=i<3?78+i*117:135+(i-3)*120,y=i<3?539:589;return act('role'+i,g(x,y,1,0,r(-55,-20,110,40,20,j===i?c:W)+t(0,5,name+' '+v+'%',13,j===i?W:K)))}).join('')+
 copy(roles[j][3],663,K,16)+pill('saveRole','保存幕后搭档',705)+link('next','最后一句话  ↓',792))
}
function review(){
 let j=st.quote
 return stage(13,copy('如果只能用一句话评价你',126,K,19)+t(83,261,'“',114,G,H,700)+
 lines(sayings[j],289,j===0?30:29,K,50,F,700)+t(310,472,'”',106,G,H,700)+
 copy('—— 和你一起的小黑',478,K,15)+
 field(626)+perform('reply',g(183,581,1,3,bean(-33,0,1.02,-6,4)+mot(post(33,28,.8,-16))))+
 chip('moreQuote',117,710,'再评价一次',false,137)+chip('saveQuote',272,710,'存下这句',false,137)+link('next','收下最后一封信  ↓',783,W))
}
const builders=[say,deck,envelope,roast,archives,journey,relation,review,finale,sharing]
