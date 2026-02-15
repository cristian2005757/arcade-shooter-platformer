export const GAME_STATE = {
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "game_over",
  LEVEL_COMPLETE: "level_complete",
};

export function createState() {
  return {
    mode: GAME_STATE.MENU,
    kills: 0,
    time: 0,
    hitsTaken: 0,

    maxHp: 5,
    hp: 5,
  };
}

export function resetRun(state) {
  state.kills = 0;
  state.time = 0;
  state.hitsTaken = 0;

  state.hp = state.maxHp;

  state.mode = GAME_STATE.PLAYING;
}
  