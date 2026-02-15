const SAVE_KEY = "arcade_shooter_save";

export function saveProgress(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function hasProgress() {
  return loadProgress() !== null;
}

export function clearProgress() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {}
}
