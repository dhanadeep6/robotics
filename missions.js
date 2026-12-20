// Challenge checks read model inputs, not rounded text on the canvas.
const targets={
 lift:['Trim the vertical axis','Keep the 500 g aircraft tilted at +30°. Adjust total thrust until the vertical acceleration is within 0.02 m/s² of zero. Horizontal acceleration is allowed.',[500,4.4,30],(m,t,r)=>m===500&&r===30&&Math.abs(t*Math.cos(r*DEG)/.5-9.81)<.02,'Hold mass and angle constant. Divide weight by the cosine of the tilt.'],
 height:['Settle without a large overshoot','Use a target of 4 m. By 4 seconds keep every later height within 0.10 m of target. Peak height must stay below 4.15 m.',[4,2,.5],(a,b,c)=>{let rows=heightReplay(a,b,c);return a===4&&rows.every(([h],i)=>h<4.15&&(i<400||Math.abs(h-a)<=.1))},'Start near Kp 2 and use damping close to 2√Kp. Check the full trace, not just the last point.'],
 survey:['Find the widest useful strip','Keep FOV at 60°. Get at least 25% overlap, spacing of at least 4 m and no more than 10 mm per pixel.',[8,60,6],(h,r,s)=>{let w=2*h*Math.tan(r*DEG/2);return r===60&&s>=4&&w<=6.4&&s<=.75*w},'The width must be at least 4 / 0.75 and no larger than 6.4 m.'],
 link:['Test the boundary','Set the timeout to 3 s. Find the smallest age at which the display withholds an update.',[2,3,5],(a,b)=>a===3&&b===3,'Equality with the timeout counts as stale.'],
 wave:['Wave within a rate limit','Use 90° shoulder and 60° neutral elbow. Choose the shortest available period with peak speed at or below 35°/s.',[90,60,2],(a,b,d)=>a===90&&b===60&&d===4,'Compute 2π × 20 / 35 seconds, then round upward to the next half-second.'],
 balance:['Centre a loaded pose','Use right-only contact and a +50 mm tool offset. Shift the torso to obtain at least 19.9 mm of support margin.',[0,50,1],(s,t,r)=>r===1&&t===50&&Math.abs(.7*s+5-40)<.11,'Aim for a 40 mm projection. The tool already contributes 5 mm.'],
 stride:['Find the last reachable step','Keep 14 mm lift and a 2 s cycle. Choose the largest whole-millimetre excursion that never loses geometric reach.',[54,14,2],(a,b,d)=>a===45&&b===14&&d===2,'At the ends the vertical span is 100 mm. The links total 110 mm.'],
 ik:['Create a vertical forearm','Ask for a target producing a horizontal upper link at 0° and a vertical second link at +90°. Select the matching branch.',[12,5,-1],(x,y,s)=>x===12&&y===9&&s===1,'The upper segment contributes 12 cm to x. The forearm contributes 9 cm to y.'],
 fk:['Maximize local mobility','At the final frame, get a positive determinant of 108 cm² with a 100 g load and tip at (12,9) cm.',[0,20,100],(a,b,d)=>a===0&&b===90&&d===100,'The forearm must point up. Inspect the final hold, not the interpolated pose.'],
 gait:['Remove the flight phase','Use a trot with period 2 s. Choose the lowest duty setting that leaves at least one diagonal pair supporting at every phase.',[35,2,1],(a,b,d)=>a===50&&b===2&&d===1,'Separate the pairs by half a cycle and keep each on the ground for that same interval.'],
 leg:['Travel at a target pace','Keep a 2 s cycle and 15 mm lift. Find the excursion for a nominal 60 mm/s without exceeding leg reach.',[50,15,2],(a,b,d)=>a===30&&b===15&&d===2,'Solve 4A / period = 60 and check the endpoint distance against 110 mm.'],
 buoy:['Change the water, keep trim','Set density to 1020 kg/m³ and volume to 500 mL. Find a mass that produces zero net force.',[500,500,1020],(a,b,d)=>a===510&&b===500&&d===1020,'Neutral mass in grams equals density times mL divided by 1000.'],
 depth:['Reproduce a biased reading','Keep 4 m true depth in fresh water at 1000 kg/m³. Find the offset producing a raw gauge reading of 40.24 kPa.',[4,1000,0],(a,b,d)=>a===4&&b===1000&&d===1,'Calculate the pressure with zero offset and subtract it from the requested number.'],
 trim:['Restore an inclined body','Use 30° tilt and no horizontal offset. Find a separation giving a counterclockwise moment of about 0.098 N·m within 0.001.',[30,-30,0],(a,b,d)=>a===30&&d===0&&Math.abs(.5*9.81*b*.5/1000-.098)<.001,'For zero horizontal offset the moment arm is separation times sin(30°). A negative clockwise result is counterclockwise.'],
 foil:['Meet a lift target','At 10 m/s with a wing of 20 dm², adjust CL × 100 to produce 4.90 N of lift.',[10,20,70],(a,b,d)=>a===10&&b===20&&d===40,'The pressure is 61.25 Pa. Convert 20 dm² to 0.20 m².'],
 glide:['Recreate the short glide','At 12 m altitude and a ratio of 7, find the wind producing exactly 63 m of ground range.',[12,7,0],(a,b,d)=>a===12&&b===7&&d===-2,'The time aloft is 10.5 s. Divide target range by this time, then subtract airspeed.'],
 cg:['Balance the beam','Set the component at 80 mm with mass 10 g. Place the support exactly at the centre of gravity.',[40,80,10],(a,b,d)=>a===57.5&&b===80&&d===10,'Compute the weighted mean of 30 g at 50 mm plus 10 g at 80 mm.'],
 grid:['Deliver the wide parcel','Keep radius at 1. Find an 8-move path through the narrowest possible shelf opening.',[1,1,1],(a,b,d)=>d===1&&b===3&&searchGrid(a,b,d).path.length===9,'A direct route stays on row 3. Leave one free row above and below it.'],
 queue:['Meet a delivery deadline','Keep the route at 8 m with 4 s dwell. Choose the lowest available speed that finishes in 20 seconds or less.',[8,25,4],(a,b,d)=>a===8&&b===50&&d===4,'There are 16 seconds left for motion. Convert 8 m to centimetres.'],
 loc:['Bound the drift','Use a 10 m route and +4% bias. Choose the largest whole-metre fix interval keeping absolute error below or equal to 0.08 m throughout.',[10,4,0],(a,b,d)=>a===10&&b===4&&d===2,'Find how far 4% error can accumulate before reaching 8 cm. Zero turns corrections off.']
};
const hardware={
 uav:['Frame, propulsion and sensing','A frame holds four thrust sources around the mass centre. Electronic speed controllers drive motors. An inertial unit senses motion. A barometer, height reference and estimator supply a state estimate. The controller requests forces based on error.','Simulated autopilot ↔ ground display','Use recorded heartbeat and altitude streams. Compare when each was last updated and keep time bases consistent. The example below uses readable JSON for teaching. It is not a MAVLink packet.','altitude_m',4.2,'Check mass units, axis conventions and timestamp age before explaining a height discrepancy.'],
 humanoid:['Skeleton, joint drives and balance','A link provides geometry. Bearings constrain motion. A motor and transmission apply torque. Joint encoders measure actual pose. Foot sensors and an IMU would be needed to study contact and body motion beyond the static picture.','Gesture goal → joint feedback','A long gesture needs acceptance, feedback, cancellation and a result. Associate feedback with the current goal so that the last wave cannot finish the next one.','elbow_deg',62,'Check encoder zero and angle conventions before comparing requested and measured joint angles.'],
 arm:['Links, bearings and tool','Joint shafts carry radial loads. Link mass and payload create moments. A base fixture resists tipping. A gripper or pen changes the tool offset. Industrial manipulators add controllers, guarding and safety functions beyond this geometry.','Pose request → tool observation','A pose must name the frame and units. A measured endpoint is distinct from the last commanded angle. A driver would need to handle unreachable goals and report joint feedback.','tip_x_cm',12.3,'Compare the tool offset, elbow branch and position reference before changing the target.'],
 walker:['Leg modules and contact sensing','Each model leg has two joints. A physical quadruped may add lateral hip motion, contact sensors, encoders and body orientation sensing. A shared power rail must handle simultaneous loads. The phase diagram alone cannot size it.','Gait coordinator → contact feedback','Record foot ID, measured contact, phase and sample time. A scheduled stance can differ from actual contact. The example uses 1 for detected and 0 for absent.','front_left_contact',1,'Check whether the contact belongs to the correct foot and phase. Compare the whole schedule with observations.'],
 sub:['Housing, flotation and tether','A real ROV combines a pressure-rated enclosure, buoyancy material, ballast, propulsion, pressure sensing and a tether. The passive float replaces only the buoyancy experiment. Never treat a household container as a pressure vessel.','Depth sensor → topside display','A display should distinguish raw pressure from corrected depth. A stale pressure sample cannot establish the current depth. The example assumes a surface reference was already removed.','gauge_kpa',39.24,'Check kPa versus Pa, gauge versus absolute and whether the surface reference changed.'],
 wing:['Airframe, sensors and flight data','The wing produces aerodynamic force. Tail and control surfaces affect moments. Air-data sensing describes motion relative to air. GNSS or other localization measures position relative to the ground. Their velocities can differ because of wind.','Air-data estimate → replay station','Log true airspeed and ground speed under distinct field names. Pair them by timestamp and use a signed wind convention. The example represents horizontal airspeed only.','airspeed_m_s',8,'Check the reference frame and wind direction before interpreting an apparent range error.'],
 warehouse:['Chassis, localization and planner','Wheel encoders estimate motion, landmarks correct drift and an obstacle map constrains planning. A controller follows the local path. A real mobile robot also needs independent safety systems. A grid search does not provide them.','Fleet manager → job state','A job ID identifies the delivery and a sequence number orders its updates. Replaying the same result twice must not cause a second delivery.','remaining_cells',5,'Compare the payload footprint and map revision, then check for a duplicate job before starting any additional work.']
};
function signalCard(id){
 const [title,parts,pipeline,idea,name,value,fix]=hardware[id]
 return `<section class="panel"><small>System architecture</small><h3>${title}</h3><p>${parts}</p>
 <h3>${pipeline}</h3><p>${idea}</p>
 <label>Inject a message problem<select id="fault"><option>Fresh reading</option><option>Late packet</option><option>Duplicate</option><option>Wrong source</option><option>Missing field</option></select></label>
 <pre id="packet"></pre><p class="muted">Teaching JSON only. Receiver clock 5000 ms. Last accepted sequence 17. Reject ages ≥ 1000 ms, other sources, repeated sequence numbers or missing values.</p>
 <button id="inspect">Run receiver</button><p id="decision" class="feedback" role="status"></p><p>${fix}</p></section>`
}
function bindSignal(id){
 const [,,, ,name,value]=hardware[id];let packet
 $('fault').onchange=()=>{
   packet={source:id,sequence:18,time_ms:4850,[name]:value}
   switch($('fault').selectedIndex){
     case 1:packet.time_ms=3300;break
     case 2:packet.sequence=17;break
     case 3:packet.source='other';break
     case 4:delete packet[name]
   }
   $('packet').textContent=JSON.stringify(packet,null,2);$('decision').textContent='Predict the verdict, then run the check.'
 }
 $('inspect').onclick=()=>{
   let age=5000-packet.time_ms;
   $('decision').textContent=packet.source!==id?'Rejected · source mismatch':packet.sequence<=17?'Rejected · duplicate or older sequence':!Number.isFinite(packet[name])?'Rejected · required measurement missing':age>=1000?'Rejected · stale by '+(age-1000)+' ms':'Accepted · reading age '+age+' ms'
 }
 $('fault').onchange()
}
