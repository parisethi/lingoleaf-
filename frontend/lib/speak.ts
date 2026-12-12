// Text-to-speech using the browser's built-in voice
export function soundOn() {
  try { return localStorage.getItem("sound") !== "off"; } catch { return true; }
}

export function saveSound(on: boolean) {
  try { localStorage.setItem("sound", on ? "on" : "off"); } catch {}
}

export function speak(text: string) {
  if (!soundOn() || !("speechSynthesis" in window)) return;
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "es-ES";
  voice.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(voice);
}
