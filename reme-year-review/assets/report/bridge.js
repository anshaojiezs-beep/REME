const main=document.querySelector('main'),layer=document.querySelector('#layer'),elem=scenes.map(x=>Array.from(x.children))
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,p)=>a+(b-a)*p
const ns='http://www.w3.org/2000/svg'
function node(tag,props,parent=layer){let n=document.createElementNS(ns,tag);for(let a in props)n.setAttribute(a,props[a]);parent.appendChild(n);return n}
function clone(n){let c=n.cloneNode(true);c.removeAttribute('transform');layer.appendChild(c);return c}
const letter=clone(elem[1][16]),moon=clone(elem[2][42]),blossom=clone(elem[3][8]),marks=elem[4].slice(8,13).map(clone)
const petals=[...blossom.children].slice(0,9)
const stars=Array.from({length:13},(_,k)=>node('path',{fill:k%2?'#fffaec':'#e9be72',d:'M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9'}))
const seal=node('g',{})
for(let a=0;a<4;a++)node('rect',{x:-3,y:-20,width:6,height:40,rx:1,fill:'#bd5742',transform:'rotate('+45*a+')'},seal)
const paint=(n,x,y,z,r=0,o=1)=>{n.setAttribute('transform','translate('+x+' '+y+') rotate('+r+') scale('+z+')');n.style.opacity=clamp(o)}
const spans=[1.42,1.62,1.74,1.48,1.58]
// Static clearance for the quiz hint, including during the incoming motion.
elem[1][22].setAttribute('transform','translate(26 0) '+elem[1][22].getAttribute('transform'))
const orig=scenes.map(s=>Array.from(s.children,n=>n.getAttribute('transform')||''))
function clean(i){
 for(let [j,n] of elem[i].entries()){n.style.opacity='';if(n.hasAttribute('data-motion')){n.setAttribute('transform',orig[i][j]);n.removeAttribute('data-motion')}}
 scenes[i].style.opacity='1'
 if(i===4)scenes[i].style.clipPath=''
}
function bridge(i,p){
 if(i===3){hillReveal(p);return}
 const source=i===1?elem[1][16].transform.baseVal:null
 const contact=source&&source.numberOfItems?source.getItem(0).matrix:null
 const angle=source&&source.numberOfItems>1?source.getItem(1).angle:-22
 const a=elem[i],b=elem[i+1],v=ease(p),s=Math.sin(Math.PI*p),out=1-ease((p-.06)/.42),inc=ease((p-.52)/.46)
 scenes[i+1].style.visibility='visible'
 render(i+1,0)
 b[0].style.opacity=ease((p-.12)/.7)
 for(let [j,n] of a.entries()){
 if(!j)continue
 const txt=n.tagName==='text'
 n.style.opacity=txt?out:1-ease((p-.16)/.45)
 if(j===1||j===2){n.style.opacity=1-ease((p-.25)/.55);continue}
 n.setAttribute('data-motion','1');n.setAttribute('transform','translate(0 '+(-v*(txt?120:65))+') '+(n.getAttribute('transform')||''))
 }
 for(let [j,n] of b.entries()){
 if(!j)continue
 const txt=n.tagName==='text'
 n.style.opacity=txt?inc:ease((p-.35)/.55)
 if(j===1||j===2){n.style.opacity=ease((p-.25)/.55);continue}
 n.setAttribute('data-motion','1');n.setAttribute('transform','translate(0 '+((1-v)*(txt?105:225))+') '+(n.getAttribute('transform')||''))
 }
 function trail(x,y,k=1){
 stars.forEach((n,j)=>{let angle=j*2.4+v,rad=(23+10*(j%5))*k;paint(n,x+rad*Math.cos(angle),y+rad*Math.sin(angle),s*(.32+j%4*.21),p*100+j*45,s)})
 }
 if(i===0){
 b[16].style.opacity=0
 const x=55+129*v+132*s,y=379+221*v-132*s
 paint(letter,x,y,.92*ease(p*4)+.82*s,-22+32*Math.sin(2*Math.PI*p),ease(p*5))
 trail(x,y,1.25)
 }else if(i===1){
 a[16].style.opacity=0;b[42].style.opacity=0
 const follow=1-ease(p/.38)
 const x=184-69*v+103*s+((contact?.e??184)-184)*follow
 const y=600-181*v-162*s+((contact?.f??600)-600)*follow
 paint(letter,x,y,.92+.6*s,-22+74*v+(angle+22)*follow,1-ease((p-.44)/.22))
 paint(moon,x,y,ease((p-.37)/.4)+.35*s,-13-66*(1-v),ease((p-.4)/.25))
 trail(x,y,1.65)
 }else if(i===2){
 a[42].style.opacity=0;b[8].style.opacity=0
 const x=115+78*v,y=419-53*v-58*s
 paint(moon,x,y,1+.85*s,-13+65*v,1-ease((p-.25)/.37))
 paint(blossom,x,y,.85*ease((p-.2)/.71),-49*(1-v),ease((p-.24)/.33))
 petals.forEach((n,j)=>{n.style.opacity=ease((p-.25-.033*j)/.22);n.setAttribute('transform','rotate('+(j*40-6)+')')})
 for(let n of blossom.querySelectorAll('text')){n.style.opacity=inc;if(n.getAttribute('font-size')==='73')n.textContent='0'}
 trail(x,y,2)
 }else{
 const end=[[139,337,.78,-29],[186,340,1.22,-8],[231,339,.85,19],[69,395,.85,-38],[324,372,1,40]]
 b[11].setAttribute('data-motion','1');b[11].setAttribute('transform','translate('+(-340*(1-v)) +','+((1-v)*120)+') '+orig[5][11])
 const x=273-340*(1-v),y=336+120*(1-v)
 marks.forEach((n,k)=>{a[8+k].style.opacity=0;let [X,Y,Z,A]=end[k],w=ease((p-.03*k)/.84)
 paint(n,mix(X,x,w)+s*(k-2)*40,mix(Y,y,w)-s*(70+k*15),Z*(1-.84*w),A+w*165,1-ease((p-.72)/.23))})
 paint(seal,x,y,1.4*s,180*v,ease((p-.34)/.35))
 trail(x,y,.94)
 }
}

