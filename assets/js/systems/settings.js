const SETTINGS_KEY = "arcade_shooter_settings";
const DEFAULTS = { sfxVol: 1, musicVol: 0.7 };

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

export function saveSettings(s) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch (e) {}
}

export function getSFXVol() {
  return loadSettings().sfxVol;
}

export function getMusicVol() {
  return loadSettings().musicVol;
}

export function setSFXVol(v) {
  const s = loadSettings();
  s.sfxVol = Math.max(0, Math.min(1, v));
  saveSettings(s);
}

export function setMusicVol(v) {
  const s = loadSettings();
  s.musicVol = Math.max(0, Math.min(1, v));
  saveSettings(s);
}
