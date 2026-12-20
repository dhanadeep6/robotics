function firmwareTour(){
 return `<small>Code workshop · weeks 4–6</small><h1>Write the first conversation</h1>
 <p class="lead">Use a classic ESP32 with USB only. Start with an empty Arduino sketch, write one small feature at a time, then compare it with the downloadable version. Leave the motor supply disconnected for this entire workshop.</p>
 <div class="actions"><a class="btn primary" download href="FirstReply/FirstReply.ino">↓ FirstReply.ino</a><a class="btn" download href="Rover/Rover.ino">↓ Full Rover.ino</a><a href="#build-flash">IDE setup →</a></div>
 <div class="section pair"><div class="column">
 <div class="panel"><small>01 / Boot</small><h2>Print one line</h2>
 <p>Choose File → New Sketch. Save it as FirstReply. Replace the contents with these two functions. Verify, upload with USB alone, then open Serial Monitor at 115200 baud and press EN.</p>
 <pre>void setup() {
  Serial.begin(115200);
  Serial.println("Ready");
}

void loop() {
}</pre>
 <p><code>void</code> means the function returns no value. Braces enclose the function body. A semicolon ends a statement. The board runs setup once each time it starts, then calls loop repeatedly.</p>
 <p><b>Checkpoint</b> You should see one Ready line per reset. If it repeats continuously, check which function contains println and whether the board is rebooting.</p></div>
 <div class="panel"><small>02 / Listen</small><h2>Echo a character</h2>
 <p>Keep setup. Replace the empty loop with this one. Set the monitor to No line ending for this experiment, then send ABC.</p>
 <pre>void loop() {
  if (!Serial.available()) return;
  char incoming = Serial.read();
  Serial.write(incoming);
}</pre>
 <p><code>!</code> means logical negation. When no bytes are waiting, return ends this call to loop. A later call can read one byte. A <code>char</code> stores the incoming character. This version echoes each one and knows nothing about words.</p>
 <p><b>Checkpoint</b> ABC should return in the same order. Try one space. Now enable Newline and observe the line break.</p></div>
 <div class="panel"><small>03 / Remember</small><h2>Recognize a whole word</h2>
 <p>A variable created inside loop would disappear each time that call ends. Put the buffer above setup so it lives between calls. Append one character per pass. Process the word only when the newline arrives. The length guard prevents indefinitely growing a partial message.</p>
 <p>The completed example on the right adds <code>status</code> and an overflow flag. The flag stays set until the next newline, so a truncated input cannot be mistaken for a valid command.</p>
 <p><b>Your change</b> Add this branch immediately before the final fallback branch in the reply chain. Upload again. Then type name, NAME and a made-up word.</p>
 <pre>} else if (buffer == "name") {
  Serial.println("My name is Pico");</pre>
 <p>The following <code>} else {</code> closes the new branch. Use <code>==</code> for comparison. A single <code>=</code> assigns a value.</p></div>
 </div>
 <div class="column">
 <div class="panel"><small>04 / Trace the parser</small><h2>Step through one message</h2>
 <p>Enter up to 32 printable ASCII characters. The trace adds one newline, as Serial Monitor does. It models FirstReply before your edits.</p>
 <label>Input<input id="bytes" value="  HELLO " maxlength="32"></label>
 <div class="actions"><button id="byteNext" class="primary">Read one byte</button><button id="finishLine">Run to reply</button><button id="byteReset">Reset</button></div>
 <pre id="trace" aria-live="polite"></pre>
 <p class="muted">Try 25 letters. Notice why a newline is needed even after overflow. The contact is assumed open in this trace.</p></div>
 <div class="panel"><small>Reference implementation</small><pre style="max-height:none">${esc(starter)}</pre></div>
 <div class="panel"><small>05 / Sense</small><h3>Read a physical input</h3>
 <p>Start with no switch connected. The internal pull-up makes the input high and status should say open. Unplug USB before connecting the NC terminal to GPIO33 and COM to GND. Reconnect USB. Released should now say closed, pressed should say open.</p>
 <p>The expression <code>condition ? a : b</code> chooses a when true and b otherwise. Replace it with an if and else pair yourself. Confirm all three observations.</p></div>
 </div></div>
 <div class="section"><h2>Read the full controller in five passes</h2><p>Save your first sketch separately. The full Rover sketch replaces it on the board. Keep motor outputs disabled while reading and testing. Open each step for an experiment.</p></div>
 ${[
 ['1 · Find the constants','At the top of Rover.ino, identify ENABLE_MOTORS, PINS, CONTACT, DUTY and PULSE_MS. Match each GPIO to a wire. Why is changing a speed constant different from changing a time limit?','Duty controls the on fraction in every PWM cycle. Duration controls how many cycles are requested. Neither directly specifies centimetres.'],
 ['2 · Trace the text','Follow a newline in loop to command(line, false). Then trace server.arg("cmd") to command(..., true). Identify what both paths share and where USB movement is refused.','Both paths normalize words. The fromPhone flag restricts motion to the board page. The dry-run guard still applies to phone movement.'],
 ['3 · Follow the phone','Look for the PAGE string. The HTML creates buttons. JavaScript sends a ticket request and a word. The server uses a short-lived single-use value. Try status with the AA pack removed.','A fresh ticket reduces stale repeats. An acknowledgement describes program state, while a lost reply leaves the outcome uncertain.'],
 ['4 · Inspect timing','Find the subtraction millis() − begin. Why use an unsigned elapsed interval rather than comparing against begin + duration? Find the input check inside the loop.','Unsigned subtraction handles timer wrap over a short interval. Polling can end the pulse on an opening. No HTTP stop request is processed inside that loop.'],
 ['5 · Customize safely','Add a read-only name reply beside hello in command. Update help to include the new word. Leave pin setup, drive limits, dry mode and the contact guard unchanged. Recompile and verify using USB and the phone.','Run hello, name, an unknown word, status and a dry movement request. Confirm no movement. Restore the original file if a check fails.']
 ].map(([t,p,a])=>'<details><summary>'+t+'</summary><p>'+p+'</p><details><summary>Compare your explanation</summary>'+a+'</details></details>').join('')}
 <div class="actions"><a class="btn primary" href="#build-flash">Return to setup →</a><a href="#day-28">Day 28 conversation test</a></div>`
}
const starter="// Starter exercise for a classic ESP32. USB only. Leave motors disconnected.\nconstexpr int CONTACT = 33;  // NC to IO33, COM to GND\nString buffer;\nbool overflow = false;\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(CONTACT, INPUT_PULLUP);\n  Serial.println(\"Ready. Type hello or status, followed by newline.\");\n}\n\nvoid loop() {\n  if (!Serial.available()) return;\n  char incoming = Serial.read();\n  if (incoming != '\\n') {\n    if (buffer.length() < 24) buffer += incoming;\n    else overflow = true;\n    return;\n  }\n  buffer.trim();\n  buffer.toLowerCase();\n  if (overflow) {\n    Serial.println(\"Too long\");\n  } else if (buffer == \"hello\") {\n    Serial.println(\"Hello from my first robot!\");\n  } else if (buffer == \"status\") {\n    Serial.println(digitalRead(CONTACT) == HIGH ? \"Contact open\" : \"Contact closed\");\n  } else {\n    Serial.println(\"Try hello or status\");\n  }\n  buffer = \"\";\n  overflow = false;\n}";
function bindTour(){
 let index;
 function draw(){
  const input=$('bytes').value,chars=input+'\n',done=index>=chars.length;
  const buffer=input.slice(0,Math.min(24,index)),word=buffer.trim().toLowerCase();
  $('trace').textContent=['Byte '+index+' / '+chars.length,'Read      '+(index?JSON.stringify(chars[index-1]):'waiting'),'Buffer    '+JSON.stringify(buffer),'Overflow  '+(index>24&&input.length>24),'Reply     '+(done?(input.length>24?'Too long':word==='hello'?'Hello from my first robot!':word==='status'?'Contact open':'Try hello or status'):'awaiting LF'),done?'Buffer shown before clearing.':''].join('\n');
  $('byteNext').disabled=$('finishLine').disabled=done;
 }
 $('byteReset').onclick=$('bytes').oninput=()=>{index=0;draw()}
 $('byteNext').onclick=()=>{index++;draw()}
 $('finishLine').onclick=()=>{index=$('bytes').value.length+1;draw()}
 $('byteReset').click()
}
