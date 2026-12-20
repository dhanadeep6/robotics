// The robotics studio shares drawing helpers with Pocket Rover. Independent
// storage avoids migrating or overwriting an existing rover or drone record.
const studio=(()=>{
const ids=Object.keys(courses),storeKey='robotStudioV1';
let book={notes:{},done:{},quiz:{},number:{},last:''},persistent=true;
try{Object.assign(book,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{persistent=false}
for(let id of ids){
 const course=courses[id];
 if(course.rows)course.units=course.rows.split('\n').map(row=>{
  const [name,kind,values,idea,equation,example,...rest]=row.split('|');
  return {name,kind,values:values.split(',').map(Number),idea,equation,example,days:rest.slice(0,7),question:rest[7],answers:rest.slice(8,11),why:rest[11]}
 })
}
const views={
 uav:['lift',[500,6.1,12]],humanoid:['wave',[77,59,3]],arm:['fk',[52,-68,70]],walker:['leg',[36,25,3]],sub:['subView',[0,0,0]],wing:['glide',[9,8,0]],warehouse:['grid',[1,1,0]],rover:['rover',[]]
}
const subject=['Map it','Predict','Run the lab','Calculate','Build','Break a case','Demonstrate'];
const prompts=['Draw the parts and axes. Label the input you can change and the quantity you can observe.','Commit to a prediction before changing a control. Write the sign, units and one reason.','Compare a baseline with a second run. Change one variable and keep a screenshot or a pair of readings.','Work through the example on paper, try the numerical check and inspect the Python equivalent.','Use the project instructions at the end of this page. If you have no materials, submit a dimensioned sketch and a simulated result.','Try an edge case. Describe the symptom, the assumption it breaks and a way to detect it.','Give a two-minute demonstration. Report one observation, one failed case and one limitation. Label evidence as measured or simulated.'];
const headOld=document.querySelector('header').innerHTML,footOld=document.querySelector('footer').innerHTML;
let feature='uav';
const href=(id,w=0,j=0)=>id==='rover'?'#home':'#studio-'+id+(w?'-'+w+'-'+(j||1):'');
function persist(){
 try{localStorage.setItem(storeKey,JSON.stringify(book))}catch{persistent=false}
 if(!persistent&&!$('saveAlert'))$('app').insertAdjacentHTML('afterbegin','<p class="panel warn" id="saveAlert">Browser storage unavailable. Save a backup before leaving.</p>')
}
function count(id,w=0){
 if(id==='rover')return score(w-1)
 let total=0;for(let i=w||1;i<=(w||8);i++)for(let j=1;j<=7;j++)if(book.done[id+'-'+i+'-'+j])total++;
 return total
}
function heading(on){
 const head=document.querySelector('header'),foot=document.querySelector('footer')
 document.body.classList.toggle('studying',on)
 if(!on){
   if(!$('badge')){head.innerHTML=headOld;foot.innerHTML=footOld}
   return
 }
 head.innerHTML=`<div class="wrap head"><a class="brand" href="#studio"><svg width="39" height="39" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#ff7844"/><g stroke="#102f34" stroke-width="3" fill="none"><path d="M11 12l18 16m0-16L11 28"/><circle cx="11" cy="12" r="5"/><circle cx="29" cy="12" r="5"/><circle cx="11" cy="28" r="5"/><circle cx="29" cy="28" r="5"/></g></svg>Robot Workshop</a>
 <nav aria-label="Studio"><a href="#studio">All robots</a><a href="#studio-uav">UAVs</a><a href="#studio-humanoid">Humanoids</a><a href="#studio-dictionary">Glossary</a><a href="#studio-record">My work</a></nav>
 <a class="flight" href="#home">Pocket Rover →</a></div>`
 foot.innerHTML='<span>ROBOT WORKSHOP &nbsp; / &nbsp; EIGHT TRACKS</span><a href="#studio-record">Learning record</a><a href="robotics.html">Original Flight Lab ↗</a><a href="https://github.com/dhanadeep6/robotics">GitHub ↗</a>'
}
function preview(art,id,f,hero=false){
 let [kind,values]=views[id];
 if(id==='rover'){
   art.clear();art.c.save();art.c.translate(300,176);rover(art.c,-.72+.35*Math.sin(f*tau),0,6*f,1.85,.56);art.c.restore();return
 }
 if(id==='sub')return drawMachine(art,'depth',[5+.7*Math.sin(tau*f),1000,0],f,id,hero);
 if(id==='uav')values=[500,6,14*Math.sin(tau*f)];
 drawMachine(art,kind,values,f,id,hero)
}
function homePage(){
 let resume=/^(uav|humanoid|arm|walker|sub|wing|warehouse)-[1-8]-[1-7]$/.test(book.last)?book.last:'';
 return `<section class="hero studioHero"><div class="intro"><span class="tag">08 robot tracks &nbsp; / &nbsp; Interactive labs</span><h1>Learn robotics<br><em>by building.</em></h1>
 <p class="lead">Fly a virtual quadrotor, balance a humanoid or wire your first rover. Each eight-week track starts with a free simulation and ends with a project you can demonstrate.</p>
 <div class="actions"><a class="btn hot" id="openFeature" href="#studio-uav">Explore UAVs →</a><a class="btn" href="${resume?'#studio-'+resume:'#studio-humanoid'}">${resume?'Resume work':'Try humanoids'}</a></div></div>
 <div class="visual"><div class="row"><span id="figureName"></span><div class="actions" style="margin:0"><button id="play">Pause</button><button id="restart" aria-label="Replay">↻</button></div></div>
 <canvas id="show" aria-label="Animated robot preview" role="img"></canvas>
 <div class="row"><button id="earlier" aria-label="Previous robot">←</button><div id="pager">${ids.map((id,i)=>'<button data-index="'+i+'" aria-label="'+courses[id].name+'"></button>').join('')}</div><button id="later" aria-label="Next robot">→</button></div></div></section>
 <div class="section row"><h2>Choose a machine</h2><span class="muted">8 weeks per track · 7 activities per week · Work at your own pace</span></div>
 <div class="grid studioGrid">${ids.map((id,i)=>{
   const cr=courses[id];return `<a class="card" href="${href(id)}"><div class="row"><small>0${i+1} / 08</small><small>${count(id)}/56</small></div><canvas aria-hidden="true" id="pic${i}"></canvas><h3>${cr.name} ↗</h3><p>${cr.short}</p><div class="track"><i style="width:${100*count(id)/56}%"></i></div></a>`
 }).join('')}</div>
 <div class="section"><h2>Start with the result you want</h2></div>
 <div class="trio"><div class="panel"><small>Lowest-cost moving build</small><h3>Talk to a real robot</h3><p>Pocket Rover includes a priced parts list, circuit diagram, two ESP32 sketches and a phone controller. Test the board over USB before adding wheels.</p><a href="#build">Open the build guide →</a></div>
 <div class="panel"><small>Air & water</small><h3>Test the physics first</h3><p>Use simulated forces, glide paths and pressure traces. The desk projects use paper or an unpowered float. They do not require a drone or powered underwater equipment.</p><a href="#studio-uav-1-1">Balance a quadrotor →</a></div>
 <div class="panel"><small>Code & mechanisms</small><h3>Use Python and paper</h3><p>Trace a linkage, check joint angles and challenge a route planner. Download the models to run experiments and save CSV traces.</p><a href="robot_lab.py" download>Download Python lab →</a></div></div>
 <div class="actions"><a class="btn primary" href="pocket-rover.zip" download>↓ All eight tracks offline</a><a href="sheets.html">Printable project sheets ↗</a><a href="robotics.html">Original 56-day Flight Lab ↗</a></div>
 <p class="muted">Only the ESP32 rover includes powered hardware instructions. The other tracks provide models, passive builds and integration plans. Browser records are local. Back up your work from My work.</p>`
}
function bindHome(){
 ids.forEach((id,i)=>preview(setupArt('pic'+i,350),id,.72))
 const art=setupArt('show',350),anim=animate(time=>preview(art,feature,(time/7)%1,true));
 function change(n){
  let i=(n+ids.length)%ids.length;feature=ids[i];$('openFeature').href=href(feature);
  $('openFeature').textContent='Explore '+courses[feature].name+' →'
  $('figureName').textContent=num(i+1)+' / '+courses[feature].title;
  document.querySelectorAll('[data-index]').forEach(el=>el.classList.toggle('lit',+el.dataset.index===i));anim.reset()
 }
 document.querySelectorAll('[data-index]').forEach(el=>el.onclick=()=>change(+el.dataset.index))
 $('earlier').onclick=()=>change(ids.indexOf(feature)-1);$('later').onclick=()=>change(ids.indexOf(feature)+1);change(ids.indexOf(feature))
}
function labBox(id,unit){
 const [name,desc,...spec]=models[unit.kind];
 return `<section class="panel studyLab"><div class="scope"><div class="row"><div><small>Live model · simulation</small><h3>${name}</h3></div><div class="actions"><button id="play">Pause</button><button id="restart">↻ Replay</button></div></div>
 <canvas id="scene" data-period="6" role="img" aria-label="${name}"></canvas>
 <label class="scrubber">Scrub<input type="range" min="0" max="1000" value="0" id="scrub" aria-label="Animation position"></label>
 <div id="stats" class="metrics"></div><p>${desc}</p></div>
 <div class="tune">${spec.map(([title,min,max,step,units,choices],i)=>`<label>${title}<output id="o${i}"></output>${choices?`<select id="s${i}">${choices.map((s,j)=>'<option value="'+(min+j*step)+'">'+s+'</option>').join('')}</select>`:`<input id="s${i}" type="range" min="${min}" max="${max}" step="${step}">`}</label>`).join('')}</div>
 <div class="row"><button id="restoreDefaults">Reset settings</button><button class="primary" id="capture">Record readings ↓</button></div><div class="muted" id="captured" role="status"></div>
 <details id="targetPanel"><summary>Challenge · ${targets[unit.kind][0]}</summary><p>${targets[unit.kind][1]}</p><div class="actions"><button id="startChallenge">Load starting values</button><button id="testChallenge">Check settings</button></div><p class="feedback" role="status" id="targetOut"></p></details></section>`
}
function sampleUnit(id,w){return courses[id].units[w-1]}
function bindLab(id,unit){
 const art=setupArt('scene',350),kind=unit.kind,inputs=models[kind].slice(2);
 let a=[],result=[],f=0;
 function read(reset=false){
  a=inputs.map(([name,min,max,step,u,choices],i)=>{
   const el=$('s'+i);
   if(reset)el.value=unit.values[i]
   $('o'+i).textContent=choices?'':el.value+' '+u;
   return +el.value
  })
  $('scene').dataset.period=(kind==='wave'||kind==='stride'||kind==='leg')?a[2]:kind==='gait'?a[1]:kind==='height'?8:6;
  $('pythonCmd').textContent='python robot_lab.py '+(kind==='stride'?'leg':kind)+' '+a.join(' ')
 }
 read(true)
 let anim=animate(t=>{
   let period=+$('scene').dataset.period;
   f=(t/period)%1;
   if($('play').textContent.includes('Play')&&$('scrub').value==='1000')f=1;
   result=drawMachine(art,kind,a,f,id);
   let txt=result.join(' · ');if($('stats').textContent!==txt)$('stats').textContent=txt
 })
 inputs.forEach((s,i)=>$('s'+i).oninput=()=>{read();anim.paint()})
 $('restoreDefaults').onclick=()=>{read(true);anim.reset()}
 const target=targets[kind]
 $('startChallenge').onclick=()=>{
   target[2].forEach((v,i)=>$('s'+i).value=v);read();anim.reset();$('targetOut').textContent='Change the controls, then check your result.'
 }
 $('testChallenge').onclick=()=>{
   const good=target[3](...a);
   $('targetOut').textContent=good?'Target met. Record your settings and explain the result.':'Try again. '+target[4]
 }
 $('capture').onclick=()=>{
   anim.pause();
   let s=inputs.map(([name,min,max,step,u,ch],i)=>name+' '+(ch?ch[(a[i]-min)/step]:a[i]+u)).join(', ')
   const line='Model · '+s+' · phase '+f.toFixed(3)+'\n'+result.join(' · ')+'\n'+$('pythonCmd').textContent+' --phase '+f.toFixed(3);
   $('entry').value+=($('entry').value?'\n':'')+line+'\n';
   $('entry').oninput();$('captured').textContent='Captured in this day’s notebook.'
 }
}
function project(id){
 const c=courses[id], [title,plan,gate]=nextBuild[id];
 return `<div class="section" id="project"><small>From model to mechanism</small><h2>${c.paper}</h2><div class="actions"><a class="btn primary" target="_blank" rel="noopener" href="sheets.html#${id}">Open A4 project sheet ↗</a></div></div>
 <div class="pair"><section class="panel"><h3>Materials to reuse</h3><p>${c.kit}</p><ol>${c.steps.map(s=>'<li>'+s+'</li>').join('')}</ol></section>
 <section class="column"><div class="panel"><small>Next hardware milestone</small><h3>${title}</h3><p>${plan}</p><p><b>Before advancing</b><br>${gate}</p></div>
 <div class="panel warn"><h3>What the model leaves out</h3><p>${c.limits}</p></div></section></div>
 <div class="section"><h3>Technical references</h3><div class="actions">${c.refs.map(([n,url])=>link(url,n)).join('')}</div></div>`
}
function overview(id){
 const c=courses[id];
 return `<div class="bar"><a href="#studio">← All robots</a><span class="chip">${count(id)} / 56 activities</span><a href="#studio-${id}-project">Desk build</a><a href="#studio-record">My work</a></div>
 <section class="hero studioHero"><div class="intro"><span class="tag">${c.name} · Eight weeks</span><h1>${c.title}</h1><p class="lead">${c.goal}</p><div class="actions"><a class="btn hot" id="resume">Start week 1 →</a><a class="btn" href="#studio-${id}-project">Build instructions</a></div></div>
 <div class="visual"><canvas id="show" role="img" aria-label="${c.name} model"></canvas><div class="row"><span>Illustrative replay</span><button id="play">Pause</button><button id="restart">↻ Replay</button></div></div></section>
 <div class="section row"><h2>Eight-week syllabus</h2><a href="robot_lab.py" download>Python companion ↓</a></div>
 <div class="pair">${c.units.map(({name,days},w)=>`<a class="day courseWeek" href="${href(id,w+1)}"><div class="row"><small>Week 0${w+1}</small><small>${count(id,w+1)}/7 days</small></div><h3>${name} →</h3><p>${days[6]}</p><div class="track"><i style="width:${100*count(id,w+1)/7}%"></i></div></a>`).join('')}</div>
 ${project(id)}`
}
function bindOverview(id){
 let next=Array.from({length:56},(_,i)=>i).find(i=>!book.done[id+'-'+(1+Math.floor(i/7))+'-'+(1+i%7)])??0
 $('resume').href=href(id,1+Math.floor(next/7),next%7+1);
 $('resume').textContent=next?'Continue day '+(next+1)+' →':'Start week 1 →'
 const art=setupArt('show',350);animate(t=>preview(art,id,t/7%1,true))
}
function lessonPage(id,w,j){
 const c=courses[id],u=sampleUnit(id,w),key=id+'-'+w,ref=key+'-'+j;
 const [problem,target,hint,fix,extra]=deep[id][w-1], [term,meaning]=fieldNotes[id][w-1],pos=(w*7+id.length)%3;
 const order=[0,1,2].map(i=>(i+pos)%3);
 const source=sourceCode[u.kind==='stride'?'leg':u.kind];
 const prior=j>1?href(id,w,j-1):w>1?href(id,w-1,7):href(id);
 const next=j<7?href(id,w,j+1):w<8?href(id,w+1):'#studio-record';
 return `<div class="bar"><a href="#studio">Robots</a><a href="${href(id)}">${c.name}</a><select aria-label="Select week" id="jumpWeek">${c.units.map((l,i)=>'<option value="'+(i+1)+'" '+(w===i+1?'selected':'')+'>W'+(i+1)+' · '+l.name+'</option>').join('')}</select><a href="#studio-record">My work</a></div>
 <small>Week ${w} / 8 · Day ${j} / 7 · ${subject[j-1]}</small><h1>${u.name}</h1>
 <div class="dayNav">${subject.map((s,i)=>'<a class="'+(j===i+1?'selected':'')+'" href="'+href(id,w,i+1)+'">'+(book.done[key+'-'+(i+1)]?'✓ ':num(i+1)+' ')+s+'</a>').join('')}</div>
 <div class="studyLayout"><div class="column"><section class="panel taskBox"><small>Today’s experiment · Day ${(w-1)*7+j}</small><h3>${u.days[j-1]}</h3><p>${prompts[j-1]}</p><div class="actions"><button id="toLab">Open model</button><button id="toNotes">Notebook ↓</button></div></section>
 <section class="panel"><small>Concept · ${term}</small><p>${meaning}</p><p>${u.idea}</p><div class="formula">${u.equation}</div><div class="worked"><b>Worked example</b>${u.example}</div></section>
 <section class="panel"><small>Go deeper</small><h3>Test your assumptions</h3><p>${extra}</p><p><b>Troubleshooting</b><br>${fix}</p>
 <details><summary>Practical steps for this week</summary><ol>${u.days.map((q,i)=>`<li><a href="${href(id,w,i+1)}">${subject[i]}</a> · ${q}</li>`).join('')}</ol></details></section>
 ${signalCard(id)}
 <section class="panel"><small>Numerical check · week ${w}</small><h3>${problem}</h3><form id="mathCheck"><label>Your result<input type="number" step="any" required id="resultBox"></label><div class="actions"><button class="primary">Check result</button><button type="button" id="getHint">Show hint</button></div></form>
 <p class="feedback" id="mathStatus" role="status">${book.number[key]?'✓ Passed. '+hint:''}</p></section>
 <section class="panel"><small>Python · same inputs as the model</small><h3>Reproduce the calculation</h3><p><a href="robot_lab.py" download>Download robot_lab.py</a>. Open a terminal in its folder with Python 3.9 or later. No packages are needed. Change the controls to update this command.</p><pre id="pythonCmd"></pre>
 <p>Record readings to save a command for the current replay phase in your notebook. By default Python returns the end of the replay. Add <code>--phase 0.5</code> for the midpoint or <code>--trace &gt; run.csv</code> for 51 samples. For static models the computed values repeat. Small differences can come from time sampling.</p>
 <details><summary>Read the function</summary><pre>${esc(source)}</pre></details>
 <p class="muted">${['leg','stride'].includes(u.kind)?'The Python function evaluates a single leg. Other legs have a phase offset.':u.kind==='link'?'The Python function hides stale readings. The screen retains the last value with a stale label.':u.kind==='grid'?'The Python function returns the final path as cell coordinates.':'Keep units consistent and compare the same replay phase.'}</p></section>
 <section class="panel quiz"><small>Concept check · week ${w}</small><h3>${u.question}</h3>${order.map((idx,i)=>'<button data-opt="'+idx+'">'+String.fromCharCode(i+65)+'. '+u.answers[idx]+'</button>').join('')}<p class="feedback" id="quizStatus" role="status">${book.quiz[key]?'Passed ✓ '+u.why:''}</p></section>
 <section class="panel" id="notebook"><small>Lab notebook · day ${(w-1)*7+j}</small><h3>What did you find?</h3><label>Prediction, readings and conclusion<textarea id="entry" rows="6" placeholder="Keep personal details and passwords out of reports.">${esc(book.notes[ref]||'')}</textarea></label><p class="muted">Stored only in this browser. Your day checkmarks and weekly knowledge checks are tracked separately.</p><label class="check"><input type="checkbox" id="finished" ${book.done[ref]?'checked':''}> I completed today’s activity</label>
 <div class="row"><a href="${prior}">← Back</a><a class="btn primary" href="${next}">${j===7?w===8?'Review project':'Next week':'Next day'} →</a></div></section>
 </div><div class="tools">${labBox(id,u)}<div class="actions"><a href="#studio-${id}-project">Build on your desk</a><a href="#studio-dictionary">Glossary</a>${id==='uav'||id==='wing'?'<a href="robotics.html">Flight Lab ↗</a>':''}</div></div></div>${project(id)}`
}
function bindLessonPage(id,w,j){
 const key=id+'-'+w,ref=key+'-'+j,u=sampleUnit(id,w),[,v,hint]=deep[id][w-1];
 book.last=ref;persist()
 $('jumpWeek').onchange=()=>location.hash=href(id,Number($('jumpWeek').value))
 $('entry').oninput=()=>{book.notes[ref]=$('entry').value;persist()}
 $('finished').onchange=()=>{
   book.done[ref]=$('finished').checked;persist()
   document.querySelector('.dayNav .selected').textContent=(book.done[ref]?'✓ ':num(j)+' ')+subject[j-1]
 }
 $('mathCheck').onsubmit=e=>{
   e.preventDefault();
   let good=Math.abs($('resultBox').valueAsNumber-Number(v))<=Math.min(.005001,.5*10**(-(v.split('.')[1]?.length||0))+.0000001);
   if(good){book.number[key]=true;persist()}
   $('mathStatus').textContent=(good?'Correct ✓ ':'Recheck the units and try again. ')+hint
 }
 $('getHint').onclick=()=>$('mathStatus').textContent=hint;
 document.querySelectorAll('[data-opt]').forEach(btn=>btn.onclick=()=>{
    let ok=btn.dataset.opt==='0'
    if(ok){book.quiz[key]=true;persist()}
    btn.className=ok?'correct':'wrong'
    $('quizStatus').textContent=(ok?'Correct ✓ ':'Try again. ')+u.why
 })
 $('toLab').onclick=()=>document.querySelector('.studyLab').scrollIntoView({block:'center'})
 $('toNotes').onclick=()=>$('notebook').scrollIntoView({block:'center'})
 bindLab(id,u);bindSignal(id)
 $('targetPanel').open=j===3
}
function dictionary(){
 return '<small>Reference library</small><h1>Robotics glossary</h1><p>Search for an idea, then open the experiment that uses it. The original drone course also has a <a href="robotics.html">protocol finder</a>.</p><input id="filter" type="search" aria-label="Find a term" placeholder="Try PWM, Jacobian, density, duty factor…"><p id="totalTerms"></p><div id="definitions"></div>'
}
function bindDictionary(){
 const list=Object.keys(fieldNotes).flatMap(id=>fieldNotes[id].map(([term,def],i)=>[term,def,courses[id].name,href(id,i+1)]))
 list.push(...extraTerms.map(([t,x,n])=>[t,x,'Pocket Rover','#day-'+n]),...lessons.map((row,i)=>[row[1],row[2],'Pocket Rover','#day-'+(i+1)]))
 list.sort((x,y)=>x[0].localeCompare(y[0]))
 $('filter').oninput=()=>{
  let q=$('filter').value.trim().toLowerCase(),items=list.filter(x=>x.slice(0,3).join(' ').toLowerCase().includes(q))
  $('totalTerms').textContent=items.length+' matching entries'
  $('definitions').innerHTML=items.map(([t,x,n,u])=>'<details><summary>'+t+' <span>· '+n+'</span></summary><p>'+x+'</p><a href="'+u+'">Open the lesson →</a></details>').join('')
 }
 $('filter').oninput()
}
function summary(id){
 let c=courses[id]
 return [c.name+' · '+count(id)+'/56 days',c.goal,...c.units.map((u,i)=>{
   let k=id+'-'+(i+1)
   return [u.name+' · '+count(id,i+1)+'/7 · Numerical check '+(book.number[k]?'passed':'pending')+' · Quiz '+(book.quiz[k]?'passed':'pending'),...u.days.map((s,j)=>{let tag=k+'-'+(j+1);return (book.done[tag]?'[x] ':'[ ] ')+s+(book.notes[tag]?'\n'+book.notes[tag]:'')})].join('\n')
 })].join('\n\n')
}
function record(){
 return `<small>My work / device local</small><h1>Project records</h1><p class="lead">A checked day means you reported finishing an activity. Quiz passes and numerical checks are separate. Add actual observations to support any hardware claims.</p>
 <div class="pair"><div class="column">${ids.map(id=>{
   let checks=Array.from({length:8},(_,i)=>Number(!!book.quiz[id+'-'+(i+1)])+Number(!!book.number[id+'-'+(i+1)])).reduce((a,b)=>a+b);
   return `<div class="panel"><div class="row"><h3><a href="${href(id)}">${courses[id].name}</a></h3><small>${count(id)}/56 days</small></div>${id==='rover'?'<a href="#progress">Rover notebook & backup →</a>':`<div class="bar">${courses[id].units.map((_,i)=>'<a href="'+href(id,i+1)+'">W'+(i+1)+' · '+count(id,i+1)+'/7</a>').join('')}</div><div class="row"><span>${checks}/16 checks</span><button data-report="${id}">Save report ↓</button></div>`}</div>`
 }).join('')}</div>
 <div class="panel sticky"><h3>Transfer your work</h3><p>Back up all seven new tracks as a JSON file. Importing replaces only their records. Pocket Rover has a <a href="#progress">separate backup</a>. Original Flight Lab data remains untouched.</p>
 <button class="primary" id="saveBook">Export seven tracks</button><p><label>Restore saved work<input type="file" id="loadBook" accept=".json"></label></p><p role="status" id="restoreStatus"></p>
 <h3>What to submit</h3><ol><li>Goal, budget and chosen design.</li><li>Inputs, units and predicted result.</li><li>Observed result and one failure.</li><li>Photos or diagrams with credentials removed.</li><li>What you demonstrated and what still needs hardware validation.</li></ol></div></div>`
}
function bindRecord(){
 document.querySelectorAll('[data-report]').forEach(el=>el.onclick=()=>download(el.dataset.report+'-report.txt',summary(el.dataset.report)))
 $('saveBook').onclick=()=>download('robot-studio.json',JSON.stringify({format:'robotStudioV1',book},null,2))
 $('loadBook').onchange=async()=>{
  try{
   const f=$('loadBook').files[0];if(!f)return
   if(f.size>8000000)throw Error()
   const data=JSON.parse(await f.text())
   if(data.format!==storeKey||typeof data.book.last!=='string')throw Error()
   const b={last:data.book.last}
   for(let field of ['notes','done','quiz','number']){
     b[field]={}
     for(let [key,value] of Object.entries(data.book[field])){
       if(!/^(uav|humanoid|arm|walker|sub|wing|warehouse)-[1-8](-[1-7])?$/.test(key)||typeof value!==(field==='notes'?'string':'boolean'))throw Error()
       b[field][key]=value
     }
   }
   if(confirm('Replace this browser’s seven studio records with your backup?')){book=b;persist();render();$('restoreStatus').textContent='Backup restored.'}
  }catch{$('restoreStatus').textContent='Could not restore. Choose a Robot Studio backup.'}
 }
}
return function open(hash){
 const on=!hash||hash==='studio'||hash.startsWith('studio-');
 heading(on);if(!on)return false;
 const [,id,part,step]=hash.split('-'),w=Number(part),j=Number(step||1);
 const root=$('app')
 if(id==='record'){root.innerHTML=record();bindRecord()}
 else if(id==='dictionary'){root.innerHTML=dictionary();bindDictionary()}
 else if(ids.includes(id)&&id!=='rover'){
   if(Number.isInteger(w)&&w>0&&w<=8&&Number.isInteger(j)&&j>=1&&j<=7){
     root.innerHTML=lessonPage(id,w,j);bindLessonPage(id,w,j)
   }else{root.innerHTML=overview(id);bindOverview(id)}
 }else{root.innerHTML=homePage();bindHome()}
 document.title=root.querySelector('h1').innerText.replace(/\n/g,' ')+' · Robot Workshop'
 window.scrollTo(0,0);if(part==='project')$('project')?.scrollIntoView()
 return true
}
})();
