'use strict';
const $=id=>document.getElementById(id);
const chapters=[
 ['Motion & steering','Predict how two wheel speeds change your route.','Drive straight, arc and pivot in simulation.'],
 ['Electricity & motors','Follow the power path and size the driver.','Read ratings and price your own parts list.'],
 ['Chassis & wiring','Build a rolling frame and trace the circuit.','Produce a paper or physical mock-up with a wiring map.'],
 ['Code & serial','Decode a byte and get a reply over USB.','Read your first greeting and status report.'],
 ['Phone control','Follow a Wi-Fi command from tap to reply.','Control a dry-run ESP32 from a local web page.'],
 ['Contact & motion','Test a switch, then commission each wheel.','Demonstrate a blocked step and a deliberate move.'],
 ['Measurement & vision','Calibrate travel and quantify the error.','Measure a step with a ruler or an overhead photo.'],
 ['Final mission','Combine commands, telemetry and fault tests.','Present a reproducible project with evidence.']
];
const link=(url,name)=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+' ↗</a>';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=n=>String(n).padStart(2,'0');
let state={day:1,done:{},pass:{},notes:{},owned:{},price:{},gates:{},mission:{},stage:0};
let saved=true;
try{Object.assign(state,JSON.parse(localStorage.getItem('pocketRover1')||'{}'))}catch{saved=false}
function save(){try{localStorage.setItem('pocketRover1',JSON.stringify(state))}catch{saved=false}
 if(!saved&&!$('storageWarning'))document.body.insertAdjacentHTML('afterbegin','<p id="storageWarning" class="panel warn">Storage is unavailable. Export your work from Progress before closing.</p>')
}
const complete=n=>!!(state.done[n]&&state.pass[n]);
const score=(w=-1)=>lessons.filter((_,i)=>(w<0||Math.floor(i/7)===w)&&complete(i+1)).length;
function refresh(){
 $('badge').textContent=score()+'/56';
 if($('record'))$('record').textContent=complete(state.day)?'✓ Complete · quiz and practice recorded':'Pass the quiz and tick the practical task to finish.';
}
function icon(w){
 const drawings=[
 '<path d="M30 68Q30 14 158 20" stroke-dasharray="5 6"/><path d="M144 10l17 10-17 10"/><g transform="rotate(24 50 48)"><rect x="34" y="31" width="32" height="34" rx="6" fill="#ff9162"/><path d="M29 40v17m42-17v17M45 44l5-6 5 6"/></g>',
 '<path d="M14 56h18V21h29v35h21V21h29v35h21V21h29v35h15"/><path d="M16 67h160" opacity=".3"/><path d="M70 10v61" stroke="#ef632b"/>',
 '<path d="M30 53l65-25 65 25-65 24z" fill="#879fce"/><path d="M30 40l65-25 65 25-65 24z" fill="#ff9162"/><path d="M52 26L95 9l43 17-43 17z" fill="#fafafa"/>',
 '<rect x="35" y="14" width="120" height="56" rx="9" fill="#fff"/><path d="M50 31l12 10-12 10m24 1h20m14-19h29" /><path d="M108 45h18" stroke="#ed692c"/>',
 '<rect x="31" y="12" width="36" height="60" rx="7"/><path d="M44 63h9m29-30q18-14 36 0m-30 8q12-9 24 0"/><circle cx="100" cy="50" r="2"/><rect x="133" y="24" width="32" height="35" fill="#ff9162"/>',
 '<path d="M22 55h45M123 55h45M67 55l52-36"/><circle cx="67" cy="55" r="6" fill="#fff"/><circle cx="123" cy="55" r="6" fill="#fff"/><path d="M82 15v15m-7-6 7 7 7-7" stroke="#d95c2b"/>',
 '<path d="M22 65h145M26 20v45"/><path d="M40 51l29-17 32 12 28-22 26 9" stroke-dasharray="3 5"/>'+[[40,51],[69,34],[101,46],[129,24],[155,33]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="#ff9162"/>').join(''),
 '<path d="M34 64h48V24h50" stroke-dasharray="5 5"/><circle cx="34" cy="64" r="7" fill="#ff9162"/><path d="M132 12v52m0-51h34l-9 10 9 10h-34z" fill="#ff9162"/>'
 ];
 return '<svg viewBox="0 0 190 84" aria-hidden="true"><g fill="none" stroke="#173d42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+drawings[w]+'</g></svg>'
}
function home(){
 let next=state.day;
 if(complete(next))next=lessons.findIndex((l,i)=>!complete(i+1))+1||56;
 return `<section class="hero"><div class="intro"><span class="tag">Hands-on robotics · 8 weeks</span>
 <h1>Build a rover<br>you can <em>talk to.</em></h1>
 <p class="lead">Go from your first simulated turn to a two-wheel robot that responds to your phone. Learn with 56 guided lessons, then assemble it from inexpensive parts.</p>
 <div class="actions"><a class="btn hot" href="#day-${next}">${next===1?'Start day 1':'Resume day '+next} &nbsp; →</a><a class="btn" href="#control">Try the controls</a></div></div>
 <div class="visual"><canvas id="model" aria-label="Rotating ESP32 rover. Drag to rotate." role="img"></canvas>
 <div class="row"><span>↔ Drag to rotate</span><div class="actions" style="margin:0"><button id="explode">Explode view</button><button id="play">Pause</button><button id="restart" aria-label="Restart rotation">↻</button></div></div></div></section>
 <div class="row section"><h2>Your build path</h2><span class="muted">7 days per week &nbsp; / &nbsp; 60–90 min a day &nbsp; / &nbsp; Start free</span></div>
 <div class="grid">${chapters.map(([s,t],w)=>`<a class="card" href="#week-${w+1}"><div class="row"><small>Week 0${w+1}</small><small>${score(w)}/7</small></div>${icon(w)}<h3>${s}</h3><p>${t}</p><div class="track"><i style="width:${score(w)*100/7}%"></i></div></a>`).join('')}</div>
 <div class="section"><h2>What you’ll be able to show</h2></div>
 <div class="trio"><div class="panel"><small>01 / Simulate</small><h3>Predict a turn</h3><p>Change the wheel speeds, inspect the predicted path and see what a lost reply looks like. No hardware required.</p><a href="#day-4">Open the steering lab →</a></div>
 <div class="panel"><small>02 / Communicate</small><h3>Ask for status</h3><p>With a USB ESP32, send words and receive text replies. Switch to a local phone page without a router or subscription.</p><a href="#code">Write your first program →</a></div>
 <div class="panel"><small>03 / Assemble</small><h3>Move and measure</h3><p>Build a contact-gated rover, test a short movement and measure the error. Your current parts estimate is ${money(estimate())} assuming reuse.</p><a href="#build">Adjust your budget →</a></div></div>
 <div class="actions"><a class="btn" href="pocket-rover.zip" download>↓ Offline course &amp; code</a><a href="workbook.py" download>Python workbook</a></div><p class="section muted">This project uses a small command vocabulary. Speech recognition, automatic obstacle avoidance and self-driving are further projects. Your original <a href="robotics.html">drone and autonomy lessons</a> remain available separately.</p>`
}
function week(w){
 return `<div class="bar"><a href="#home">← Course</a><span class="chip">Week ${w+1} / 8</span></div><h1>${chapters[w][0]}</h1><p class="lead">${chapters[w][2]}</p>
 <div class="split"><div>${lessons.slice(w*7,w*7+7).map(([t,k],i)=>{
   const n=w*7+i+1;
   return `<a class="day row ${state.day===n?'active':''}" href="#day-${n}"><div><small>Day ${num(n)} · ${k}</small><strong>${t}</strong></div><b>${complete(n)?'✓':'→'}</b></a>`
 }).join('')}</div>${labHTML(w)}</div>`
}
function lesson(n){
 let w=Math.floor((n-1)/7),[title,term,idea,example,task,proof,q,answer,b,c,why]=lessons[n-1];
 state.day=n;save()
 const options=[answer,b,c];let offset=(n*7+Math.floor(n/3))%3;
 return `<div class="bar"><a href="#home">Course</a><a href="#week-${w+1}">W${w+1} · ${chapters[w][0]}</a>${Array.from({length:7},(_,j)=>w*7+j+1).map(i=>`<a class="${n===i?'on':''}" href="#day-${i}">${complete(i)?'✓ ':''}${num(i)}</a>`).join('')}</div>
 <small>Day ${num(n)} / 56 &nbsp; · &nbsp; ${term}</small><h1>${title}</h1>
 <div class="learn"><div class="column">
 <div class="panel"><small>01 · Understand</small><p>${idea}</p><div class="worked"><b>Worked example</b>${example}</div></div>
 <div class="panel"><small>02 · Experiment</small><h3>Predict, then try it</h3><p>${task}</p><p><b>Evidence to save</b><br>${proof}</p>${w>=3&&w<=5?'<a class="btn primary" href="#code">Step through the firmware →</a><br><br>':''}<a href="#references">Further reading ↗</a></div>
 ${codeLab(w)}
 <div class="panel quiz"><small>03 · Check your understanding</small><h3>${q}</h3>${options.map((_,i)=>{let ix=(i+offset)%3;return '<button data-ans="'+ix+'">'+String.fromCharCode(65+i)+'. '+options[ix]+'</button>'}).join('')}
 <div class="feedback" role="status" id="feedback">${state.pass[n]?'Passed ✓ '+why:''}</div></div>
 <div class="panel"><small>04 · Lab notebook</small><h3>What changed?</h3><label>Prediction, result and one question<textarea id="note" rows="5" maxlength="8000" placeholder="Mark your result as simulated or physical. Do not paste passwords.">${esc(state.notes[n])}</textarea></label>
 <label class="check"><input type="checkbox" id="done" ${state.done[n]?'checked':''}> I completed the practical task</label><p class="muted" id="record"></p><p class="muted">Notes save in this browser. <a href="#progress">Back up or share a report</a>.</p>
 <div class="row"><a href="#${n===1?'home':'day-'+(n-1)}">← Back</a><a class="btn primary" href="#${n===56?'progress':'day-'+(n+1)}">${n===56?'Review progress':'Next lesson'} →</a></div></div></div>
 ${labHTML(w)}</div>`
}
function bindLesson(n){
 const l=lessons[n-1]
 $('done').onchange=()=>{state.done[n]=$('done').checked;save();refresh()}
 $('note').oninput=()=>{state.notes[n]=$('note').value;save()}
 document.querySelectorAll('[data-ans]').forEach(b=>b.onclick=()=>{
  const right=b.dataset.ans==='0'
  b.className=right?'correct':'wrong'
  if(right){state.pass[n]=true;save();refresh()}
  $('feedback').textContent=(right?'Correct. ':'Try again. ')+l[10]
 })
}
const missions=['Get a greeting and a status reply.','Prove dry mode keeps outputs off.','Take a simulated step and a left pivot.','Open the contact and observe a refused command.','Try an unknown word. Check status and report pulse count.']
function control(){
 return `<small>Command sandbox / simulation only</small><h1>Talk to your rover</h1>
 <p class="lead">Type <b>hello</b>, then <b>status</b>. Turn off dry run to move the virtual rover. Each turn here is 90° for practice. A real step is time-based and may vary.</p>
 <div class="split"><div class="column"><div class="scope">
 <div class="row"><small id="mode">Simulator</small><button id="resetPose">Reset sandbox</button></div>
 <canvas id="playground" role="img" aria-label="Simulated rover trajectory"></canvas><div class="metrics" id="pose"></div></div>
 <div class="panel"><h3>Demo checklist</h3>${missions.map((m,i)=>'<label class="check"><input type="checkbox" data-mission="'+i+'" '+(state.mission[i]?'checked':'')+'>'+m+'</label>').join('')}
 <div class="actions"><button id="regress">Run logic tests</button><a href="#day-54">Learn about testing →</a></div><div id="tests" role="status"></div></div></div>
 <div class="panel"><small>Local command preview</small><div class="row"><label class="check"><input id="dry" type="checkbox" checked>Dry run</label><label class="check"><input id="open" type="checkbox">Contact open</label></div>
 <div id="log" class="console" role="log" aria-live="polite">Ready. Enter help to list words.</div>
 <form class="command" id="cmdForm"><input id="cmd" maxlength="64" autocomplete="off" aria-label="Command" placeholder="Type hello"><button class="primary">Send</button></form>
 <div class="pad">${['hello','forward','status','left','stop','right','help','back',''].map(s=>s?'<button data-word="'+s+'" class="'+(s==='stop'?'hot':'')+'">'+s+'</button>':'').join('')}</div>
 <label class="check"><input type="checkbox" id="voice"> Read replies aloud</label><p class="muted" id="voiceHint">Uses a local English voice if available. Input is by text or button.</p><div class="actions"><button id="transcript">Save transcript</button><a href="#build-flash">Use real hardware →</a><a href="#code">Code workshop →</a></div>
 <p class="muted">Simulation runs inside this browser and has no hardware connection. Use the board’s own page for real controls. Physical stop during a pulse requires the motor power switch.</p></div></div>`
}
function checks(){
 const cases=[
 ['Greeting',reply('hello',true,false,0).includes('Hello')],
 ['Unknown rejected',reply('drive',false,false,0).startsWith('Unknown')],
 ['Dry mode',reply('forward',true,false,0).includes('off')],
 ['Open contact',words.slice(4).every(w=>reply(w,false,true,1).startsWith('Blocked'))],
 ['Pulse counter',reply('status',false,false,3).endsWith('3')],
 ['Turn geometry',Math.abs(advance([0,0,0],'left',1)[2]-Math.PI/2)<1e-6],
 ['Stop holds pose',advance([1,2,0],'stop',1).join()==='1,2,0'],
 ['Straight at 10 cm/s',pose(10,10,2)[0]===20]
 ];return cases
}
function speak(text){
 const option=document.getElementById('voice'),hint=document.getElementById('voiceHint');
 if(!option.checked)return;
 const engine=window.speechSynthesis;
 const voice=engine&&engine.getVoices().find(v=>v.localService&&/^en/i.test(v.lang));
 if(!voice){hint.textContent='No local English voice available. Text replies still work.';return}
 const msg=new SpeechSynthesisUtterance(text);
 msg.voice=voice;msg.lang=voice.lang;
 msg.onerror=()=>hint.textContent='Speech unavailable. Read the reply above.';
 engine.cancel();engine.speak(msg)
}
function bindControl(){
 $('voice').onchange=()=>{if($('voice').checked)speak('Voice on.');else if(window.speechSynthesis)window.speechSynthesis.cancel()}
 const {clear,car,line,label,dot}=setupArt('playground',330);
 let trail=[[0,0,0]],count=0,running=false,now=0;
 function draw(p=trail.at(-1),rot=0){
   clear();const project=routeView([...trail,p]);
   trail.forEach((q,i)=>{if(i)line(...project(...trail[i-1]),...project(...q),mint,3)})
   line(...project(...trail.at(-1)),...project(...p),mint,3)
   dot(...project(...trail[0]),6,peach);car(...project(...p),p[2],.92,rot,rot)
   label(18,26,'N ↑',ivory,17);label(582,310,'E →',ivory,17,'right')
   $('pose').textContent='x '+p[0].toFixed(1)+'   y '+p[1].toFixed(1)+'  steps  /  '+Math.round(p[2]*180/Math.PI)+'°  /  '+count+' pulses'
   $('mode').textContent=($('dry').checked?'Dry run':'Simulated drive')+' · '+($('open').checked?'Contact open':'Contact closed')
 }
 const log=s=>{let el=$('log');el.textContent+='\n'+new Date().toLocaleTimeString()+' '+s;el.scrollTop=el.scrollHeight}
 function stopAnim(){cancelAnimationFrame(runFrame);running=false}
 function send(raw){
   const s=raw.trim().toLowerCase();
   if(!s)return;
   let dry=$('dry').checked,open=$('open').checked;
   if(running&&s!=='stop'){log('Wait for the current animation.');return}
   if(s==='stop')stopAnim()
   let msg=reply(s,dry,open,count)
   log('› '+s)
   if(!words.includes(s)){
     const matches=words.slice(4).filter(x=>s.split(/\s+/).includes(x))
     if(matches.length===1)msg+=' Recognized “'+matches[0]+'”. Send an exact word to confirm.'
   }
   if(!msg.startsWith('Pulse')){log(msg);speak(msg);draw();return}
   running=true;now=performance.now();const from=trail.at(-1);
   function tick(t){
     let f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(t-now)/520))
     let p=advance(from,s,f*f*(3-2*f));
     if(f===1){trail.push(p);count++;running=false;log(msg);speak(msg);draw()}
     else{draw(p,f*60);runFrame=requestAnimationFrame(tick)}
   }
   runFrame=requestAnimationFrame(tick)
 }
 $('cmdForm').onsubmit=e=>{e.preventDefault();send($('cmd').value);$('cmd').value=''}
 document.querySelectorAll('[data-word]').forEach(el=>el.onclick=()=>send(el.dataset.word))
 document.querySelectorAll('[data-mission]').forEach(el=>el.onchange=()=>{state.mission[el.dataset.mission]=el.checked;save()})
 $('dry').onchange=$('open').onchange=()=>{if(running){stopAnim();log('Step interrupted. Showing last completed pose.')}draw();log($('mode').textContent)}
 $('resetPose').onclick=()=>{stopAnim();trail=[[0,0,0]];count=0;$('open').checked=false;$('dry').checked=true;draw();log('Simulator reset')}
 $('transcript').onclick=()=>download('simulated-session.txt','Simulated rover session\n'+$('log').textContent)
 $('regress').onclick=()=>{$('tests').innerHTML='<p>Browser model only</p>'+checks().map(([name,pass])=>'<div>'+(pass?'✓':'✗')+' '+name+'</div>').join('')}
 draw()
}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const stages=['Learning in simulation','USB or Wi-Fi replies tested','Raised-wheel tests completed','Floor demo observed'];
function report(){
 return ['Pocket Rover · evidence log',stages[state.stage],score()+' / 56 lessons completed','Parts estimate '+money(estimate()),'Physical checks',...gates.map((g,i)=>(state.gates[i]?'[x] ':'[ ] ')+g),'Simulated mission',...missions.map((g,i)=>(state.mission[i]?'[x] ':'[ ] ')+g),'Notebook',...lessons.map(([t],i)=>{let n=i+1;return state.done[n]||state.pass[n]||state.notes[n]?n+' · '+t+' · quiz '+(state.pass[n]?'passed':'pending')+' · practice '+(state.done[n]?'done':'pending')+'\n'+(state.notes[n]||''):''}).filter(Boolean)].join('\n')
}
function progressPage(){
 return `<small>Learning record / saved on this browser</small><h1>${score()} of 56 lessons complete</h1>
 <p class="lead">A lesson counts when you pass its quiz and confirm your practical work. Hardware milestones are separate. Your drone course keeps its own record.</p>
 <div class="pair"><div class="panel"><h3>Eight-week progress</h3>
 ${chapters.map(([s],w)=>`<p><a href="#week-${w+1}">0${w+1} · ${s}</a> &nbsp; ${score(w)}/7</p><div class="bar">${Array.from({length:7},(_,i)=>7*w+i+1).map(n=>'<a class="'+(complete(n)?'on':'')+'" href="#day-'+n+'">'+num(n)+(complete(n)?' ✓':'')+'</a>').join('')}</div>`).join('')}</div>
 <div class="column"><div class="panel"><h3>What have you tested?</h3><label>Highest milestone you observed<select id="stage">${stages.map((s,i)=>'<option '+(i===state.stage?'selected':'')+'>'+s+'</option>').join('')}</select></label>
 <textarea readonly rows="9" aria-label="Project report" id="report"></textarea>
 <div class="actions"><button id="copy">Select for chat</button><button id="reportBtn">Save report</button></div>
 <p class="muted">Review before sharing. Your coach only sees the results you paste into chat.</p></div>
 <div class="panel"><h3>Move between devices</h3><p>Save a local JSON backup before clearing browser data. Import it on the other device to replace its rover progress. No account or server sync.</p><button id="export">Export backup</button><p><label>Restore from a Pocket Rover file<input id="import" type="file" accept=".json"></label></p><p id="importResult" role="status"></p></div></div></div>`
}
function bindProgress(){
 $('report').value=report();
 $('stage').onchange=()=>{state.stage=$('stage').selectedIndex;save();$('report').value=report()}
 $('copy').onclick=()=>{$('report').focus();$('report').select()}
 $('reportBtn').onclick=()=>download('rover-report.txt',report())
 $('export').onclick=()=>download('pocket-rover.json',JSON.stringify({schema:1,state},null,2))
 $('import').onchange=async()=>{
  try{
   let f=$('import').files[0];if(!f)return;
   if(f.size>2000000)throw Error()
   let {schema,state:s}=JSON.parse(await f.text())
   if(schema!==1||!Number.isInteger(s.day)||s.day<1||s.day>56||!Number.isInteger(s.stage)||!stages[s.stage])throw Error()
   const clean={day:s.day,stage:s.stage}
   for(let k of ['done','pass','notes','gates','price','mission','owned']){
     clean[k]={}
     for(let [n,v] of Object.entries(s[k])){
       if(!/^\d{1,2}$/.test(n)||Number(n)>56)throw Error()
       if(k==='notes'?typeof v!=='string'||v.length>8000:k==='price'?!Number.isFinite(v)||v<0||v>1e6:typeof v!=='boolean')throw Error()
       clean[k][n]=v
     }
   }
   if(confirm('Replace rover notes and progress on this browser with the backup?')){state=clean;save();render();$('importResult').textContent='Backup restored.'}
  }catch{$('importResult').textContent='Invalid file. Use an exported Pocket Rover JSON backup.'}
 }
}
const extraTerms=[
 ['GPIO','General-purpose input/output. A configurable digital pin. The ESP32 uses four logic outputs to the driver and a separate input for the switch.',20],
 ['VM','The motor supply terminal on the driver. Some carriers mark this VIN. Check the module diagram.',9],
 ['NC / NO / COM','Normally closed, normally open and common. At rest COM connects to NC. Use a switch with those terminals accessible.',36],
 ['PWM / LEDC','The ESP32 LED control peripheral can generate PWM. Frequency sets repetition rate. Resolution sets the number of available duty levels.',12],
 ['UART','Universal asynchronous receiver-transmitter. The USB bridge on this development board translates serial data for the computer.',24],
 ['I²C / I2C','Inter-Integrated Circuit. Peripherals share SDA for data and SCL for clock. Address selection and pull-ups matter.',27],
 ['SPI','Serial Peripheral Interface. SCLK clocks the bits. COPI and CIPO, also called MOSI and MISO, carry data. CS selects a peripheral.',27],
 ['CAN','Controller Area Network. Nodes arbitrate for access using identifiers. CAN requires a suitable transceiver and terminated bus.',27],
 ['TCP','Transmission Control Protocol. A reliable ordered byte stream while connected. Application code still handles uncertain results after a disconnect.',34],
 ['UDP','User Datagram Protocol. Individual datagrams may arrive late, out of order or never.',34],
 ['SSID','Service set identifier. The network name you select for the controller is Pocket-Rover.',29],
 ['HTTP','Hypertext Transfer Protocol. The phone requests a resource and the board sends a response. An HTTP success alone is not proof of motion.',31],
 ['API','Application programming interface. Here the browser uses POST /ticket followed by POST /say with a command and a short-lived ticket.',31],
 ['PID','Proportional, integral and derivative feedback. The terms act on current error, accumulated error and change in error. The base firmware uses a fixed pulse.',47],
 ['Odometry','Estimating motion from incremental sensor data. The base rover does not measure wheel rotation.',46],
 ['SLAM','Simultaneous localization and mapping. A robot estimates its pose and a map together. Beyond the base kit.',53],
 ['ROS 2 / DDS / QoS','Robot Operating System 2 can use Data Distribution Service middleware. Quality of Service policies configure exchanges such as reliability.',53],
 ['MAVLink','A message protocol for vehicle systems and ground stations. Explore it in Flight Lab week 8. Pocket Rover uses HTTP.',53]
]
function glossary(){
 const q=$('query').value.toLowerCase().trim();
 let entries=lessons.map((l,i)=>[l[1],l[2],i+1]).concat(extraTerms).filter(([t,s])=>(t+' '+s).toLowerCase().includes(q)).sort((a,b)=>a[0].localeCompare(b[0]))
 $('matches').textContent=entries.length+' results';
 $('entries').innerHTML=entries.map(([s,t,n])=>'<details><summary>'+s+'</summary><p>'+t+'</p><a href="#day-'+n+'">Day '+n+' · '+lessons[n-1][0]+' →</a></details>').join('')
}
function references(){
 return '<h1>Sources & limits</h1><p class="lead">Use the datasheet for your exact module and revision. Prices in Build are illustrative Indian listings and estimates. Neither the seller list nor the assembled hardware has been bench-tested here.</p><div class="pair">'+[
 ['Drive & perception',[['https://www.roboticsbook.org/S52_diffdrive_actions','Differential drive kinematics'],['https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html','OpenCV camera geometry'],['https://docs.nav2.org/concepts/index.html','Navigation concepts']]],
 ['Electrical design',[['https://www.ti.com/lit/ds/symlink/drv8833.pdf','TI DRV8833 datasheet and control table'],['https://www.pololu.com/product/2130','Pololu carrier pinout and current ratings'],['https://data.energizer.com/wp-content/uploads/2022/09/alkaline1022.pdf','Energizer alkaline handling guidance'],['https://www.adafruit.com/product/3777','TT motor current measurement example']]],
 ['ESP32 firmware',[['https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html','Espressif DevKitC reference · pin positions differ'],['https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html','Arduino core setup'],['https://docs.espressif.com/projects/arduino-esp32/en/latest/api/wifi.html','Wi-Fi access point'],['https://docs.espressif.com/projects/arduino-esp32/en/latest/migration_guides/2.x_to_3.0.html','LEDC API changes'],['https://github.com/espressif/arduino-esp32/tree/master/libraries/WebServer','WebServer library']]],
 ['Protocols',[['https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService','Device-local speech output'],['https://learn.sparkfun.com/tutorials/serial-communication/all','Serial framing'],['https://learn.sparkfun.com/tutorials/i2c/all','I²C'],['https://learn.sparkfun.com/tutorials/serial-peripheral-interface-spi/all','SPI'],['https://docs.kernel.org/networking/can.html','CAN'],['https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview','HTTP'],['https://design.ros2.org/articles/actions.html','ROS 2 actions']]]
 ].map(([s,links])=>'<div class="panel"><h3>'+s+'</h3>'+links.map(([url,name])=>'<p>'+link(url,name)+'</p>').join('')+'</div>').join('')+'</div><p class="section">The animated model illustrates component placement. The drive lab assumes pure rolling. Its path is scaled to fit. The control sandbox uses idealized unit steps, with instantaneous cancellation of animation. Neither models inertia, RF reliability or actual motor protection. Keep all testing supervised.</p>'
}
function render(){
 cancelAnimationFrame(runFrame)
 let hash=location.hash.slice(1),[page,item]=hash.split('-'),n=Number(item);
 if(studio(hash))return;
 if(/^\d+$/.test(hash)&&Number(hash)>0&&Number(hash)<=56){location.replace('robotics.html#'+hash);return}
 let day=page==='day'&&Number.isInteger(n)&&n>=1&&n<=56,weekOK=page==='week'&&Number.isInteger(n)&&n>=1&&n<=8;
 let w=day?Math.floor((n-1)/7):n-1;
 let root=$('app');
 root.innerHTML=day?lesson(n):weekOK?week(w):page==='code'?firmwareTour():page==='build'?build():page==='terms'?'<small>Field guide</small><h1>Terms & protocols</h1><input aria-label="Search glossary" id="query" placeholder="Search PWM, SPI, ROS 2, calibration…"><p id="matches"></p><div id="entries"></div>':page==='progress'?progressPage():page==='control'?control():page==='references'?references():home()
 document.title=(root.querySelector('h1')?.innerText.replace(/\n/g,' ')||'Workshop')+' · Pocket Rover'
 if($('model'))hero()
 if(day||weekOK)startLab(w)
 if(day){bindLesson(n);bindChallenge(w)}
 if(page==='code')bindTour()
 if(page==='control')bindControl()
 if(page==='terms'){$('query').oninput=glossary;glossary()}
 if(page==='progress')bindProgress()
 if(page==='build')bindBuild()
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+(day||weekOK||!hash?'home':page)))
 refresh();window.scrollTo(0,0)
 if(page==='build'&&item)$(item==='wire'?'wireBlock':item)?.scrollIntoView()
}
window.addEventListener('hashchange',render);render()
