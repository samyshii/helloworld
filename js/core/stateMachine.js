// Minimal state machine: MENU -> CALIBRATION -> GAMEPLAY -> LEVEL_COMPLETE / GAME_OVER
// Each state is a plain object with optional enter()/update(dt)/render(ctx)/exit().
export class StateMachine {
  constructor(states, initialState) {
    this.states = states;
    this.current = null;
    this.setState(initialState);
  }

  setState(name) {
    if (this.current && this.states[this.current].exit) {
      this.states[this.current].exit();
    }
    this.current = name;
    if (this.states[this.current].enter) {
      this.states[this.current].enter();
    }
  }

  update(dt) {
    this.states[this.current].update?.(dt);
  }

  render(ctx) {
    this.states[this.current].render?.(ctx);
  }
}
