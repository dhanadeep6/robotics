const parts=[
 ['ESP32 DevKit V1 · 30-pin WROOM-32',1,349,'https://edigitronix.com/p/esp32-devkit-v1-wifi-bluetooth-board'],
 ['USB data cable · check socket',1,0],
 ['DRV8833 dual carrier',1,75,'https://www.flyrobo.in/drv8833-2-channel-dc-motor-driver-module'],
 ['BO 3–6 V motor + 65 mm tyre¹',2,89,'https://www.flyrobo.in/dc_3_6v_bo_gear_motor_with_plastic_tire_wheel_for_arduino'],
 ['3 × AA holder',1,26,'https://www.flyrobo.in/3-x-1.5v-aa-battery-holder-without-cover'],
 ['Fresh alkaline AA cells',3,18],
 ['DC-rated motor disconnect switch',1,35],
 ['SPDT lever microswitch · NC contact',1,25],
 ['Wire, connectors, caps, ties & insulation',1,110],
 ['Reused rigid deck + smooth skid',1,0],
 ['USB power bank for untethered use',1,0],
 ['Tools, shipping and extras',1,0]
];
const gates=[
 'I checked running and stall currents at the maximum pack voltage against the actual board, leads, pack and switch ratings.',
 'I checked the actual pin labels, sleep configuration, input defaults, supply polarity and insulation with power isolated.',
 'I verified USB-only dry mode, phone replies and the switch reading closed, open and disconnected correctly.',
 'I can reach the mechanical power switch. Wheels are supported clear of the surface and cables. The work area is clear.',
 'I tested each side separately, verified direction and the contact response, and confirmed no motion at startup.',
 'I tested both wheels raised, then a single step on an empty level floor. I observed the physical stop and recorded the result.'
]
function money(n){return '₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2})}
function estimate(last=parts.length){
 return parts.slice(0,last).reduce((sum,[name,n,v],i)=>sum+(state.owned[i]?0:n*(state.price[i]??v)),0)
}
function build(){
 return `<span class="tag">Hardware handbook / classic ESP32</span><h1>Build your Pocket Rover</h1>
 <p class="lead">Start with a laptop. Add an ESP32 for real messages, then wheels when you can verify the power system. The base robot understands eight words. It can report its switch state and take one short step at a time.</p>
 <div class="bar noprint"><a href="#build-parts">Parts</a><a href="#build-frame">Chassis</a><a href="#build-wire">Wiring</a><a href="#build-flash">Firmware</a><a href="#code">Code workshop</a><a href="#build-test">Test order</a><a href="#build-fix">Troubleshoot</a><button id="print">Print / save PDF</button></div>
 <div class="split"><div class="column">
 <div class="panel" id="parts"><small>01 / Plan your spend</small><h2>Parts calculator</h2>
 <p>Tick what you already own. Replace the unit prices with local quotes. Linked prices are example Indian listings. Other entries are planning allowances. A zero assumes reuse or borrowing.</p>
 <table><thead><tr><th>Own</th><th>Part</th><th>Qty</th><th>₹ each</th></tr></thead><tbody>${parts.map(([name,n,v,url],i)=>`<tr><td><input aria-label="Already own ${name}" type="checkbox" data-own="${i}" ${state.owned[i]?'checked':''}></td><td>${url?link(url,name):name}<small>${url?'Price example':v?'Estimate':'Reuse / enter cost'}</small></td><td>${n}</td><td><input type="number" aria-label="Unit cost for ${name}" min="0" max="1000000" step="any" data-price="${i}" value="${state.price[i]??v}"></td></tr>`).join('')}</tbody></table>
 <div class="row section"><div><small>Board + cable</small><div class="price" id="boardCost"></div></div><div><small>Whole build</small><div class="price" id="cost"></div></div></div>
 <p class="muted">Board subtotal excludes shipping. The simulator is free. Reuse a known good USB data cable and borrow a multimeter. For a bench test you can power the ESP32 by laptop USB with the wheels raised. Use a secured USB power bank for untethered driving. Check that it stays on at light load.</p>
 <p class="muted">Tools to arrange locally include a ruler, marker, cutting mat, cutters, insulated wire, multimeter, small screwdriver and, for bare boards, soldering tools or a shop that can fit leads. Use a prewired kit if you lack soldering experience.</p>
 </div>
 <div class="panel" id="frame"><small>02 / Mechanical assembly</small><h2>From a flat sheet to a chassis</h2>
 <p>Mock up a 110 × 150 mm deck with stiff double-layer cardboard or scrap nonconductive plastic. Adapt the dimensions to the shaft length and actual boards. Print the full-size layout at 100% and measure the scale bar before using it.</p>
 <a class="btn" href="deck.svg" target="_blank">Open printable deck plan ↗</a>
 <ol><li>Mark the nose and an axle line about 55 mm behind it. Place both gearboxes under the deck with the shafts pointing out. Position the wheels before marking tie slots. Leave at least a few millimetres of tyre clearance.</li>
 <li>Remove the electronics and cells for cutting. Secure the motors with ties around their housings, keeping output shafts clear. Check parallel wheels. Measure centre-to-centre track width. The lab assumes 14 cm.</li>
 <li>Fit a rounded skid near the rear centre. Adjust height until level. Place the AA pack low near the axle and the controller on insulated supports. Secure the USB bank. Recheck balance with all parts onboard.</li>
 <li>Mount the normally closed lever switch at the front so a light paper tab can open it before the chassis touches a test card. It senses only a narrow area. Keep fingers clear of wheels. Place the supply switch on top within reach.</li>
 <li>Route short paired motor wires away from logic leads. Leave slack at the USB connector, anchor cables and insulate all joints. Never leave exposed battery leads loose.</li></ol>
 <a href="#day-15">Explore the exploded assembly →</a></div>
 </div>
 <div class="column">
 <div class="panel warn"><h3>¹ Check before ordering motors</h3>
 <p>The ₹89 motor and tyre example lists 100–120 mA without a stall figure. The ₹75 module listing alone cannot establish that this combination is safe. Get data for your exact parts or stay in dry run. These are price references, not a tested kit.</p>
 <p>Ask for continuous and startup or stall current per motor at the highest fresh pack voltage. Use a carrier with documented current and thermal ratings for <b>both</b> channels in use. For a beginner, select motors whose worst-case stall current is below each channel’s continuous rating with margin. Check the pack, leads and switch against the sum. Never deliberately stall the motor.</p>
 <p>${link('https://www.ti.com/product/DRV8833','TI’s DRV8833 ratings')} differ by package. At 5 V and 25 °C, PW is 0.5 A RMS per bridge versus 1.5 A for PWP and RTY. Board cooling can reduce this. The advertised 2 A peak is temporary.</p></div>
 <div class="panel"><h3>A documented alternative</h3><p>For a comparison with published data, see the ${link('https://www.pololu.com/product/992','low-power 6 V 100:1 motor')} rated at an extrapolated 0.36 A stall at 6 V, the ${link('https://www.pololu.com/product/2130','Pololu DRV8833 carrier')} and ${link('https://www.pololu.com/product/1090','42 mm wheels for 3 mm D shafts')}. This option changes the mounting, cost, skid height and calibration. Use two motors, a pair of wheels and matching brackets. Confirm torque under the actual load at the lower pack voltage before building.</p>
 <p>To spend less, ask a local robotics shop for equivalent documented low-current gearmotors. Spend on reliable wiring and the disconnect before adding sensors.</p></div>
 <div class="panel"><h3>Three useful finish lines</h3>
 <p><b>₹0 · Simulated.</b> Model two-wheel motion and diagnose a lost reply in your browser.</p>
 <p><b>Board only.</b> Type commands through USB and talk to the ESP32 through its own phone page. Leave the motor driver out.</p>
 <p><b>Physical rover.</b> Add motors, power isolation and the contact. Demonstrate a controlled step and record actual travel. No app subscription, camera or cloud API is required.</p>
 <a href="#control">Try the sandbox →</a></div>
 </div></div>
 <div class="section" id="wireBlock"><small>03 / Wiring</small><h2>Trace the signal paths</h2></div>
 <div class="split"><div class="panel">
 <label>Highlight a circuit<select id="path"><option value="all">All connections</option><option value="ctrl">Motor control</option><option value="power">Power and common return</option><option value="switch">Contact switch</option></select></label>
 ${diagram()}<p class="muted">Functional diagram. Use the labels on your specific carrier. Solid dots indicate connections. Crossings without dots are separate. The physical switch interrupts the battery positive line.</p>
 <a href="wiring.svg" target="_blank">Open full wiring diagram ↗</a></div>
 <div class="panel"><h3>Pin-by-pin checklist</h3>
 <table><thead><tr><th>From</th><th>To</th></tr></thead><tbody>
 ${[['USB source','ESP32 USB connector only'],['GPIO25 / 26','AIN1 / AIN2 respectively'],['GPIO27 / 32','BIN1 / BIN2 respectively'],['AOUT1 + AOUT2','Left motor’s two leads'],['BOUT1 + BOUT2','Right motor’s two leads'],['GPIO33','NC on contact switch'],['ESP32 GND','COM on switch and driver GND'],['AA holder −','Driver GND (common return)'],['AA holder +','Rated mechanical switch, then VM / VIN on driver']].map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')}
 </tbody></table>
 <p><b>Sleep pin.</b> Use a carrier that has nSLEEP pulled high onboard, or follow its documentation to enable it at a compatible logic level. Do not guess the function of an unlabeled pad. Verify all four control inputs default low at reset.</p></div></div>
 <div class="panel warn section"><h3>Before you apply power</h3><p>Use three matching fresh 1.5 V alkaline AAs with correct polarity. Use a proper insulated holder and a suitably rated switched lead. Remove cells for wiring and storage. Never recharge primary cells, mix old and new cells, or short the pack. Do not use loose lithium cells for this build. Disconnect USB and motor power before changing connections.</p>
 <p>Never join the positive AA rail to the ESP32, power motors from GPIO or route motor current through a solderless logic breadboard. Use a carrier with its required local capacitors fitted. Follow its datasheet for additional bulk capacitance near VM, voltage rating and polarity. Use a common ground at the driver and keep motor current out of the logic return. If anything heats, smells unusual or moves unexpectedly, isolate both supplies and inspect before continuing.</p></div>
 <div class="section" id="flash"><small>04 / Firmware</small><h2>Turn the board into a local server</h2></div>
 <div class="pair"><div class="panel"><h3>First upload · USB only</h3><p>New to microcontrollers? Start with the <a href="#code">USB-only code workshop</a> to write a smaller program first. Return here for the complete phone controller.</p>
 <p><a class="btn primary" download href="Rover/Rover.ino">↓ Download Rover.ino</a></p>
 <ol><li>Install ${link('https://www.arduino.cc/en/software/','Arduino IDE')}. In Preferences add the stable ESP32 Boards Manager URL from ${link('https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html','Espressif’s setup guide')}. In Boards Manager install <b>esp32 by Espressif Systems</b>. The PlatformIO project pins an Arduino 2.0.17 build. The sketch also has a 3.x PWM branch.</li>
 <li>Put Rover.ino inside a folder named Rover. Open it in the IDE. Leave <code>ENABLE_MOTORS = false</code>. Choose <b>ESP32 Dev Module</b> for this classic generic WROOM-32 board. Other chips such as C3 or S3 need different pin mapping.</li>
 <li>Connect only the board using USB data. Select its port. Verify then upload. If the IDE stays on Connecting, follow the board guide for BOOT. Never flash with motor power attached.</li>
 <li>Open Serial Monitor at <b>115200</b> baud with <b>Newline</b>. Press EN to restart. The serial console prints a generated password and local address. The password persists in board storage. Keep both your console capture and password private. Type <code>hello</code>, <code>help</code> and <code>status</code>.</li></ol>
 <p>Prefer PlatformIO? Open the repository folder and run <code>pio run</code> to compile, then <code>pio run -t upload</code> only with the intended USB board connected.</p></div>
 <div class="panel"><h3>Connect your phone</h3>
 <ol><li>Save this guide first. Join <b>Pocket-Rover</b> with the key printed on USB. Only one station can join. Stay on the network despite the no-internet notice.</li>
 <li>Use a current browser to open the printed numeric address beginning with <code>http://</code>. The real controls come from the board. The public site never connects to the motors.</li>
 <li>Send <code>status</code>. Expect DRY RUN, contact open if nothing is connected, and zero pulses. Type <code>forward</code> to check the reply with outputs disabled. A phone button sends one request pair per tap. Enable <b>Read replies aloud</b> to use a local English speech voice on a compatible phone. The phone handles speech. No microphone, cloud API or robot speaker is needed. Text remains available if speech is unsupported.</li>
 <li>Disconnect USB to wire COM and NC. Reconnect USB and check that pressing the switch changes closed to open. With switches disconnected the input must also read open.</li></ol>
 <p><b>Keep it local.</b> The board accepts commands from its access point. It does not require a home Wi-Fi password. HTTP is unencrypted at the application layer. Do not bridge, expose or port-forward the controller. Power down after use. A reset prints the stored password again.</p>
 <a href="#control">Practise the commands →</a></div></div>
 <div class="section" id="test"><small>05 / Commissioning</small><h2>Prove one thing at a time</h2></div>
 <div class="pair"><div class="panel"><h3>Physical checks only</h3><p>These boxes record your own inspections. They have no effect on firmware. Keep motor power off until the first four checks pass.</p>
 ${gates.map((s,i)=>`<label class="check"><input type="checkbox" data-gate="${i}" ${state.gates[i]?'checked':''}>${i+1}. ${s}</label>`).join('')}
 <p id="gateCount" class="muted"></p></div>
 <div class="panel"><h3>Move deliberately</h3>
 <p><b>1. Dry test.</b> With all supplies removed, connect the driver and only one motor. Keep the AA holder empty. Confirm all control outputs stay low at boot with a meter. Test the phone with the switch open and closed in dry mode.</p>
 <p><b>2. Local change.</b> Only after checks 1–4, set <code>ENABLE_MOTORS = true</code> in a private copy. Flash with motor supply disconnected. Secure the chassis on a stand. Confirm LIVE and verify contact state. A powered output without the motor supply cannot prove the wheel works.</p>
 <p><b>3. Raised test.</b> With the disconnect off, insert matching cells correctly. Start with the contact held open by a paper tab. Turn on motor power and request one step. It must refuse. If it moves, disconnect immediately. Release the tab, verify closed and request a single step. Switch off and disconnect both supplies before changing wiring. Repeat for the other channel, then both.</p>
 <p><b>4. Floor test.</b> After the raised test, secure the USB bank and clear a level floor. Keep the physical switch accessible. Try one step, wait for rest and inspect. A pulse is nominally 180 ms with 145/255 duty. The phone stop command waits for the handler. Contact opening is polled and wheels coast afterward. No people, slopes, stairs or unattended driving.</p></div></div>
 <div class="section" id="fix"><small>06 / Diagnose</small><h2>Start with the symptom</h2></div>
 ${[
 ['No serial port','Remove motor power. Compare the port list before and after connection. Try a known USB data cable. Check the USB bridge label and use its manufacturer’s driver if necessary. Close other serial monitors before upload.'],
 ['Garbled text or no reply','Select 115200 baud and Newline. Press EN, then type hello. Verify the port belongs to this board. USB motion words are intentionally refused.'],
 ['Phone reverts to mobile data','Choose stay connected without internet. Use the printed numeric HTTP address. Close another connected client. If the board lost power, inspect the bank and reconnect.'],
 ['The board says blocked','With the motor supply off check status. With all supplies removed confirm COM and NC, continuity at rest and an open circuit on press. Verify GPIO33. Do not bypass the contact.'],
 ['Wheels stay still','Verify the mode and contact first. A completed reply does not confirm rotation. Disconnect power and inspect VM polarity, ground, carrier enable, pin labels and free clearance. Recheck ratings before another test. Never keep pulsing a jammed wheel.'],
 ['It spins instead of moving straight','Power down both supplies. Swap the output leads of only the reversed motor. Repeat raised-wheel testing one side at a time.'],
 ['Reset, heat or a lost reply','Cut motor power. Do not repeat a movement just because the reply was lost. Check for a jam or shorts with supplies disconnected. Recheck current ratings, wire routing, decoupling and supply stability. Return to USB dry mode.']
 ].map(([s,a])=>'<details><summary>'+s+'</summary>'+a+'</details>').join('')}
 <div class="section"><h2>Optional laptop vision lab</h2><p>Use a still photo taken square to the surface with a reference ruler and two position marks in the same plane. Install OpenCV in a separate Python environment. Run <code>python measure.py photo.jpg 20</code> if the reference spans 20 cm. Click both reference ends, then both travel marks. Press R to reset or Esc to quit.</p><a class="btn" href="measure.py" download>↓ Download measure.py</a> <a href="#references">Technical references →</a></div>`
}
function bindBuild(){
 function totals(){
   $('boardCost').textContent=money(estimate(2));$('cost').textContent=money(estimate());
   $('gateCount').textContent=gates.filter((v,i)=>state.gates[i]).length+' / 6 checks reported';save()
 }
 document.querySelectorAll('[data-own]').forEach(el=>el.onchange=()=>{state.owned[el.dataset.own]=el.checked;totals()})
 document.querySelectorAll('[data-price]').forEach(el=>el.oninput=()=>{if(el.value!==''&&el.validity.valid){state.price[el.dataset.price]=Number(el.value);totals()}})
 document.querySelectorAll('[data-gate]').forEach(el=>el.onchange=()=>{state.gates[el.dataset.gate]=el.checked;totals()})
 $('path').onchange=()=>document.querySelectorAll('[data-net]').forEach(el=>el.classList.toggle('muteline',$('path').value!=='all'&&el.dataset.net!==$('path').value))
 $('print').onclick=()=>window.print();totals()
}
function diagram(){return `<svg id="wire" xmlns="http://www.w3.org/2000/svg" width="680" height="590" viewBox="0 0 680 590" role="img" aria-label="ESP32 controls a DRV8833 with four GPIOs. Switched AA supply goes only to VM. GPIO33 connects to a normally closed switch to ground.">
<rect width="680" height="590" rx="16" fill="#f8faf6"/>
<g font-family="Consolas, monospace" font-size="19" fill="#122f34">
<g fill="#dfede4" stroke="#40705b" stroke-width="2"><rect x="20" y="112" width="180" height="295" rx="15"/><rect x="308" y="112" width="204" height="295" rx="15"/></g>
<text x="39" y="148" font-size="24" font-weight="bold">ESP32</text><text x="325" y="148" font-size="24" font-weight="bold">DRV8833</text>
<g data-net="ctrl" fill="#136a5b">
<g transform="translate(0 190)"><text x="115" y="6">IO25</text><path d="M200 0H308 M512 0H612" stroke="#138474" stroke-width="4"/><text x="322" y="6">AIN1</text><text x="427" y="6">AOUT1</text></g><g transform="translate(0 230)"><text x="115" y="6">IO26</text><path d="M200 0H308 M512 0H612" stroke="#138474" stroke-width="4"/><text x="322" y="6">AIN2</text><text x="427" y="6">AOUT2</text></g><g transform="translate(0 270)"><text x="115" y="6">IO27</text><path d="M200 0H308 M512 0H612" stroke="#138474" stroke-width="4"/><text x="322" y="6">BIN1</text><text x="427" y="6">BOUT1</text></g><g transform="translate(0 310)"><text x="115" y="6">IO32</text><path d="M200 0H308 M512 0H612" stroke="#138474" stroke-width="4"/><text x="322" y="6">BIN2</text><text x="427" y="6">BOUT2</text></g>
<g transform="translate(612 210)"><path d="M0 -20V20" stroke="#138474" stroke-width="4"/><circle r="32" fill="#10383a"/><text y="6" text-anchor="middle" fill="white">L</text></g><g transform="translate(612 290)"><path d="M0 -20V20" stroke="#138474" stroke-width="4"/><circle r="32" fill="#10383a"/><text y="6" text-anchor="middle" fill="white">R</text></g></g>
<g data-net="power">
<path d="M94 112V60H26" fill="none" stroke="#4f6db1" stroke-width="5"/><text x="23" y="45">USB</text>
<text x="413" y="64">3 × AA</text><text x="357" y="65">+</text><text x="536" y="67">−</text>
<path d="M372 53H339 M339 53L293 29 M289 53H270V350H308" stroke-width="4" fill="none" stroke="#c34924"/>
<circle cx="339" cy="53" r="5" fill="#c34924"/><circle cx="289" cy="53" r="5" fill="#c34924"/><text x="136" y="86">VM switch</text>
<text x="325" y="356">VM</text><text x="322" y="390">GND</text><text x="120" y="390">GND</text>
<path d="M200 384H243H308 M243 384V540H666V60H555" stroke="#122f34" stroke-width="4" fill="none"/><circle cx="243" cy="384" r="6"/><text x="332" y="569">Common return</text></g>
<g data-net="switch" fill="#724594"><text x="37" y="387">IO33</text><path d="M60 407V486H135L187 486H212V540H243" fill="none" stroke="#724594" stroke-width="4"/>
<circle cx="135" cy="486" r="6"/><circle cx="187" cy="486" r="6"/><circle cx="243" cy="540" r="6" fill="#122f34"/><text x="115" y="467">NC</text><text x="173" y="467">COM</text><text x="280" y="487">Closed at rest</text></g>
</g></svg>`}
