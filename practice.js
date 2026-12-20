const practice=[
 ['Turn a speed pair into a path','steering(5, 19)','(12.0, 1.0)','One return value measures translation, the other rotation. In the simulator start from 5 and 19, then change both by +2. The centre speeds up while the difference stays fixed.','Set left to 8. What right speed in cm/s will produce 1 rad/s of positive yaw on a 14 cm track?',22,'Rearrange (right − left) / track = yaw.','Try zero track width and explain why the function refuses it. Then extend steering to take wheel RPM and diameter.'],
 ['Translate a signed drive command','bridge(145)','(145, 0, 2.5588…)','Take the positive part of the command for one input and of its negative for the other. The two cannot be positive together. The last number is a simple average drive estimate.','For duty −170 and a 4.5 V pack, what signed mean drive in volts does the ideal model give?',-3,'Multiply 4.5 by −170 / 255.','Compare the two input values for 145, 0 and −145. Find the matching direction selection in command() in the sketch.'],
 ['Check the turning envelope','sweep(12, 16, 8)','10.0','The axle lies halfway along this rectangle. Half the width and the longest fore-aft distance form the legs of a right triangle. Use the Pythagorean theorem for the radius.','For a 6 cm wide, 8 cm long body with the axle halfway along, what radius in cm covers a turn?',5,'Take the square root of 3² + 4².','Move the axle 2 cm toward the front and repeat. Include the wheels in your dimensions before choosing a test area.'],
 ['Build a byte from individual bits','uart(ord("A"))','[0, 1, 0, 0, 0, 0, 0, 1, 0, 1]','ord gives a character code. Right shift moves the desired bit to the lowest position. AND with 1 keeps only that position. The first and last bits are framing.','Ignoring framing, a received byte has only bit positions 0 and 6 set. What decimal value is it?',65,'Sum 2⁰ and 2⁶.','Add a decoder that checks the first and last levels before reconstructing the number. Compare a newline with the digit zero.'],
 ['Budget a round trip','ticket_valid(500, 200, 500)','False','The first and third numbers are network legs after ticket creation. The middle is client processing. Equality with the deadline fails. The real sketch also compares the token and clears it.','With two 450 ms legs, how many whole milliseconds of processing can you use at most?',299,'The largest accepted age in whole milliseconds is 1199.','Make a table of five delays. Include one case with an accepted command but lost acknowledgement. Never convert that case into an automatic retry.'],
 ['Bound a pulse','pulse(70, dry_run=False)','70','A guard returns early for dry mode. Otherwise the earliest of the contact time and the nominal pulse limit wins. The actual sketch also tests switch stability before driving.','With simulated drive enabled, how long is the nominal pulse in ms if contact opens after 230 ms?',180,'The pulse has its own time limit.','Test an already-open switch, an opening at 179 ms and a dry run. List two real-world effects absent from this function.'],
 ['Score a measurement','validate([3, 4, 3, 5, 5], [3, 5, 4])','(4, 0.6666…)','Compute the mean of the first list. Keep that prediction fixed. For each fresh trial take the magnitude of the error so overshoots and undershoots cannot cancel.','Predict 5 cm for two held-out runs of 3 and 8 cm. What is mean absolute error in cm?',2.5,'Average the absolute differences 2 and 3.','Replace the example with your own data and compare the median predictor with the mean. Do not fit new parameters to the held-out trials.'],
 ['Interpret a command sequence','mission(["hello", "forward", "left", "forward"])','(1.0, 1.0, 90.0)','Keep a position and a heading. A turn changes heading only. Each translation uses that heading. This practice program ends a batch on stop. The real phone interface sends only one command at a time.','Starting east, turn left, advance twice, then go back once. What is the final north coordinate in steps?',1,'After the left turn, increasing y is forward.','Implement a list of visited cells. Refuse an occupied target cell inside the simulator. Treat unknown commands as errors.']
];
function codeLab(w){
 const [name,example,output,idea,question,key,hint,stretch]=practice[w]
 return `<div class="panel"><small>Week ${w+1} · Python challenge</small><h3>${name}</h3>
 <p>${idea}</p><pre>python workbook.py ${w+1}\n\n# ${example}\n${output}</pre>
 <form id="solve"><label>${question}<input id="number" required type="number" step="any" placeholder="Your prediction"></label>
 <div class="actions"><button class="primary">Check answer</button><button type="button" id="hint">Hint</button></div></form>
 <p class="feedback" role="status" id="verdict"></p>
 <details><summary>Extend the code</summary>${stretch}</details>
 <p class="muted"><a download href="workbook.py">Download workbook.py</a> · Python 3.9+ · No extra packages. Open a terminal in the download folder. Run the command above, edit the example at the bottom of the file and rerun. Use <code>python workbook.py test</code> to check all eight functions.</p></div>`
}
function bindChallenge(w){
 const [,,,,,key,hint]=practice[w]
 $('hint').onclick=()=>$('verdict').textContent=hint
 $('solve').onsubmit=e=>{
   e.preventDefault()
   const correct=Math.abs($('number').valueAsNumber-key)<1e-6
   $('verdict').textContent=correct?'Correct. Change one input and test your reasoning in the workbook.':'Try again. '+hint
 }
}
