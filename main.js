import {arcade} from './scores.js'
import {orbit,challenge,beacon,accuracy} from './rules.js'
const $=id=>document.getElementById(id),canvas=$('art'),g=canvas.getContext('2d'),start=$('start'),label=$('status'),note=$('note')
g.scale(2,2)
const tau=2*Math.PI,point=e=>{let r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(600,Math.round((e.clientX-r.left)*600/r.width))),Math.max(0,Math.min(480,Math.round((e.clientY-r.top)*480/r.height)))]}
function disk(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function line(x,y,X,Y,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function text(s,x,y,size=16,col='white'){g.font='600 '+size+'px system-ui';g.fillStyle=col;g.textAlign='center';g.fillText(s,x,y)}
function shade(x,y,r,col){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');disk(x,y,r,a)}
let running=false,moves=[]
async function launch(){
 if(running||start.disabled)return
 start.disabled=true;start.textContent='Starting…'
 const seed=await board.begin()
 moves=[];reset(seed);start.textContent='Playing';running=true
}
function end(score){
 running=false;start.disabled=false;start.textContent='Play again'
 board.end(score,moves)
 try{let best=Math.max(+(localStorage.getItem(slug)||0),score);localStorage.setItem(slug,best);note.textContent+=' · Best '+best}catch{}
}
start.onclick=launch
function animate(step,draw){
 let then=performance.now(),acc=0
 function frame(t){
  if(running){acc+=Math.min(100,t-then);while(acc>=1000/30&&running){step();acc-=1000/30}draw()}else acc=0
  then=t;requestAnimationFrame(frame)
 }
 draw();requestAnimationFrame(frame)
}
import {LAND,DOTS,CITIES} from './places.js'
const land=[],bits=atob(LAND),rad=Math.PI/180
for(let i=0;i<DOTS;i++)if(bits.charCodeAt(i>>3)&(1<<(i&7)))land.push([Math.asin(1-2*(i+.5)/DOTS),i*2.399963229728653%(2*Math.PI)-Math.PI])
const slug='dead-reckoning',board=arcade(slug)
let maps=challenge(12),round=0,total=0,phase='intro',pick,at=0
note.textContent='Five rounds. Five seconds to memorise each pin. Tap the map once it turns.'
function reset(seed){maps=challenge(seed);round=0;total=0;begin()}
function begin(){at=performance.now();phase='remember';start.disabled=true;start.textContent='Look closely';note.textContent='Remember the red pin.';pick=null}
function step(){
 if(phase==='remember'&&performance.now()-at>=5000){phase='turn';at=performance.now()}
 if(phase==='turn'&&performance.now()-at>550){phase='guess';start.textContent='Your turn';note.textContent='Tap where the red pin was.'}
}
function draw(){
 let m=maps[round],turn=phase==='guess'||phase==='reveal',t=turn?1:0
 label.textContent='Round '+(round+1)+'/5  ·  '+total+' pts'
 g.fillStyle='#b4dbd4';g.fillRect(0,0,600,480)
 if(phase==='turn'){g.fillStyle='#153d40';g.fillRect(0,0,600,480);text('Reorienting…',300,240,24);return}
 g.save();g.translate(300,240);g.rotate(t*m.angle);let scale=1+(m.zoom-1)*t;g.scale(scale,scale)
 for(let i=-8;i<=8;i++)line(i*50,-240,i*50,240,'#47767733')
 for(let i=-5;i<=5;i++)line(-400,i*48,400,i*48,'#47767733')
 for(const [a,b] of land)disk(b*95,-a*131,1.96,'#437761')
 for(let n of ['London','New York','Tokyo','Sydney','Cape Town','São Paulo','Dubai','Singapore'])if(CITIES[n]){let [,a,b]=CITIES[n];disk(b*95*rad,-a*131*rad,3,'#ffebac');text(n,b*95*rad,-a*131*rad-6,9,'#112f36')}
 g.restore()
 g.save();g.translate(550,54);disk(0,0,31,'#fff6de');g.rotate(m.angle*t);text('N',0,-12,13,'#163d3e');line(0,15,0,-7,'#be402a',3);line(-5,0,0,-7,'#be402a',3);line(5,0,0,-7,'#be402a',3);g.restore()
 if(phase!=='guess'){
  let x=turn?m.tx:300+m.x,y=turn?m.ty:240+m.y
  if(pick){line(x,y,...pick,'#152931',2);disk(...pick,9,'#fff');disk(...pick,6,'#172847')}
  disk(x,y,18,'#f650383d');disk(x,y,11,'white');disk(x,y,8,'#e03525')
 }
 if(phase==='remember'){g.fillStyle='#ad422a';g.fillRect(0,0,600*(1-(performance.now()-at)/5000),7)}
}
canvas.onclick=e=>{
 if(phase!=='guess')return
 pick=point(e);moves.push(pick);phase='reveal';let n=accuracy(maps[round],...pick);total+=n
 note.textContent='You scored '+n+' / 1,000. Your guess is blue.';start.disabled=false;start.textContent='Next map'
 if(round===4){note.textContent+=' Total '+total+' / 5,000';end(total)}
 draw()
}
start.onclick=()=>{if(running&&phase==='reveal'){round++;begin()}else launch()}
animate(step,draw)
