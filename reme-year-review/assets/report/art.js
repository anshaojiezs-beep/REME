const ink='#28352F',lav='#B3A5CF',clay='#A44939',rose='#ECA99F',sea='#95C0B3',paper='#F7EEDF',mint='#BED5BA',night='#343854'
const floating=s=>'<g class="float">'+s+'</g>',spin=s=>'<g class="spin">'+s+'</g>'
const mot=(s,id='seed')=>'<g data-motif="'+id+'">'+s+'</g>'
const post=(x,y,z=1,a=0,c=W)=>g(x,y,z,a,r(-58,-38,116,76,4,c)+l('M-55 -35 L0 8 55 -35 M-55 35 L-20 -5 M55 35 L20 -5',R,2)+fl(0,6,.65,0,Y,R))
const heart=(x,y,z,c=clay)=>g(x,y,z,0,p('M0 34 C-96 -23 -23 -62 0 -26 C28 -62 95 -22 0 34Z',c))
const bubble=(x,y,z,a,c,txt='',size=17)=>g(x,y,z,a,r(-91,-30,182,60,29,c)+p('M45 20L71 45 68 19Z',c)+t(0,6,txt,size,c===G||c===K?W:K))
const mike=(x,y,z,a=0)=>g(x,y,z,a,r(-7,22,14,79,6,K)+r(-22,-36,44,78,22,K)+l('M-32 8V19A32 32 0 0 0 32 19V8 M-28 100H28',K,6)+loop(4,i=>l('M-10 '+(-15+i*10)+'h20',Y,3)))
const plane=(x,y,z,a=0,c=W)=>g(x,y,z,a,p('M-100 -22 L94 -45 -37 55 -45 16Z',c)+p('M94 -45 L-45 16 -37 55 -17 20Z',G)+p('M94 -45 L-27 11 18 58Z',c)+p('M-37 55 L-27 11 -12 27Z','#77A797'))
const starlet=(x,y,z,c=W)=>g(x,y,z,-9,p('M0 -65 L18 -23 65 -20 30 11 42 58 0 34 -43 57 -32 11 -68 -20 -21 -23Z',c))
const happy=(x,y,z=1,a=0)=>g(x,y,z,a,l('M-26 23Q-21 56 -43 56M18 25Q36 53 16 62',K,12)+bean(0,0,1,0,5)+l('M-28 0Q-72 1 -66 -32 M30 -4 Q59 4 67 -27',K,10))
const field=(hi=660,c=G)=>g(0,hi,1,0,p('M-5 42 Q107 -36 238 16 Q320 49 400 0V300H-5Z',c)+plant(23,-49,.78,-14,c)+plant(67,4,.55,-20,c)+plant(372,-75,1,17,c)+fl(337,71,.6,9)+fl(44,95,.45,-11))
const sheets=(x,y,k=1)=>g(x,y,k,0,loop(6,i=>g((i%3-1)*5,-i*9,1,i%2?2:-2,r(-64,-8,128,15,3,i%2?G:W)+l('M-50 0H36',i%2?sea:lav,2))))
const frame=(x,y,k,a)=>g(x,y,k,a,r(-64,-80,128,160,4,W)+r(-52,-67,104,111,2,sea)+p('M-52 8 Q-2 -14 52 9 V44 H-52Z',G)+bean(0,13,.76,-7)+fl(30,-33,.7,5)+l('M-24 62H24',K,2))
function pic(type,x=195,y=355,k=1){
 let art={
 ...portraits,
 glass:()=>bean(-50,8,1.47,-8,8)+l('M32 20 L99 87',G,20)+e(0,-12,59,59,W)+e(0,-12,49,49,K)+e(-4,-12,23,37,W)+e(4,-10,10,21)+spark(89,-53,.92,G),
 mic:()=>e(0,86,125,17,rose)+happy(-29,14,1.08,-10)+mike(65,-15,.98,14)+l('M60 -73l20 -23 M90 -53l31 -8',K,4),
 plane:()=>p('M-139 54Q-123 19 -90 37Q-54 -9 -12 48Q51 -11 99 40Q136 25 141 66H-136Z','#FFFFFF73')+bean(-25,-18,.94,12,8)+plane(9,13,1.22,-10)+l('M-128 30l35 -12 M-112 44l31 -8',G,3),
 paint:()=>g(8,0,1,-20,p('M-113 0 C-125 -113 102 -110 114 -9 Q121 39 60 19 Q28 8 45 60 C22 111 -100 88 -113 0Z',W)+[R,Y,G,lav].map((c,i)=>e(-80+i*47,-22-Math.sin(i)*26,16,14,c)).join('')+e(-43,38,13,13,'#E9BCC5'))+bean(68,43,.85,9,-7)+joint('brush',l('M55 58L-6 -18',K,8)+e(-10,-19,9,12,clay)),
 garden:()=>l('M-31 27Q-32 -21 -83 -52 M5 12 Q10 -38 10 -72 M19 16Q102 9 99 -51',G,6)+fl(-83,-52,1.47,2,W)+fl(10,-74,1.5,-8,Y,R)+fl(99,-51,1.2,8,rose,K)+bean(0,29,1.38,2,2,false)+r(-64,63,130,17,8,G),
 turn:()=>joint('drafts',sheets(-43,73,1.13))+bean(39,12,1.1,-13,-7)+joint('undo',p('M-103 -3L-81 -66 -70 -41 C-17 -113 89 -95 116 -21 Q38 -88 -51 -18 L-18 -12Z',G)),
 hill:()=>p('M-151 79 Q-63 -76 34 -3 L152 80Z',G)+p('M-112 79Q31 -86 149 79Z','#789F86')+joint('path',l('M-53 62Q-4 49 -30 18Q-51 -2 -10 -22',W,5))+bean(-22,-36,.7,-6,7)+l('M50 9V-88',K,3)+joint('flag',p('M50 -88L121 -70 50 -51Z',R)),
 pair:()=>e(0,68,140,12,'#20342118')+bean(-46,14,1.23,8,11)+g(53,21,1,-7,e(0,0,46,49,W)+e(-19,-4,5,10)+e(-2,-4,5,10)+fl(22,-44,.86,0,rose,G))+heart(1,-74,.59),
 heart:()=>bean(0,-17,1.48,-7)+joint('hug',heart(6,34,1.53,R))+joint('arms',l('M-46 -8 Q-93 39 -46 42 M44 -12 Q91 26 56 43',K,14)),
 mail:()=>bean(0,-25,1.18,0,-3)+post(-1,42,1.49,-8),
 lens:()=>frame(-39,-7,.93,-14)+frame(41,9,.94,11),
 star:()=>starlet(0,0,1.8,Y)+bean(0,5,1.04,-9,5),
 sun:()=>e(0,0,100,100,Y)+happy(0,0,1.1,5)
 }
 return g(x,y,k,0,spark(-129,-52,.71,G)+spark(128,53,.56,G)+(art[type]||art.star)())
}
const lines=(s,y,z=18,c=K,gap=z*1.48,f=S,w=500)=>s.split('|').map((v,i)=>t(195,y+i*gap,v,z,c,f,w,.2)).join('')
const act=(id,svg,desc='')=>'<g role="button" tabindex="0" data-do="'+id+'" aria-label="'+xml(desc||svg.replace(/<[^>]*>/g,'')||id)+'">'+svg+'</g>'
const pill=(id,text,y=706,c=K,d=W,w=214)=>act(id,btn(text,c,d,y,w))
const chip=(id,x,y,txt,active=false,w=106)=>act(id,g(x,y,1,0,r(-w/2,-20,w,40,20,active?K:W)+t(0,5,txt,14,active?W:K)))
const link=(id,txt,y=785,c=K)=>act(id,r(81,y-24,228,37,10,'transparent')+t(195,y,txt,14,c,F,550,.5))
const leaf=(x,y,k,a,c)=>g(x,y,k,a,p('M0 0 Q-50 -60 0 -113 Q49 -63 0 0Z',c))
function stage(i,body,color=bg[i],fg=K){return r(0,0,390,820,0,color)+top(String(i).padStart(2,'0')+'   /   '+names[i],fg)+body}
