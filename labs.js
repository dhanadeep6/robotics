const mint='#9befc4', peach='#ff986c', ivory='#f1f8ec', faint='#416369', tau=Math.PI*2;
let runFrame=0;
function setupArt(id,height){
 const canvas=$(id), c=canvas.getContext('2d');
 canvas.width=1200; canvas.height=height*2;
 c.scale(2,2);
 function line(x,y,X,Y,color=faint,width=2,dashed=false){
   c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dashed?[6,6]:[]);
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.setLineDash([])
 }
 function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function block(x,y,w,h,color,r=6){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function label(x,y,s,color=ivory,size=18,align='left'){
   c.textAlign=align;c.font='600 '+size+'px Consolas,monospace';c.fillStyle=color;c.fillText(s,x,y)
 }
 function clear(){
   c.clearRect(0,0,600,height);
   for(let y=15;y<height;y+=25)for(let x=12;x<600;x+=25)dot(x,y,1.1,'#396066')
 }
 // Overhead view. Nose points along local +x.
 function car(x,y,theta,scale=1,left=0,right=0){
   c.save();c.translate(x,y);c.rotate(-theta);c.scale(scale,scale);
   block(-43,-30,80,60,'#071d25',10);block(-43,-34,80,60,peach,10);
   block(-36,-27,48,46,'#182e35',6)
   for(let j=0;j<3;j++){block(-32,-24+j*14,39,12,'#425661',3);block(-31,-24+j*14,9,12,'#f5bc69',2)}
   for(let s of [-1,1]){
     let a=s<0?left:right;
     block(-21,s*40-9,42,18,'#081e26',5);
     for(let i=0;i<6;i++) block(-19+((i*6+a)%36+36)%36,s*40-7,3,14,'#607883',1)
   }
   line(20,-15,30,-4,ivory,4);line(30,-4,20,7,ivory,4);c.restore()
 }
 return {c,line,dot,block,label,clear,car}
}
function animate(draw,rate=1){
 cancelAnimationFrame(runFrame)
 let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches, time=0, last=0;
 function paint(){
   draw(time);
   if($('scrub')&&playing)$('scrub').value=1000*((time%cycle())/cycle())
 }
 function cycle(){
   if($('sequence'))return Math.min(8,$('sequence').value.split(',').length)+1;
   return $('scene')?.dataset.period*1||5
 }
 if($('scrub')){
   $('scrub').oninput=()=>{playing=false;time=Number($('scrub').value)/1000*cycle();toggle()}
 }
 function tick(now){
   if(!playing)return;
   if(!last||now-last>=32){
     time+=last?Math.min(.1,(now-last)/1000)*rate:0;
     last=now;paint()
   }
   runFrame=requestAnimationFrame(tick)
 }
 function toggle(){
   $('play').textContent=playing?'Ⅱ  Pause':'▷  Play';
   cancelAnimationFrame(runFrame);last=0;paint();if(playing)runFrame=requestAnimationFrame(tick)
 }
 $('play').onclick=()=>{playing=!playing;toggle()}
 $('restart').onclick=()=>{time=0;playing=true;toggle()}
 toggle()
 return {paint,reset(){time=0;if($('scrub'))$('scrub').value=0;paint()},pause(){playing=false;toggle()}}
}
function hero(){
 const {c,clear,line,label,dot}=setupArt('model',380);
 let yaw=0, target=0,spread=0;
 const anim=animate(t=>{
   clear();spread+=.15*(target-spread);let angle=-.79+yaw+Math.sin(t*.54)*.38;
   c.save();c.translate(300,219);
   for(let i=-6;i<=6;i++){
     line(i*37-135,33+i*11,i*37+135,33-i*11,'#2c5054',1);
   }
   c.strokeStyle='#547377';c.lineWidth=1;c.setLineDash([4,8]);
   c.beginPath();c.ellipse(0,35,240,99,0,0,tau);c.stroke();c.setLineDash([])
   c.fillStyle='#071f2477';c.beginPath();c.ellipse(0,54,170,66,0,0,tau);c.fill()
   rover(c,angle,spread,t*1.5,1.94-spread*.42,.61);c.restore()
   label(26,36,'FIG. 01',mint,15);label(571,36,'ESP32',mint,15,'right');
   for(let x of [32,568])for(let y of [62,340]){line(x-6,y,x+6,y,mint,1);line(x,y-6,x,y+6,mint,1)}
   dot(299,355,3,peach);line(254,355,290,355);line(308,355,344,355)
 });
 let start=null,base=0;
 $('model').onpointerdown=e=>{start=e.clientX;base=yaw;$('model').setPointerCapture(e.pointerId)}
 $('model').onpointermove=e=>{if(start!==null){yaw=base+(e.clientX-start)*.018;anim.paint()}}
 $('model').onlostpointercapture=()=>start=null
 $('explode').onclick=()=>{target=target?0:1;if($('play').textContent.includes('Play'))spread=target;$('explode').textContent=target?'Assemble':'Explode view';anim.paint()}
}
const labs=[
 ['Steer the rover','Ideal rolling · 14 cm track · 2 seconds. The dotted path predicts the axle centre. The view scales to fit.',[['Left wheel',-30,30,12,'cm/s'],['Right wheel',-30,30,20,'cm/s']]],
 ['Shape a pulse','Time is slowed down. Sign swaps the active input. The mean drive estimate ignores losses and motor inductance.',[['Signed duty',-100,100,57,'%'],['Supply',3,5,4.5,'V',.1]]],
 ['Inside the chassis','Illustrative assembly. The orange deck carries the driver, controller and battery pack. Leads and mounting hardware are omitted.',[['Separate layers',0,100,75,'%'],['View angle',-180,180,-46,'°']]],
 ['Decode a byte','Slow scan of one 8N1 frame. The data travels least significant bit first. Each vertical divider marks a bit period.',[]],
 ['Trace a phone command','A simplified step request. Each leg has the same delay. The 1200 ms timer starts when the board issues its ticket. Animation timing is illustrative.',[['One-way delay',0,900,120,'ms',10]]],
 ['Interrupt a step','Time is stretched. Zero means open before the start. Set 200 for no contact during the 180 ms pulse. Actual coasting depends on load and grip.',[['Contact at',0,200,110,'ms',10],['Assumed speed',1,30,15,'cm/s']]],
 ['Measure the spread','Each run begins at the same mark. Enter five non-negative distances in centimetres. The line marks the mean.',[]],
 ['Rehearse a mission','Enter exact commands, separated by commas. Turns are illustrative quarter turns. The real rover needs calibration. No network requests are sent.',[]]
];
function labHTML(w){
 let [title,help,fields]=labs[w];
 const extra=[
 '<div class="actions"><button data-pair="15,15">Straight</button><button data-pair="8,19">Arc</button><button data-pair="-12,12">Spin</button></div>',
 '', '',
 '<label>ASCII character<input id="letter" maxlength="1" value="A"></label><label>Baud<select id="baud"><option>115200</option><option>9600</option><option>57600</option></select></label>',
 '<label>Final response<select id="loss"><option>Delivered</option><option>Lost reply</option></select></label>',
 '',
 '<label>Five step lengths (cm)<input id="values" value="3, 4, 3, 5, 5"></label>',
 '<label>Sequence · up to 8 commands<input id="sequence" value="hello, forward, left, forward, status"></label>'
 ];
 return `<div class="lab panel sticky"><div class="scope"><div class="row"><div><small>Lab 0${w+1} / Simulation</small><h3>${title}</h3></div><div class="actions"><button id="play">Pause</button><button id="restart">↻ Replay</button></div></div><canvas id="scene" data-period="${w===0?2.8:w===2?tau:5}" role="img" aria-label="${title}"></canvas><label class="scrubber">Scrub<input type="range" min="0" max="999" value="0" id="scrub" aria-label="Animation position"></label><div id="stats" class="metrics"></div><p>${help}</p></div>
 <div class="inputs">${fields.map(([name,min,max,v,unit,step=1],i)=>`<label>${name}<output id="out${i}"></output><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" id="v${i}"></label>`).join('')}${w?extra[w]:''}</div>
 ${w===0?extra[0]:w===3?'<button id="lf">Show newline (LF)</button>':''}
 <div class="actions"><a href="#${w===3||w===4||w===7?'control':'build'}">${w===3||w===4||w===7?'Try the command sandbox':'See the build guide'} →</a></div></div>`
}
function pose(l,r,t){
 const v=(l+r)/2,o=(r-l)/14,a=o*t;
 return [o?v*Math.sin(a)/o:v*t,o?v*(1-Math.cos(a))/o:0,a]
}
function samples(str){
 if(!/^\s*\d+(?:\.\d+)?(?:\s*,\s*\d+(?:\.\d+)?){4}\s*$/.test(str))return null
 const arr=str.split(',').map(Number);
 return arr.every(x=>x<=1000)?arr:null
}
function startLab(w){
 const {c,line,dot,block,label,car,clear}=setupArt('scene',330);
 let a,b,lf=false,prev='';
 function stats(...s){const txt=s.join('   ·   ');if(prev!==txt){$('stats').textContent=txt;prev=txt}}
 function read(){
   labs[w][2].forEach((spec,i)=>$('out'+i).textContent=$('v'+i).value+' '+spec[4]);
   a=Number($('v0')?.value);b=Number($('v1')?.value)
 }
 read()
 const anim=animate(t=>{
   clear();
   let f=(t%5)/5;
   if(w===0){
     const path=Array.from({length:101},(_,i)=>pose(a,b,i/50));
     const xs=path.map(v=>v[0]),ys=path.map(v=>v[1]),x0=Math.min(...xs),y0=Math.min(...ys),dx=Math.max(...xs)-x0,dy=Math.max(...ys)-y0;
     const sc=Math.min(440/(dx+2),198/(dy+2),15);
     const X=x=>300+(x-x0-dx/2)*sc,Y=y=>164-(y-y0-dy/2)*sc;
     const time=Math.min(2,t%2.8),[x,y,h]=pose(a,b,time);
     path.forEach(([px,py],i)=>{if(i%2===0)dot(X(px),Y(py),2.5,i<=time*50?mint:'#739091')})
     dot(X(0),Y(0),6,peach);car(X(x),Y(y),h,1.06,time*a*6,time*b*6)
     label(10,24,'t = '+time.toFixed(2)+' s',mint);label(10,319,'Start',peach);label(585,319,'Heading '+(h*180/Math.PI).toFixed(0)+'°',ivory,18,'right')
     stats('Centre '+(a+b)/2+' cm/s','Yaw '+((b-a)/14).toFixed(2)+' rad/s')
   }else if(w===1){
     const duty=Math.abs(a)/100, x=86+480*f;
     for(let j=0;j<2;j++){
       const y=120+j*125,enabled=j?a<0:a>0;
       label(12,y-24,'IN'+(j+1));label(82,y-80,'3.3 V',mint,16)
       line(86,y,566,y,faint,1)
       for(let i=0;i<4;i++){
         const start=86+i*120,end=start+(enabled?duty*120:0);
         if(enabled){block(start,y-68,end-start,68,'#32685e',0);line(start,y-68,end,y-68,mint,4);
           if(duty<1){line(start,y,start,y-68,mint);line(end,y-68,end,y,mint)}}
         if(end<start+120)line(end,y,start+120,y,mint,3)
       }
     }
     line(x,28,x,268,peach,3);label(85,296,'0');label(566,296,'4 ms',ivory,18,'right');
     stats('On '+duty.toFixed(2)+' ms','Mean drive '+(b*a/100).toFixed(2)+' V')
   }else if(w===2){
     c.save();c.translate(290,179);rover(c,b*Math.PI/180+.25*Math.sin(t),a/100,t,1.65,.49);c.restore()
     label(8,27,'ESP32 + DRIVER',mint,16);label(590,306,'2 × GEARMOTOR',peach,16,'right')
     stats('3 × AA','NC contact','USB logic supply')
   }else if(w===3){
     let code=lf?10:$('letter').value.charCodeAt(0);
     if(!(code<128)){stats('Enter one ASCII character.');return}
     let bits=[0,...Array.from({length:8},(_,i)=>(code>>i)&1),1],y=v=>v?88:218;
     bits.forEach((v,i)=>{
       const x=20+i*56;
       if(i===Math.floor(f*10))block(x,39,56,242,'#245052');
       line(x,47,x,245,faint,1,true);line(x,y(v),x+56,y(v),mint,4);
       line(x,y(bits[i-1]??1),x,y(v),mint,3);
       label(x+28,161,String(v),ivory,26,'center');label(x+28,268,i===0?'Start':i===9?'Stop':'D'+(i-1),peach,16,'center')
     });
     line(20+560*f,30,20+560*f,294,peach,2);
     stats((lf?'LF':'ASCII')+' '+code,'Frame '+(1e7/Number($('baud').value)).toFixed(1)+' µs')
   }else if(w===4){
     let valid=a*2<1200,loss=$('loss').selectedIndex===1;
     label(20,32,'PHONE');label(580,32,'ESP32',mint,18,'right')
     for(let x of [52,548])line(x,45,x,306,faint,2,true)
     let steps=['POST /ticket','ticket issued','POST /say',loss?'reply lost':valid?'pulse ended':'expired · 409'];
     steps.forEach((s,i)=>{
       let x=i%2?548:52,y=71+i*64,to=600-x,g=Math.min(1,Math.max(0,f*4-i));
       if(i===3&&loss)to=310;
       line(x,y,to,y+27,faint,2);label(300,y-4,s,i===3&&(!valid||loss)?peach:ivory,18,'center')
       if(g>0){line(x,y,x+(to-x)*g,y+27*g,mint,3);dot(x+(to-x)*g,y+27*g,7,peach)}
     })
     stats('Age '+2*a+' ms',valid?'Board accepts':'Board rejects',loss?'Phone uncertain':'Reply received')
   }else if(w===5){
     let ms=f*260,end=Math.min(a,180),travel=Math.min(ms,end)*b/1000;
     car(80+travel*78,93,0,1.15,travel*30,travel*30)
     if(a<=180){line(128+a*b*.078,24,128+a*b*.078,152,peach,5);label(17,191,'Contact opens at '+a+' ms',peach)}
     else label(17,191,'No contact',mint)
     block(28,220,540,18,faint);if(end)block(28,220,540*end/260,18,mint)
     line(28+540*f,210,28+540*f,252,ivory,3)
     label(28,275,'0 ms');label(402,275,'180',ivory,18,'center');label(566,275,'260',ivory,18,'right')
     stats('Drive '+end+' ms','Ideal travel '+(b*end/1000).toFixed(2)+' cm',a===0?'Blocked':ms<end?'Driving':'Coast')
   }else if(w===6){
     let v=samples($('values').value);if(!v){stats('Use 5 numbers between 0 and 1000, separated by commas.');return}
     let m=v.reduce((sum,x)=>sum+x,0)/5,max=Math.max(...v),scale=415/Math.max(max,1);
     v.forEach((x,i)=>{
       const y=46+i*57;
       label(11,y+6,'0'+(i+1));line(65,y,487,y,faint,2);
       let p=65+scale*x*Math.min(1,Math.max(0,f*2-i*.16));
       line(65,y,p,y,mint,5);dot(p,y,9,mint);label(590,y+6,x+' cm',ivory,17,'right')
     })
     line(65+m*scale,18,65+m*scale,299,peach,3)
     label(65+m*scale,324,'Mean',peach,17,'center')
     stats('Mean '+m.toFixed(2),'Median '+v.slice().sort((x,y)=>x-y)[2],'Range '+(max-Math.min(...v)).toFixed(2)+' cm')
   }else{
     let list=$('sequence').value.toLowerCase().split(',').map(x=>x.trim())
     if(list.length>8||list.some(x=>!words.includes(x))){stats('Use 1–8 words from help, hello, status, forward, back, left, right, stop.');return}
     let k=t%(list.length+1),poses=[[0,0,0]];
     list.forEach(s=>poses.push(advance(poses.at(-1),s,1)));
     let p=routeView(poses),idx=Math.floor(k),word=list[idx],cur=advance(poses[idx],word,k-idx);
     poses.forEach(([x,y],i)=>{if(i)line(...p(...poses[i-1]),...p(x,y),faint,3,true)})
     car(...p(...cur),cur[2],.76)
     label(14,25,word||'End',mint,20);stats('Step '+Math.min(idx+1,list.length)+' / '+list.length,word?reply(word,false,false,list.slice(0,idx).filter(x=>words.indexOf(x)>=4).length):'Replay')
   }
 });
 document.querySelectorAll('.inputs input,.inputs select').forEach(el=>el.oninput=()=>{lf=false;read();anim.reset()});
 document.querySelectorAll('[data-pair]').forEach(el=>el.onclick=()=>{el.dataset.pair.split(',').forEach((v,i)=>$('v'+i).value=v);read();anim.reset()})
 if(w===3)$('lf').onclick=()=>{lf=true;$('letter').value='';anim.reset()}
}
const words=['hello','status','help','stop','forward','back','left','right'];
function reply(s,dry,open,n){
 if(!words.includes(s))return 'Unknown command. Try help.';
 if(s==='hello')return 'Hello! I’m Pocket Rover.';
 if(s==='help')return words.join(' · ');
 if(s==='status')return (dry?'Dry run':'Simulated drive')+' / contact '+(open?'open':'closed')+' / pulses '+n;
 if(s==='stop')return 'Coasting.';
 if(dry)return 'Dry run · outputs off';
 if(open)return 'Blocked · contact open';
 return 'Pulse ended · '+s
}
function advance([x,y,h],s,f){
 let l=s==='forward'?f:s==='back'?-f:0;
 return [x+l*Math.cos(h),y+l*Math.sin(h),h+(s==='left'?1:s==='right'?-1:0)*f*Math.PI/2]
}
function routeView(poses){
 const xs=poses.map(q=>q[0]),ys=poses.map(q=>q[1]);
 const x0=Math.min(...xs),y0=Math.min(...ys),dx=Math.max(...xs)-x0,dy=Math.max(...ys)-y0,scale=Math.min(87,456/(dx||1),194/(dy||1));
 return (x,y)=>[300+(x-x0-dx/2)*scale,165-(y-y0-dy/2)*scale]
}
