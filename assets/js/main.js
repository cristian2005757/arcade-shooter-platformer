// Entry point (ES Modules)
import { startGame } from "./core/loop.js";
import { loadSettings, setSFXVol, setMusicVol, getSFXVol } from "./systems/settings.js";

function setupOptions() {
  const sfxSlider = document.getElementById("sfx-slider");
  const musicSlider = document.getElementById("music-slider");
  const btnMute = document.getElementById("btn-mute");
  const s = loadSettings();
  if (sfxSlider) {
    sfxSlider.value = Math.round(s.sfxVol * 100);
    sfxSlider.addEventListener("input", () => {
      setSFXVol(sfxSlider.value / 100);
      if (btnMute) btnMute.textContent = getSFXVol() === 0 ? "Unmute" : "Mute";
    });
  }
  if (musicSlider) {
    musicSlider.value = Math.round(s.musicVol * 100);
    musicSlider.addEventListener("input", () => setMusicVol(musicSlider.value / 100));
  }
  if (btnMute) btnMute.textContent = getSFXVol() === 0 ? "Unmute" : "Mute";
}

function init() {
  setupOptions();
  try {
    startGame();
  } catch (err) {
    console.error("Error al iniciar el juego:", err);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
