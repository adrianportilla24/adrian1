// Configura el WhatsApp que recibirá las confirmaciones: indicativo + número, solo dígitos.
const WHATSAPP_NUMBER = "3175521540";

const openButton = document.getElementById("openInvite");
openButton.addEventListener("click", () => {
  openButton.classList.add("opened");
  openButton.disabled = true;
  // El navegador permite iniciar audio después de esta primera interacción.
  document.dispatchEvent(new Event("start-background-music"));
  setTimeout(() => {
    document.getElementById("welcome").classList.add("hidden");
    document.getElementById("page").classList.remove("hidden");
    document.getElementById("page").classList.add("is-revealed");
    window.scrollTo({top:0,behavior:"smooth"});
  }, 850);
});

const eventDate = new Date("2026-12-12T17:00:00-05:00").getTime();
function updateCountdown(){
  const distance = eventDate - Date.now();
  if(distance <= 0){
    ["days","hours","minutes","seconds"].forEach(id=>document.getElementById(id).textContent="0");
    return;
  }
  document.getElementById("days").textContent=Math.floor(distance/86400000);
  document.getElementById("hours").textContent=String(Math.floor(distance%86400000/3600000)).padStart(2,"0");
  document.getElementById("minutes").textContent=String(Math.floor(distance%3600000/60000)).padStart(2,"0");
  document.getElementById("seconds").textContent=String(Math.floor(distance%60000/1000)).padStart(2,"0");
}
updateCountdown();setInterval(updateCountdown,1000);

let guests=1;
const output=document.getElementById("guestCount");
document.getElementById("minus").addEventListener("click",()=>{guests=Math.max(1,guests-1);output.textContent=guests;});
document.getElementById("plus").addEventListener("click",()=>{guests=Math.min(20,guests+1);output.textContent=guests;});
document.querySelectorAll('input[name="attendance"]').forEach(radio=>radio.addEventListener("change",()=>{
  const yes=document.querySelector('input[name="attendance"]:checked').value.startsWith("Sí");
  document.getElementById("minus").disabled=!yes;document.getElementById("plus").disabled=!yes;
  if(!yes){guests=0;output.textContent="0";}else if(guests===0){guests=1;output.textContent="1";}
}));
document.getElementById("rsvpForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=document.getElementById("guestName").value.trim();
  const attendance=document.querySelector('input[name="attendance"]:checked').value;
  const message=document.getElementById("message").value.trim();
  const lines=["Hola, confirmo mi respuesta para la Primera Comunión de Salomé.",`Nombre: ${name}`,`Respuesta: ${attendance}`,`Personas: ${attendance.startsWith("Sí")?guests:0}`,message?`Mensaje: ${message}`:""].filter(Boolean);
  document.getElementById("success").classList.remove("hidden");
  if(!/^\d{10,15}$/.test(WHATSAPP_NUMBER)){
    alert("Antes de publicar, configura el número de WhatsApp en script.js (variable WHATSAPP_NUMBER).");
    return;
  }
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\\n"))}`,"_blank","noopener");
});


// Música instrumental original: melodía suave de campanitas y piano.
// Se inicia únicamente cuando el invitado pulsa el control de música.
(() => {
  const button = document.getElementById("musicToggle");
  if (!button) return;

  const label = button.querySelector(".music-label");
  const notes = [
    392.00, 493.88, 587.33, 783.99,
    659.25, 587.33, 493.88, 440.00,
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.00, 783.99,
    659.25, 587.33, 493.88, 392.00
  ];
  let audioContext = null;
  let masterGain = null;
  let melodyTimer = null;
  let noteIndex = 0;
  let playing = false;

  function playTone(frequency, startTime, duration, volume, type) {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(volume, startTime + 0.045);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(envelope);
    envelope.connect(masterGain);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.03);
    oscillator.addEventListener("ended", () => {
      oscillator.disconnect();
      envelope.disconnect();
    }, { once: true });
  }

  function playNextNote() {
    if (!audioContext || !playing) return;
    const now = audioContext.currentTime;
    const frequency = notes[noteIndex % notes.length];
    playTone(frequency, now, 0.78, 0.20, "sine");
    playTone(frequency * 2, now + 0.025, 0.48, 0.035, "triangle");
    // Acompañamiento armónico muy sutil cada cuatro notas.
    if (noteIndex % 4 === 0) {
      playTone(frequency / 2, now, 1.05, 0.055, "sine");
    }
    noteIndex += 1;
  }

  async function startMusic() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      label.textContent = "Audio no disponible";
      return;
    }
    if (!audioContext) {
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.12;
      masterGain.connect(audioContext.destination);
    }
    if (audioContext.state === "suspended") await audioContext.resume();
    playing = true;
    button.classList.add("is-playing");
    button.setAttribute("aria-pressed", "true");
    button.setAttribute("aria-label", "Pausar música de fondo");
    label.textContent = "Pausar música";
    playNextNote();
    melodyTimer = window.setInterval(playNextNote, 620);
  }

  async function stopMusic() {
    playing = false;
    if (melodyTimer) {
      window.clearInterval(melodyTimer);
      melodyTimer = null;
    }
    if (audioContext && audioContext.state === "running") {
      await audioContext.suspend();
    }
    button.classList.remove("is-playing");
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", "Activar música de fondo");
    label.textContent = "Activar música";
  }

  // Inicio automático al abrir la invitación (primer gesto del visitante).
  // Los navegadores bloquean el audio audible antes de una interacción.
  document.addEventListener("start-background-music", () => {
    if (!playing) startMusic();
  });

  button.addEventListener("click", async () => {
    if (playing) await stopMusic();
    else await startMusic();
  });
})();
