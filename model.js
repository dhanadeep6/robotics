// Orthographic, face-sorted model. World coordinates in illustrative millimetres.
// X along axle, Y toward rear, Z up. Rotate parts in 3D before projection.
function rover(c, angle, gap, roll, zoom=1, pitch=.51){
 const sin=Math.sin, cos=Math.cos, pi=Math.PI, faces=[];
 const sa=sin(angle),ca=cos(angle),sp=sin(pitch),cp=cos(pitch);
 function project([x,y,z]){
   let side=x*ca-y*sa, depth=x*sa+y*ca;
   return [side,depth*sp-(z-39-gap*23)*cp,depth*cp+(z-39-gap*23)*sp];
 }
 function face(v,col,order=0){
   const pts=v.map(project);
   faces.push({pts,col,z:order+pts.reduce((s,p)=>s+p[2],0)/pts.length});
 }
 const shade=(h,f)=>'#'+h.slice(1).match(/../g).map(x=>Math.max(0,Math.min(255,Math.round(parseInt(x,16)*f))).toString(16).padStart(2,'0')).join('');
 function box(x,y,z,w,d,h,col){
   let a=x-w/2,b=x+w/2,l=y-d/2,r=y+d/2,t=z+h;
   // Split broad faces so nearby details occlude correctly.
   function panel(p,u,v,nu,nv,color){
     let point=(i,j)=>p.map((s,k)=>s+i*u[k]/nu+j*v[k]/nv);
     for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)face([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],color)
   }
   let m=Math.ceil(w/14),n=Math.ceil(d/14);
   panel([a,l,t],[w,0,0],[0,d,0],m,n,col);
   panel([sa>0?b:a,l,z],[0,d,0],[0,0,h],n,1,shade(col,.72));
   panel([a,ca>0?r:l,z],[w,0,0],[0,0,h],m,1,shade(col,.88));
 }
 function cylinder(x,y,z,r,len,col,phase=0,tread=false){
   let near=sa>0?1:-1;
   for(let i=0;i<48;i++){
     let pt=(t,f)=>[x+len*f/2,y+r*cos(t),z+r*sin(t)],a=i*pi/24+phase,b=a+pi/24;
     let light=.79+.21*sin(a+.4);
     if(cos(a)*ca*cp+sin(a)*sp>-.12){
       const n=Math.ceil(len/10),color=shade(col,light*(tread&&i%2?.65:1));
       for(let j=0;j<n;j++){
         const x=2*j/n-1,y=2*(j+1)/n-1;
         face([pt(a,x),pt(b,x),pt(b,y),pt(a,y)],color)
       }
     }
     face([[x+len*near/2,y,z],pt(a,near),pt(b,near)],shade(col,.83))
   }
 }
 const dark='#1b3040',orange='#ff8141',metal='#d7e3df',green='#067965';
 // Lower deck, motor cans and skid
 box(0,0,42,106,150,6,orange);
 box(0,60,7,19,20,35,dark);box(0,62,0,18,18,8,metal);
 for(let s of [-1,1]){
   box(s*34,-8,22,27,60,19,'#f2ae28');
   box(s*34,24,23,20,21,16,metal);
   cylinder(s*57,-18,32,4,24+gap*42,metal);
   let x=s*(70+gap*21);
   cylinder(x,-18,32,32,24,'#374658',roll,true);
   // Fan the curved sidewall into small annular faces for correct hub depth.
   if(sa*s>0){
     const disc=(dx,r,col,inner=0)=>{
       for(let i=0;i<48;i++){
         let p=(a,R)=>[x+s*dx,-18+R*cos(a),32+R*sin(a)],a=i*pi/24+roll,b=a+pi/24;
         face([p(a,inner),p(a,r),p(b,r),p(b,inner)],col,3+dx)
       }
     }
     disc(12.5,30,dark,21);disc(13,21,'#ffe3b1',17);disc(14,17,orange,6);disc(15,6,metal);disc(16,3,dark);
     for(let j=0;j<6;j++){
       let a=roll+j*pi/3;
       face([[-.15,9],[.15,9],[.21,15],[-.21,15]].map(([q,r])=>[x+s*14.2,-18+cos(a+q)*r,32+sin(a+q)*r]),'#ac4827',19)
     }
   }
   for(let y of [-62,62])box(s*44,y,48,6,6,3,metal)
 }
 let h=48+gap*50;
 // AA holder
 box(0,36,h,66,53,3,dark);
 for(let i=0;i<3;i++){
   let y=20+i*16;
   cylinder(i%2?-6:6,y,h+10,7,40,dark);
   cylinder(i%2?20:-20,y,h+10,7.3,12,'#e5a146')
 }
 for(let s of [-1,1])box(s*30,36,h+3,5,53,16,dark);
 // logic and driver
 let z=h+gap*26;
 box(-17,-32,z,32,55,3,dark);
 box(-17,-29,z+3,19,24,4,metal);
 box(-17,-51,z+3,17,10,2,'#162437');
 for(let i=0;i<4;i++)box(-23+i*4,-51,z+5,1.6,8,1,'#efc15b');
 box(-17,-5,z+3,10,9,4,metal);
 box(22,-29,z,24,29,3,green);
 box(22,-29,z+3,11,14,3,dark);
 for(let s of [-1,1]){
   for(let i=0;i<13;i++)box(-17+s*14,-55+i*3.7,z+3,1.8,1.8,3,'#ffcf6c');
   for(let i=0;i<7;i++)box(22+s*10,-40+i*3.7,z+3,2,2,2,metal);
 }
 box(0,-72,z,34,10,9,dark);box(0,-79,z+3,49,4,4,metal);
 box(42,36,h,13,20,8,dark);box(42,36,h+8,10,10,4,'#ed5121');
 c.save();c.scale(zoom,zoom);
 faces.sort((a,b)=>a.z-b.z);
 for(let {pts,col} of faces){
   c.fillStyle=c.strokeStyle=col;c.lineWidth=.62/zoom;
   c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
   for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
   c.closePath();c.fill();c.stroke()
 }
 c.restore()
}
