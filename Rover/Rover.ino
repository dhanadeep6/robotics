// Pocket Rover | Arduino-ESP32 2.0.17 or 3.x, classic ESP32-WROOM-32
// Bench demonstration. Keep a physical motor-power switch within reach.
// Start with USB only. See the wiring and commissioning guide before enabling.
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include <esp_system.h>
#include <esp_arduino_version.h>

constexpr bool ENABLE_MOTORS = false;
constexpr int PINS[] = {25, 26, 27, 32};  // AIN1 AIN2 BIN1 BIN2
constexpr int CONTACT = 33;               // NC switch to GND, open stops
constexpr int DUTY = 145;
constexpr uint32_t PULSE_MS = 180;
WebServer server(80);
String key, ticket;
unsigned long issued;
bool ready = false;
unsigned long countPulses = 0;

const char PAGE[] PROGMEM = R"PAGE(<!doctype html><html lang=en>
<meta name=viewport content="width=device-width,initial-scale=1"><title>Pocket Rover</title>
<style>body{background:#102727;color:#fff;font:18px system-ui;margin:8vh auto;width:min(90%,440px)}
button,input{font:inherit;padding:14px 6px;background:#c5efcb;color:#152728;border:0;border-radius:10px;margin:4px}
form{display:flex}form input{flex:1;min-width:0;background:white}label{display:flex;align-items:center;gap:8px;padding:10px 0}#voice{width:20px;height:20px;accent-color:#ff9d76}#pad{display:grid;grid-template-columns:repeat(3,1fr)}p{line-height:1.5}output{overflow-wrap:anywhere;display:block;padding:16px;background:#204040;min-height:55px;border-radius:12px}
button:disabled{opacity:.55}</style>
<h1>Pocket Rover</h1><p>One tap requests one 180 ms step. Wait for the reply. Use the physical power switch to interrupt movement.</p>
<output id="reply" aria-live=polite>Ask for status before testing.</output>
<div id="pad"><span></span><button>forward</button><span></span><button>left</button><button style="background:#ff9d76">stop</button><button>right</button><button>hello</button><button>back</button><button>status</button></div>
<form><input aria-label="command" placeholder="Type help" maxlength=16><button>Send</button></form>
<label><input id="voice" type="checkbox"> Read replies aloud</label><p id="voiceHint"></p>
<script>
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
document.getElementById('voice').onchange=e=>{
  if(e.target.checked)speak("Voice on.");
  else if(window.speechSynthesis)window.speechSynthesis.cancel()
}
const reply=document.querySelector('output'), input=document.querySelector('form input');
let busy=false;
async function post(path,fields){
  const r=await fetch(path,{method:'POST',headers:{'X-Rover':'step'},body:new URLSearchParams(fields),signal:AbortSignal.timeout(4000)});
  if(!r.ok)throw Error();
  return r.text()
}
async function send(cmd){
 if(busy)return;
 busy=true;
 document.querySelectorAll('button').forEach(b=>b.disabled=true);
 reply.textContent='Requesting…';
 try{
   const ticket=await post('/ticket',{});
   reply.textContent=await post('/say',{cmd,ticket});speak(reply.textContent)
 }catch(e){reply.textContent='No confirmed reply. Cut motor power and check the link. Do not auto-retry.'}
 finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
document.querySelectorAll('#pad button').forEach(b=>b.onclick=()=>send(b.textContent));
document.querySelector('form').onsubmit=e=>{e.preventDefault();send(input.value);input.value=''};
</script></html>)PAGE";

bool blocked() { return digitalRead(CONTACT) == HIGH; }
void pwm(int channel, int value) {
  if (!ENABLE_MOTORS || !ready) return;
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(PINS[channel], value);
#else
  ledcWrite(channel, value);
#endif
}
void coast() {
  for(int i=0;i<4;i++) pwm(i,0);
}

String command(String word, bool fromPhone) {
  coast();
  word.trim();
  word.toLowerCase();
  if (word=="hello") return "Hello! I'm Pocket Rover. Try status.";
  if (word=="help") return "hello status help stop | phone only: forward back left right";
  if (word=="status") {
    String mode = !ENABLE_MOTORS ? "DRY RUN" : ready ? "LIVE" : "PWM ERROR";
    return mode + (blocked() ? " | contact open" : " | contact closed") +
       " | pulses " + String(countPulses) + " | uptime " + String(millis()/1000) + " s";
  }
  if (word=="stop") return "Coasting. Power switch interrupts an active pulse.";
  if (word!="forward" && word!="back" && word!="left" && word!="right")
    return "Unknown command. Try help.";
  if (!fromPhone) return "Use the local phone page for steps.";
  if (!ENABLE_MOTORS) return "DRY RUN | " + word + " | outputs off";
  if (!ready || blocked()) return "Blocked. Check PWM and NC contact.";
  for(int i=0;i<25;i++){
    if(blocked()) return "Contact unstable. Check the switch.";
    delay(1);
  }
  int left = (word=="left" || word=="back") ? 1 : 0;
  int right = (word=="right" || word=="back") ? 3 : 2;
  // No network or serial calls in the pulse. STOP cannot preempt it.
  uint32_t begin = millis();
  pwm(left,DUTY);
  pwm(right,DUTY);
  bool hit=false;
  while (uint32_t(millis()-begin)<PULSE_MS) {
    if(blocked()) {hit=true;break;}
    delay(1);
  }
  coast();
  countPulses++;
  return hit ? "Contact opened. Inspect before next step." : "Pulse ended | " + word + " | coasting";
}

String randomHex() {
  char s[17];
  snprintf(s, sizeof(s), "%08lx%08lx", (unsigned long)esp_random(), (unsigned long)esp_random());
  return String(s);
}
bool localPage() {
  if(server.hostHeader()==WiFi.softAPIP().toString() && server.header("X-Rover")=="step") return true;
  server.send(403,"text/plain","Use the local IP page");
  return false;
}
void setup(){
  Serial.begin(115200);
  pinMode(CONTACT, INPUT_PULLUP);
  bool ok=true;
  for(int i=0;i<4;i++){
    pinMode(PINS[i], OUTPUT);
    digitalWrite(PINS[i],LOW);
    if(!ENABLE_MOTORS) continue;
#if ESP_ARDUINO_VERSION_MAJOR >= 3
    if(!ledcAttach(PINS[i],1000,8)) ok=false;
#else
    if(!ledcSetup(i,1000,8)) ok=false;
    ledcAttachPin(PINS[i],i);
#endif
  }
  ready=ok;
  coast();
  WiFi.mode(WIFI_AP);
  // Persist the first generated key so a USB power bank also works.
  Preferences prefs;
  if(!prefs.begin("pocket",false)) {Serial.println("Storage failed");return;}
  key=prefs.getString("apkey","");
  if(key.length()!=16){
    key=randomHex();
    if(!prefs.putString("apkey",key)){Serial.println("Key save failed");prefs.end();return;}
  }
  prefs.end();
  if(!WiFi.softAP("Pocket-Rover",key.c_str(),1,false,1)){
    Serial.println("AP failed. Leave motor supply off.");
    return;
  }
  Serial.print("Pocket-Rover password: "); Serial.println(key);
  Serial.print("Open http://"); Serial.println(WiFi.softAPIP());
  const char *headers[]={"X-Rover"};
  server.collectHeaders(headers,1);
  server.on("/",HTTP_GET,[](){
    server.sendHeader("Cache-Control","no-store");
    server.sendHeader("X-Frame-Options","DENY");
    server.send_P(200,"text/html",PAGE);
  });
  server.on("/ticket",HTTP_POST,[](){
    if(!localPage()) return;
    ticket=randomHex(); issued=millis();
    server.send(200,"text/plain",ticket);
  });
  server.on("/say",HTTP_POST,[](){
    if(!localPage()) return;
    bool valid=ticket.length() && server.arg("ticket")==ticket && uint32_t(millis()-issued)<1200;
    ticket="";
    if(!valid){server.send(409,"text/plain","Expired");return;}
    server.send(200,"text/plain",command(server.arg("cmd"),true));
  });
  server.begin();
}
void loop(){
  server.handleClient();
  static String line;
  static bool overflow=false;
  if(Serial.available()){
    char ch=Serial.read();
    if(ch=='\n'){
      Serial.println(overflow ? String("Too long") : command(line,false));
      line="";overflow=false;
    } else if(line.length()<24) line+=ch;
    else overflow=true;
  }
}
