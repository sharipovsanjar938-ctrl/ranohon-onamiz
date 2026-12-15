const opening = document.querySelector("#opening");
const openButton = document.querySelector("#openButton");
const mainContent = document.querySelector("#mainContent");
const musicButton = document.querySelector("#musicButton");
const musicStatus = document.querySelector("#musicStatus");
const petalField = document.querySelector("#petalField");
const particleField = document.querySelector("#particleField");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const musicPreferenceKey = "onajonim-music-preference";
const musicVolume = 0.35;

let audioContext = null;
let masterGain = null;
let musicTimer = null;
let isPlaying = false;
let step = 0;
let musicPreference = null;

openButton.addEventListener("click", () => {
  opening.classList.add("is-open");
  opening.setAttribute("aria-hidden", "true");
  mainContent.inert = false;
  mainContent.setAttribute("aria-hidden", "false");
  window.setTimeout(() => {
    mainContent.classList.add("is-visible");
  }, 120);
});

function createAtmosphere() {
  if (reducedMotion) return;

  for (let index = 0; index < 17; index += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.setProperty("--left", `${Math.random() * 100}%`);
    petal.style.setProperty("--size", `${8 + Math.random() * 10}px`);
    petal.style.setProperty("--opacity", `${0.16 + Math.random() * 0.22}`);
    petal.style.setProperty("--duration", `${16 + Math.random() * 15}s`);
    petal.style.setProperty("--delay", `${-Math.random() * 25}s`);
    petal.style.setProperty("--drift", `${-105 + Math.random() * 210}px`);
    petalField.appendChild(petal);
  }

  for (let index = 0; index < 21; index += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.setProperty("--left", `${Math.random() * 100}%`);
    particle.style.setProperty("--top", `${Math.random() * 100}%`);
    particle.style.setProperty("--size", `${1 + Math.random() * 2}px`);
    particle.style.setProperty("--duration", `${3 + Math.random() * 5}s`);
    particle.style.setProperty("--delay", `${-Math.random() * 8}s`);
    particleField.appendChild(particle);
  }
}

function setMusicState(playing, message) {
  isPlaying = playing;
  musicButton.classList.toggle("is-playing", playing);
  musicButton.setAttribute("aria-pressed", String(playing));
  musicButton.setAttribute("aria-label", playing ? "Mayin kuyni to‘xtatish" : "Mayin kuy tinglash");
  musicButton.querySelector(".music-button__label").textContent = playing ? "Pauza" : "Mayin kuy";
  musicStatus.textContent = message;
}

function playPianoNote(frequency, startTime, duration, volume) {
  const voice = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(2600, startTime);
  filter.Q.setValueAtTime(0.7, startTime);
  voice.gain.setValueAtTime(0.0001, startTime);
  voice.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
  voice.gain.exponentialRampToValueAtTime(volume * 0.3, startTime + Math.min(0.28, duration * 0.35));
  voice.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  filter.connect(voice);
  voice.connect(masterGain);

  [[1, 1], [2, 0.26], [3, 0.1], [4, 0.035]].forEach(([harmonic, level]) => {
    const oscillator = audioContext.createOscillator();
    const partial = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency * harmonic, startTime);
    partial.gain.setValueAtTime(level, startTime);
    oscillator.connect(partial);
    partial.connect(filter);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  });
}

function playNote() {
  if (!isPlaying || !audioContext || !masterGain) return;

  const melody = [392, 329.63, 261.63, 329.63, 392, 349.23, 329.63, 293.66, 329.63, 392, 440, 392, 349.23, 329.63, 293.66, 261.63];
  const chords = [
    [130.81, 196],
    [98, 146.83],
    [110, 164.81],
    [87.31, 130.81]
  ];
  const now = audioContext.currentTime;

  try {
    playPianoNote(melody[step % melody.length], now, 1.3, 0.24);

    if (step % 4 === 0) {
      chords[(step / 4) % chords.length].forEach((frequency) => {
        playPianoNote(frequency, now, 2.9, 0.12);
      });
    }

    step += 1;
  } catch (error) {
    stopMusic();
    musicStatus.textContent = "Kuy ijro etilmadi. Iltimos, sahifani qayta ochib ko‘ring.";
    console.error("Could not play the background music.", error);
  }
}

async function startMusic() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    musicStatus.textContent = "Bu brauzerda kuy ijro etish imkoniyati mavjud emas.";
    return;
  }

  try {
    audioContext = audioContext || new AudioContextConstructor();
    if (audioContext.state === "suspended") await audioContext.resume();

    if (audioContext.state !== "running") {
      musicStatus.textContent = "Kuy brauzer ruxsat bergach boshlanadi. Sahifaga bir marta bosing.";
      return;
    }

    if (isPlaying) return;

    if (!masterGain) {
      masterGain = audioContext.createGain();
      masterGain.connect(audioContext.destination);
    }

    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(musicVolume, audioContext.currentTime + 1.4);
    setMusicState(true, "Mayin kuy ijro etilmoqda.");
    playNote();
    musicTimer = window.setInterval(playNote, 760);
  } catch (error) {
    if (error.name === "NotAllowedError" || (audioContext && audioContext.state === "suspended")) {
      setMusicState(false, "Kuy brauzer ruxsat bergach boshlanadi. Sahifaga bir marta bosing.");
      return;
    }

    setMusicState(false, "Kuy yuklanmadi. Iltimos, brauzeringiz audio sozlamalarini tekshiring.");
    console.error("Could not start the background music.", error);
  }
}

function stopMusic() {
  window.clearInterval(musicTimer);
  musicTimer = null;

  if (masterGain && audioContext && audioContext.state === "running") {
    masterGain.gain.cancelScheduledValues(audioContext.currentTime);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), audioContext.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.4);
  }

  setMusicState(false, "Mayin kuy to‘xtatildi.");
}

function rememberMusicPreference(preference) {
  musicPreference = preference;
  try {
    window.sessionStorage.setItem(musicPreferenceKey, preference);
  } catch (error) {
    console.warn("Could not save the music preference for this session.", error);
  }
}

function unlockMusicAfterInteraction() {
  document.removeEventListener("pointerdown", unlockMusicAfterInteraction, true);
  document.removeEventListener("keydown", unlockMusicAfterInteraction, true);
  if (musicPreference !== "paused" && !isPlaying) startMusic();
}

musicButton.addEventListener("click", () => {
  if (isPlaying) {
    rememberMusicPreference("paused");
    stopMusic();
  } else {
    rememberMusicPreference("playing");
    startMusic();
  }
});

function revealLetter() {
  const letterParagraphs = Array.from(document.querySelectorAll(".letter-paragraph"));
  if (reducedMotion) return;

  letterParagraphs.forEach((paragraph) => {
    const text = paragraph.textContent.trim();
    paragraph.setAttribute("aria-label", text);
    const parts = text.split(/(\s+)/);
    const fragment = document.createDocumentFragment();
    const words = [];

    parts.forEach((part) => {
      if (!part.trim()) {
        fragment.appendChild(document.createTextNode(part));
        return;
      }

      const word = document.createElement("span");
      word.className = "letter-word";
      word.setAttribute("aria-hidden", "true");
      word.textContent = part;
      words.push(word);
      fragment.appendChild(word);
    });

    paragraph.replaceChildren(fragment);
    paragraph._letterWords = words;
  });

  let currentParagraph = 0;
  let currentWord = 0;

  function showNextWord() {
    const words = letterParagraphs[currentParagraph]._letterWords;
    words[currentWord].classList.add("is-shown");
    currentWord += 1;

    if (currentWord >= words.length) {
      currentParagraph += 1;
      currentWord = 0;
      if (currentParagraph >= letterParagraphs.length) return;
    }

    window.setTimeout(showNextWord, 34);
  }

  function beginTyping() {
    if (letterParagraphs.length) showNextWord();
  }

  const letterCard = document.querySelector(".letter-card");
  if (!("IntersectionObserver" in window)) {
    beginTyping();
    return;
  }

  const letterObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      beginTyping();
      letterObserver.disconnect();
    }
  }, { threshold: 0.18 });
  letterObserver.observe(letterCard);
}

function initReveals() {
  const revealItems = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  revealItems.forEach((element) => revealObserver.observe(element));
}

document.querySelectorAll(".memory-card img").forEach((image) => {
  image.addEventListener("error", () => image.setAttribute("hidden", ""));
});

try {
  musicPreference = window.sessionStorage.getItem(musicPreferenceKey);
} catch (error) {
  console.warn("Could not read the music preference for this session.", error);
}

if (musicPreference === "paused") {
  musicStatus.textContent = "Musiqa avvalgi tanlovingizga ko‘ra pauzada.";
} else {
  document.addEventListener("pointerdown", unlockMusicAfterInteraction, true);
  document.addEventListener("keydown", unlockMusicAfterInteraction, true);
  startMusic();
}

createAtmosphere();
initReveals();
revealLetter();
