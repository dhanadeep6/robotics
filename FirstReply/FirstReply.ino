// Starter exercise for a classic ESP32. USB only. Leave motors disconnected.
constexpr int CONTACT = 33;  // NC to IO33, COM to GND
String buffer;
bool overflow = false;

void setup() {
  Serial.begin(115200);
  pinMode(CONTACT, INPUT_PULLUP);
  Serial.println("Ready. Type hello or status, followed by newline.");
}

void loop() {
  if (!Serial.available()) return;
  char incoming = Serial.read();
  if (incoming != '\n') {
    if (buffer.length() < 24) buffer += incoming;
    else overflow = true;
    return;
  }
  buffer.trim();
  buffer.toLowerCase();
  if (overflow) {
    Serial.println("Too long");
  } else if (buffer == "hello") {
    Serial.println("Hello from my first robot!");
  } else if (buffer == "status") {
    Serial.println(digitalRead(CONTACT) == HIGH ? "Contact open" : "Contact closed");
  } else {
    Serial.println("Try hello or status");
  }
  buffer = "";
  overflow = false;
}
