// Teaching models. Screen coordinates are kept separate from physical units.
const models={
 lift:['Forces in flight','Instantaneous forces. The aircraft stays centred for comparison.', ['Mass',200,900,10,'g'],['Total thrust',0,12,.01,'N'],['Tilt',-45,45,1,'°']],
 height:['Altitude response','8 s replay. Start at 1 m with zero speed. Acceleration is clipped at ±8 m/s².', ['Target',2,7,.5,'m'],['Kp',0,5,.1,'s⁻²'],['Kd',0,7,.1,'s⁻¹']],
 survey:['Camera footprint','Two strips on a flat surface. The second strip is outlined. Width is 640 pixels.', ['Height',1,12,.5,'m'],['Field of view',20,110,1,'°'],['Spacing',1,14,.5,'m']],
 link:['Freshness monitor','The packet motion illustrates separate update events. The age slider controls the snapshot, not playback time.', ['Last update age',0,10,.1,'s'],['Timeout',1,8,.5,'s'],['Reported value',0,20,1,'']],
 wave:['Gesture studio','Shoulder is relative to downward. The elbow oscillates about the selected angle. Coordinates refer to the shoulder.', ['Shoulder',0,140,1,'°'],['Elbow centre',0,150,1,'°'],['Period',1,6,.5,'s']],
 balance:['Static support','A frontal projection. The dot marks a three-mass approximation. Positive offset means screen right.', ['Torso shift',-55,55,1,'mm'],['Tool offset',-80,80,1,'mm'],['Contact',0,1,1,'',['Both feet','Right only']]],
 stride:['Biped treadmill','Two equal 55 mm links. Red means the prescribed ankle is beyond the reach of the leg.', ['Excursion',5,60,1,'mm'],['Peak lift',0,35,1,'mm'],['Cycle',1,5,.25,'s']],
 ik:['Solve a target','Planar arm with 12 cm and 9 cm links. The marker is the requested tip. The animation draws the solution from the base.', ['Target x',-22,22,.5,'cm'],['Target y',-16,16,.5,'cm'],['Elbow sign',-1,1,2,'',['Negative','Positive']]],
 fk:['Joint interpolation','The arm eases from zero to your angles. The force estimate ignores link mass. The final pose holds briefly.', ['Shoulder',-120,140,1,'°'],['Elbow',-180,180,1,'°'],['Tip load',0,250,5,'g']],
 gait:['Footfall clock','Bars indicate stance. The dot follows cycle phase. Diagram shows scheduled contacts, not stability.', ['Duty',25,95,5,'%'],['Cycle',1,5,.25,'s'],['Gait',0,1,1,'',['Crawl','Trot']]],
 leg:['Two-link stance','Alternating diagonal pairs in side view. Schematic treadmill. Red marks a missed target.', ['Excursion',5,60,1,'mm'],['Peak lift',0,35,1,'mm'],['Cycle',1,5,.25,'s']],
 buoy:['Force tank','Fully submerged body. Vertical drift illustrates force direction. This is not a prediction of speed.', ['Mass',350,700,1,'g'],['Volume',350,700,5,'mL'],['Density',980,1050,1,'kg/m³']],
 depth:['Pressure gauge','Depth increases downward. Surface reference has been subtracted. Bias affects only the gauge reading.', ['Depth',0,10,.1,'m'],['Density',980,1050,1,'kg/m³'],['Bias',-4,4,.1,'kPa']],
 trim:['Pitch balance','Static moment of a 0.5 kg neutral model. Positive tilt is clockwise, positive separation puts buoyancy above mass.', ['Tilt',-55,55,1,'°'],['Separation',-40,40,1,'mm'],['Horizontal offset',-30,30,1,'mm']],
 foil:['Relative airflow','Illustrative wing section at ρ = 1.225 kg/m³. Velocity streaks indicate flow direction only. The coefficient is an input.', ['Airspeed',0,20,.5,'m/s'],['Area',5,40,1,'dm²'],['CL × 100',0,150,1,'']],
 glide:['Glide profile','Steady glide with 8 m/s horizontal airspeed. Dashed line is still air. Vertical scale is exaggerated.', ['Height',2,25,1,'m'],['Lift / drag',2,16,.5,''],['Wind',-6,6,.5,'m/s']],
 cg:['Static balance','Nose is on the left. A fixed 30 g mass is at 50 mm. The cross marks the combined centre.', ['Support',0,100,.5,'mm'],['Component x',0,100,1,'mm'],['Component mass',0,30,1,'g']],
 grid:['Search a warehouse','Four-neighbour BFS. Gold cells are shelves. Muted cells are excluded by the square footprint. Width 0 seals the wall.', ['Gap row',0,6,1,''],['Width',0,3,1,'cells'],['Radius',0,1,1,'cell']],
 queue:['Delivery clock','The travel phase is followed by a stationary handling phase. Return travel is excluded.', ['Distance',1,20,1,'m'],['Speed',10,100,5,'cm/s'],['Dwell',0,20,1,'s']],
 loc:['Odometry drift','Reference and estimated travel. Landmark fixes are perfect in this teaching model. Zero disables correction.', ['Route',2,20,1,'m'],['Scale bias',-25,25,1,'%'],['Fix every',0,10,1,'m']]
};
const DEG=Math.PI/180;
function heightReplay(target,k,d){
 let h=1,v=0,rows=[[1,0]];
 for(let i=0;i<800;i++){
  let a=Math.max(-8,Math.min(8,k*(target-h)-d*v));
  v+=a*.01;h+=v*.01;rows.push([h,v])
 }
 return rows
}
function solveTip(x,y,sign){
 let k=(x*x+y*y-225)/216;
 if(Math.abs(k)>1+1e-10)return null;
 let q=sign*Math.acos(Math.max(-1,Math.min(1,k)));
 return [Math.atan2(y,x)-Math.atan2(9*Math.sin(q),12+9*Math.cos(q)),q]
}
function searchGrid(row,width,r){
 const wall=new Set(),blocked=new Set(),start=34,end=42;
 for(let y=0;y<7;y++){
   let first=row-Math.floor((width-1)/2);
   if(y<first||y>=first+width)wall.add(y*11+5)
 }
 for(let i=0;i<77;i++){
  const x=i%11,y=Math.floor(i/11)
  if(x<r||x>10-r||y<r||y>6-r||[...wall].some(s=>Math.max(Math.abs(s%11-x),Math.abs(Math.floor(s/11)-y))<=r))blocked.add(i)
 }
 let queue=[start],seen=new Map([[start,null]]),order=[],path=[];
 for(let j=0;j<queue.length;j++){
   const i=queue[j];order.push(i);
   if(i===end){for(let p=end;p!==null;p=seen.get(p))path.unshift(p);break}
   for(let n of [i+1,i-11,i+11,i-1]){
     if(n<0||n>=77||Math.abs(i%11-n%11)>1||seen.has(n)||blocked.has(n))continue;
     seen.set(n,i);queue.push(n)
   }
 }
 return {wall,blocked,path,order}
}

function drawMachine(art,kind,args,f,key,showcase=false){
 const {c,label,car,line,dot,block,clear}=art;
 const [a,b,d]=args, g=9.81,sin=Math.sin,cos=Math.cos,round=(v,n=2)=>v.toFixed(n);
 const blue='#7fc7ff',dark='#081f26',brass='#ffc259',shell='#e1f0eb',red='#ff8676',steel='#577b88';
 const put=(x,y,s,col=ivory,size=17,align='center')=>label(x,y,s,col,size,align);
 function poly(pts,color,stroke){
  c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  c.fillStyle=color;c.fill();if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke()}
 }
 function ring(x,y,r,color,w=2){
  c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function rod(x,y,X,Y,color,w=12){
  c.save();c.lineCap='round';line(x,y,X,Y,dark,w+5);line(x,y,X,Y,color,w);
  line(x,y-1,X,Y-1,'#ffffff35',w*.23);c.restore()
 }
 function joint(x,y,r=9,col=peach){
   dot(x,y,r+3,dark);dot(x,y,r,col);dot(x,y,r*.43,steel);dot(x-1,y-1,r*.18,shell)
 }
 function arrow(x,y,X,Y,col){
   let h=Math.atan2(Y-y,X-x);
   if(Math.hypot(X-x,Y-y)<2)return;
   line(x,y,X,Y,col,3);poly([[X,Y],[X-11*cos(h-.43),Y-11*sin(h-.43)],[X-11*cos(h+.43),Y-11*sin(h+.43)]],col)
 }
 function at(x,y,s,theta,paint){c.save();c.translate(x,y);c.rotate(theta);c.scale(s,s);paint();c.restore()}
 function drone(x,y,rotation,scale=1){
   at(x,y,scale,rotation,()=>{
    for(let rear of [1,0])for(let side of [-1,1]){
      const u=side*(rear?64:110),v=rear?-37:-10;
      rod(0,0,u,v,rear?steel:blue,9);block(u-10,v-16,20,25,dark);block(u-9,v-13,18,11,rear?steel:peach,2);
      dot(u,v-17,5,shell)
      let angle=tau*f*8*(side?side:1)+rear*2;
      c.save();c.translate(u,v-18);c.scale(1,.22);
      dot(0,0,42,'#d8ffff18');ring(0,0,42,'#aaf6ed58',2)
      for(let i=0;i<2;i++){c.rotate(i*Math.PI+(!i?angle:0));poly([[-3,-3],[17,-6],[40,-4],[42,1],[22,5],[3,3]],rear?steel:mint)}
      c.restore()
    }
    for(let s of [-1,1]){rod(s*24,7,s*36,38,steel,5);rod(s*36-14,38,s*36+14,38,shell,5)}
    poly([[-54,-11],[-33,-30],[29,-30],[54,-11],[32,18],[-32,18]],shell,dark);
    poly([[-54,-11],[54,-11],[32,18],[-32,18]],peach);
    block(-19,-7,38,19,dark);dot(-10,2,3,mint);dot(10,2,3,mint)
    block(-14,14,28,19,steel);dot(0,24,10,dark);dot(0,24,6,blue);dot(2,22,2,ivory)
   })
 }
 function head(x,y,s=1){
   at(x,y,s,0,()=>{
     block(-32,-14,64,23,steel);block(-26,-25,52,48,shell,15);
     block(-23,-16,46,24,dark,10);for(let j of [-10,10])block(j-3,-9,6,9,mint,3)
     block(-8,12,16,3,steel,1)
   })
 }
 function torso(x,y,s=1){
   at(x,y,s,0,()=>{
    rod(0,-2,0,49,steel,29)
    poly([[-41,-11],[41,-11],[25,34],[-25,34]],shell,dark)
    poly([[-22,-6],[22,-6],[12,19],[-12,19]],peach)
    block(-10,0,20,7,dark,3);dot(-4,3,2,mint);
    block(-28,43,56,20,steel,6);head(0,-40)
   })
 }
 function person(x,y,shift,shoulder,elbow,single,tool){
   const X=x+shift,should=shoulder*DEG,fore=(shoulder+elbow)*DEG;
   for(let j of [-1,1]){
     let px=x+j*68,py=y+184-(j<0&&single?20:0),k=(X+20*j+px)/2;
     rod(X+j*20,y+53,k,y+118,shell,23);rod(k,y+118,px,py-9,steel,19);
     joint(k,y+118,11);block(px-34,py-12,68,16,shell,6)
   }
   torso(X,y)
   let eX=X+40+50*sin(should),eY=y+50*cos(should),wX=eX+40*sin(fore),wY=eY+40*cos(fore)
   if(tool!=null){wX=X+tool*1.7;wY=y+73;eX=(wX+X+40)/2+20;eY=y+45}
   rod(X+40,y,eX,eY,shell,16);rod(eX,eY,wX,wY,steel,14);joint(eX,eY);joint(X+40,y);joint(wX,wY,8,mint)
   if(tool!=null)block(wX-10,wY-9,20,18,brass,4)
   rod(X-40,y,X-56,y+48,shell,16);rod(X-56,y+48,X-50,y+85,steel,14);joint(X-56,y+48);joint(X-40,y);joint(X-50,y+85,8,mint)
 }
 function sub(x,y,angle,s=1){
  at(x,y,s,angle,()=>{
    for(let i=-1;i<=1;i+=2){
      rod(i*68,-34,i*68,34,peach,8);
      block(i*68-19,-23,38,46,dark,10);ring(i*68,0,17,steel,4)
      for(let j=0;j<3;j++){
        let p=tau*(j/3+f*4);line(i*68,0,i*68+13*cos(p),13*sin(p),mint,4)
      }
    }
    rod(-90,-35,90,-35,brass,10);rod(-90,35,90,35,steel,9)
    block(-45,-29,90,58,peach,13);block(-39,-21,78,41,dark,14);
    dot(0,0,18,steel);dot(0,0,14,blue);dot(0,0,10,dark);dot(-4,-4,3,shell)
    for(let i of [-28,28])dot(i,0,6,ivory);
   })
 }
 function plane(x,y,scale=1){
  at(x,y,scale,0,()=>{
   poly([[-80,4],[-91,-25],[-78,-24],[-55,-4],[50,-6],[76,1],[49,10],[-46,7]],shell,dark)
   poly([[-32,0],[3,-45],[21,-45],[9,0]],steel)
   poly([[-30,1],[18,2],[-3,42],[-22,42]],peach,dark)
   poly([[13,-6],[22,-17],[37,-17],[48,-6]],blue)
   line(-69,0,-30,0,peach,5)
  })
 }
 function tank(){
   for(let y=38;y<351;y+=43)line(7,y,594,y,'#325961',1,true);
   line(7,38,594,38,blue,2);
   for(let j=0;j<13;j++){
     let py=329-((j*77+f*290)%290);
     ring(25+(j*69)%545+sin(f*tau+j)*7,py,2+j%4,'#55899b',1)
   }
 }
 clear();
 if(kind==='lift'){
  let r=d*DEG,z=b*cos(r),w=a*g/1000;
  let Y=174+sin(f*tau)*4;
  drone(300,Y,r,showcase?1.35:1)
  arrow(300,Y,300+sin(r)*b*11,Y-cos(r)*b*11,mint);arrow(300,Y,300,Y+w*12,brass)
  put(16,26,'T ↑ '+round(b)+' N',mint,18,'left');put(580,325,'mg ↓ '+round(w,3)+' N',brass,17,'right')
  return ['a↑ '+round((z-w)*1000/a,3)+' m/s²','a→ '+round(b*sin(r)*1000/a)+' m/s²','Vertical '+round(z,3)+' N']
 }
 if(kind==='height'){
   const rows=heightReplay(a,b,d),idx=Math.floor(f*800),[h,v]=rows[idx],Y=h=>300-h*18;
   line(42,303,568,303);line(42,303,42,30);line(42,Y(a),565,Y(a),brass,2,true)
   for(let i=1;i<=800;i++)line(42+(i-1)*.64,Y(rows[i-1][0]),42+i*.64,Y(rows[i][0]),i<=idx?mint:steel,2)
   dot(42+idx*.64,Y(h),5,peach);drone(42+idx*.64,Y(h)-30,0,.28)
   put(43,22,'Height · m',mint,16,'left');put(550,326,'8 s',ivory,16,'right')
   return ['t '+round(f*8)+' s',round(h)+' m',round(v)+' m/s','Peak '+round(Math.max(...rows.map(r=>r[0])))+' m']
 }
 if(kind==='survey'){
   let width=2*a*Math.tan(b*DEG/2),scale=Math.min(490/(d+width),180/a),x=300-d*scale/2,y=271-a*scale;
   for(let j of [1,0]){
    let X=x+j*d*scale;
    poly([[X,y],[X-width*scale/2,271],[X+width*scale/2,271]],j?'#ffb36630':'#94efcd36',j?peach:mint)
   }
   line(22,273,578,273,ivory,2);drone(x,y-15,0,.42)
   let dx=(width-d)*scale/2;
   line(300-dx,292,300+dx,292,dx<0?red:mint,6)
   put(300,324,dx<0?'Unseen gap':'Shared footprint',dx<0?red:mint)
   let sweep=x+width*scale*(f-.5);line(x,y,sweep,271,mint)
   return [round(width)+' m width',round(width*1000/640,1)+' mm/px',dx<0?round(d-width)+' m gap':round((1-d/width)*100,1)+'% overlap']
 }
 if(kind==='link'){
   let stale=a>=b,col=stale?red:mint;
   if(key==='sub'){tank();sub(116,157,0,.77)}else if(key==='warehouse')car(108,161,0,1.25);else drone(117,150,0,.61)
   line(212,156,380,156,faint,3,true)
   if(!stale)dot(212+f*168,156,7,col);else put(298,145,'×',red,38);
   block(389,85,187,140,dark,15);put(483,120,stale?'STALE':'FRESH',col,21);put(483,165,d+(key==='warehouse'?' jobs':' m'),ivory,28);put(483,198,round(a,1)+' s old',col)
   line(50,272,550,272,steel,9);line(50,272,50+a*50,272,col,9);line(50+b*50,256,50+b*50,289,brass,3)
   put(300,317,'Timeout '+round(b,1)+' s',brass)
   return [stale?'Withhold old value':'Current by age only','Margin '+round(b-a,1)+' s']
 }
 if(kind==='wave'){
   const amp=Math.min(20,b,150-b),el=b+amp*sin(tau*f),s=a*DEG,e=(a+el)*DEG;
   person(269,126,0,a,el,false,null);
   put(15,32,'SHOULDER',mint,16,'left');put(15,60,a+'°',ivory,24,'left')
   put(582,32,'ELBOW',mint,16,'right');put(582,60,round(el,1)+'°',ivory,24,'right');
   return ['x '+round(5*sin(s)+4*sin(e))+' cm','up '+round(-5*cos(s)-4*cos(e))+' cm','Peak '+round(tau*amp/d,1)+'°/s']
 }
 if(kind==='balance'){
   let x=.7*a+.1*b,start=d?20:-60,m=Math.min(x-start,60-x),col=m<0?red:mint;
   person(300,102,a*1.7,0,0,d,b)
   line(300+start*1.7,296,402,296,mint,6);
   let X=300+x*1.7;
   line(X,119,X,302,col,2,true);dot(X,119,7,col);dot(X,296,8,col);ring(X,119,12+3*sin(f*tau),col)
   put(300,328,'Support  '+start+' … 60 mm',mint)
   put(14,25,m<0?'OUTSIDE':'IN SPAN',col,18,'left')
   return ['xCOM '+round(x,1)+' mm','Margin '+round(m,1)+' mm',m<0?'Outside support':'Static check only']
 }
 if(kind==='leg'||kind==='stride'){
  const dog=kind==='leg';let bad=0,stance=0;
  const ground=303,h=dog?1.57:1.17,Y=ground-100*h
  for(let i=0;i<18;i++){let x=(i*40-4*a*f*h+9000)%720-60;line(x,310,x+17,310,steel,2)}
  line(0,ground+4,600,ground+4,mint,2)
  for(let j=0;j<(dog?4:2);j++){
   let front=j%2,side=j>=2;
   let phase=(f+(front!==Number(side)?.5:0))%1;
   let swing=phase>=.5,u=phase*2%1;
   let x=(swing?2*u-1:1-2*u)*a,y=100-(swing?b*sin(Math.PI*u):0);
   if(!swing)stance++;
   const len=Math.hypot(x,y),r=Math.sqrt(Math.max(0,55**2-len**2/4)),s=dog&&front?-1:1;
   const X=300+(dog?(front?88:-88)+(side?8:-8):(front?8:-8)),endX=X+h*x,endY=Y+h*y;
   const kneeX=X+h*(x/2+s*y*r/len),kneeY=Y+h*(y/2-s*x*r/len);
   let col=dog&&!side||!dog&&!front?steel:ivory;
   if(len>110){bad++;line(X,Y,endX,endY,red,3,true);ring(endX,endY,8,red);continue}
   rod(X,Y,kneeX,kneeY,col,14);rod(kneeX,kneeY,endX,endY,col,10);joint(kneeX,kneeY,8);
   block(endX-10,endY-6,26,9,swing?peach:mint,4);
  }
  if(dog){
   block(181,Y-52,239,57,shell,20);block(192,Y-37,205,29,peach,12);block(233,Y-32,91,18,dark,6);
   for(let i=0;i<5;i++)line(243+i*16,Y-29,248+i*16,Y-19,steel,3);
   head(439,Y-41,1.12);
   for(let i of [210,390])joint(i,Y,13);
  }else{
   torso(300,Y-53,1);
   for(let i of [-1,1]){rod(300+40*i,Y-53,300+54*i,Y-9,shell,17);joint(300+54*i,Y-9);rod(300+54*i,Y-9,300+i*(52+25*cos(f*tau)),Y+23,steel,13)}
  }
  put(12,27,bad?'OUT OF REACH':'KINEMATIC',bad?red:mint,17,'left')
  return [bad?bad+' targets missed':stance+' scheduled stance','Phase '+round(f),'Nominal '+round(4*a/d,1)+' mm/s']
 }
 if(kind==='ik'||kind==='fk'){
   const inverse=kind==='ik',pose=inverse?solveTip(a,b,d):[a*DEG,b*DEG];
   const S=7.1,ox=300,oy=171;
   ring(ox,oy,21*S,faint,1);ring(ox,oy,3*S,faint,2);line(95,oy,505,oy,faint,1,true);line(ox,7,ox,332,faint,1,true)
   if(inverse){let tx=ox+a*S,ty=oy-b*S;ring(tx,ty,13+4*sin(tau*f),pose?mint:red,2);dot(tx,ty,5,pose?mint:red)}
   if(!pose){put(300,314,'Target outside reach',red);return ['Unreachable','Radius '+round(Math.hypot(a,b))+' cm']}
   const u=Math.min(1,f*1.35),ease=inverse?1:u*u*(3-2*u),q1=pose[0]*ease,q2=pose[1]*ease;
   const ex=12*cos(q1),ey=12*sin(q1),x=ex+9*cos(q1+q2),y=ey+9*sin(q1+q2);
   const X=ox+ex*S,Y=oy-ey*S,tipX=ox+x*S,tipY=oy-y*S;
   rod(ox,oy,X,Y,peach,24);rod(X,Y,tipX,tipY,shell,16);joint(ox,oy,16,steel);joint(X,Y,11,peach);joint(tipX,tipY,7,mint)
   if(inverse){
     const p=(f*2)%1;
     if(f<.5)dot(ox+p*(X-ox),oy+p*(Y-oy),4,mint);
     else dot(X+p*(tipX-X),Y+p*(tipY-Y),4,mint)
   }else if(d)arrow(tipX,tipY,tipX,tipY+Math.min(d*.22,333-tipY),brass)
   put(12,31,'q₁ '+round(q1/DEG,1)+'°',mint,17,'left');put(587,31,'q₂ '+round(q2/DEG,1)+'°',mint,17,'right')
   return ['Tip '+round(x)+', '+round(y)+' cm','det '+round(108*sin(q2),1)+' cm²',inverse?'Reachable':round(Math.abs(x*d*g/100000),3)+' N·m']
 }
 if(kind==='gait'){
   const offsets=d?[0,.5,.5,0]:[0,.5,.75,.25];let count=0;
   block(66,65,102,210,shell,34);block(77,86,80,160,peach,18);head(117,57)
   for(let i=0;i<4;i++){
     let name=['FL','FR','HL','HR'][i],p=(f+offsets[i])%1,on=p<a/100;
     let x=i%2?199:35,y=(i<2?110:235)+38*(on?p/(a/100)-.5:.5-(p-a/100)/(1-a/100)),col=on?mint:peach;
     if(on)count++;
     rod(117,i<2?102:229,x,y,steel,12);block(x-21,y-21,42,42,on?mint:dark,10);put(x,y+6,name,on?dark:peach,18)
     let Y=69+i*58;put(265,Y+17,name)
     block(300,Y,277,21,dark,5);
     for(let m=0;m<100;m++)if(((m/100+offsets[i])%1)<a/100-1e-9)block(300+2.77*m,Y,2.95,21,mint,0)
   }
   line(300+f*277,50,300+f*277,280,peach,3);
   put(439,312,'Stance over one cycle',mint,16)
   return ['Contacts '+count+'/4','Mean '+round(a/25,2),'Swing '+round((1-a/100)*b)+' s']
 }
 if(kind==='buoy'){
   tank();let up=b*d/1e6*g,down=a/1000*g,net=up-down,y=172-Math.tanh(net*4)*(f-.5)*80;
   sub(300,y,0,.94);arrow(212,y,212,y-up*14,mint);arrow(389,y,389,y+down*14,brass)
   put(150,83,round(up,3)+' N',mint);put(459,277,round(down,3)+' N',brass)
   return ['Net '+round(net,3)+' N',Math.abs(net)<1e-7?'Neutral':net>0?'Upward':'Downward','Neutral '+round(b*d/1000,1)+' g']
 }
 if(kind==='depth'){
   tank();let y=38+24*a;sub(300,y,0,.72);let p=a*b*g/1000+d;
   for(let j=0;j<=10;j+=2){line(50,38+j*24,92,38+j*24,blue);put(111,44+j*24,j+' m',blue,15,'left')}
   line(190,38,190,y,peach,3);line(190,y,302,y,peach,1,true)
   put(495,175,round(p)+' kPa',mint,21)
   return ['Estimate '+round(1000*p/(b*g))+' m','Error '+round(1e5*d/(b*g),1)+' cm']
 }
 if(kind==='trim'){
   tank();let th=a*DEG,dx=d*cos(th)+b*sin(th),dy=d*sin(th)-b*cos(th);
   sub(300,186,th,1.2);let X=300+dx*1.4,Y=186+dy*1.4;
   arrow(X,Y,X,Y-80,mint);arrow(300,186,300,275,brass);dot(X,Y,6,mint);dot(300,186,5,brass);
   put(X,Y-86,'B',mint);put(300,295,'G',brass)
   let moment=-.5*g*dx/1000;
   return ['Clockwise '+round(moment,3)+' N·m',Math.abs(moment)<1e-8?'No couple':moment>0?'Clockwise':'Counterclockwise']
 }
 if(kind==='foil'){
   for(let i=0;i<13;i++){
     const y=35+i*22
     for(let j=0;j<4;j++){
       const x=(160*j+37*i+160*f*Math.round(a))%640-32;
       if(y<120||y>210||x<88||x>499)line(x,y,x+30,y,mint,2)
     }
   }
   c.beginPath();c.moveTo(114,184);c.bezierCurveTo(114,92,315,143,504,194);c.bezierCurveTo(280,167,119,232,114,184);c.fillStyle=shell;c.fill()
   line(119,181,500,194,dark,1,true);arrow(249,168,249,168-Math.min(135,.5*1.225*a*a*b*d/1e4*8),peach)
   put(315,72,'Lift',peach);put(289,316,'Relative flow →',mint);
   let q=.5*1.225*a*a;
   return ['q '+round(q)+' Pa','Lift '+round(q*b*d/1e4)+' N','CL '+round(d/100)]
 }
 if(kind==='glide'){
   let t=a*b/8,range=t*(8+d),sx=447/Math.max(range,a*b),x=64+sx*range*f,y=64+212*f;
   line(27,276,578,276,ivory,2);line(64,64,64+a*b*sx,276,faint,3,true);line(64,64,64+range*sx,276,mint,2);
   plane(x,y,.62);put(65,34,a+' m',peach);put(320,317,'Horizontal distance · m',mint);
   return ['Range '+round(range)+' m','Time '+round(t)+' s','Still-air angle '+round(Math.atan(1/b)/DEG,1)+'°']
 }
 if(kind==='cg'){
   let centre=(1500+b*d)/(30+d),px=100+a*4;
   poly([[px,214],[px-25,257],[px+25,257]],mint)
   block(100,202,400,12,shell);plane(300,135,-1.25);
   block(88+b*4,178,24,23,peach)
   let X=100+centre*4;
   line(X,165,X,225,brass,3);line(X-11,194,X+11,194,brass,3);ring(X,194,14+3*sin(tau*f),brass);
   put(99,292,'Nose 0');put(500,292,'100 mm')
   return ['CG '+round(centre,1)+' mm','CG − support '+round(centre-a,1)+' mm']
 }
 if(kind==='grid'){
   let {order,path,wall,blocked}=searchGrid(a,b,d),xy=i=>[95+41*(i%11),47+41*Math.floor(i/11)],lim=Math.floor(Math.min(1,f*2)*order.length);
   for(let i=0;i<77;i++){
     const [x,y]=xy(i),open=order.indexOf(i);
     block(x-19,y-19,38,38,wall.has(i)?brass:blocked.has(i)?'#48535a':open>=0&&open<lim?'#286056':dark,4)
   }
   for(let i of [34,42])dot(...xy(i),8,i===34?peach:mint)
   if(path.length&&f>=.5){
     for(let j=1;j<path.length;j++)line(...xy(path[j-1]),...xy(path[j]),mint,3);
     let u=Math.min(path.length-1,(f-.5)*2.3*(path.length-1)),i=Math.floor(u),[x,y]=xy(path[i]),[X,Y]=xy(path[i+1]??path[i]);
     car(x+(X-x)*(u-i),y+(Y-y)*(u-i),Math.atan2(y-Y,X-x),.35)
   }
   put(300,333,f<.5?'Exploring':path.length?'Following route':'No path',mint);
   return [path.length?(path.length-1)+' moves':'Unreachable','Visited '+lim,'Width '+(2*d+1)+' cells']
 }
 if(kind==='queue'){
   let travel=a*100/b,T=travel+d,dist=Math.min(a,f*T*b/100);
   for(let i=0;i<5;i++){block(40+109*i,42,88,55,steel);block(40+109*i,227,88,55,steel)}
   line(55,162,544,162,mint,2,true);car(61+478*dist/a,162,0,1,dist*23,dist*23);
   put(300,315,f*T<travel?'Travel':'Dwell',peach)
   return ['Cycle '+round(T,1)+' s','Moving '+round(travel,1)+' s','Dwell '+round(100*d/T,1)+'%']
 }
 if(kind==='loc'){
   let truth=a*f,since=d?truth%d:truth,error=since*b/100,sc=390/a;
   for(let i of [0,1]){
    const Y=95+145*i;
    put(40,Y-50,i?'Estimated':'True',i?peach:mint,18,'left');
    line(60,Y,545,Y,faint,3);
    if(d)for(let j=d;j<=a;j+=d)line(60+j*sc,Y-21,60+j*sc,Y+21,brass,2)
    car(60+(truth+i*error)*sc,Y,0,.83,truth*35,truth*35)
   }
   return ['True '+round(truth)+' m','Estimated '+round(truth+error)+' m','Error '+round(error)+' m']
 }
}
