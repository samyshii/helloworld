# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Sword Flick" — a 2D browser game where the player's webcam tracks their hand, and flicking the hand fast swings a sword to damage an enemy soldier. Built for a non-technical user, so the guiding constraint for all tooling decisions is: **zero build step, zero npm/Node dependency.** There is no Node.js on the target machine — only `python3`.

## Commands

There is no build, lint, or test tooling (no `package.json`) — this is intentional, not an oversight.

- **Run the game locally:** `python3 -m http.server 8787` from the repo root, then open `http://localhost:8787`. (Do not open `index.html` directly via `file://` — webcam permissions and ES module loading are unreliable that way.)
- **The user's launch path:** double-clicking `start.command` (a shell script at the repo root) does the above automatically and opens the browser. If you change the port or startup behavior, update `start.command` to match.
- **No test runner exists.** To verify logic changes (e.g. to `flickDetector.js` or `combatSystem.js`) without a real webcam, use `window.__game` (exposed at the bottom of `js/main.js`) from the browser console or via the Preview MCP tools' `preview_eval`: e.g. `window.__game.simulateFlick()` injects a synthetic hand swipe through the real flick-detection pipeline, and `window.__game.getCoins()` / `window.__game.player` / `window.__game.enemy` let you inspect resulting state.
- **Preview/dev server config** lives in `.claude/launch.json` (server name `sword-flick`, runs the `python3 -m http.server 8787` command above) — use the Preview MCP tools (`preview_start`, `preview_eval`, `preview_console_logs`, `preview_screenshot`) against it rather than ad hoc Bash servers.

## Architecture

Plain HTML/CSS/JS with ES modules (`<script type="module">`) and `<canvas>` 2D rendering — no framework, no bundler. Hand tracking uses **MediaPipe Hands**, loaded via CDN `<script>` tags in `index.html` (not npm-installed), exposing global `window.Hands` / `window.Camera`.

**Everything is wired through a single event bus** (`js/core/eventBus.js`), a plain pub/sub. Combat logic emits events (`flick`, `enemyHit`, `playerHit`, `enemyDefeated`, `playerDefeated`, `parrySuccess`, `enemyWindup`, `enemyStrike`); rendering/juice systems (particles, screen shake, screen flash, damage numbers, audio, HUD) subscribe independently in `js/main.js`. When adding a new "juicy" reaction to combat, subscribe to an existing event rather than threading new function calls through the combat system.

**Input pipeline:** `js/input/handTracking.js` initializes MediaPipe against the webcam and writes the tracked wrist position into a frame-by-frame stream; if MediaPipe or the camera is unavailable for any reason, it *automatically falls back to mouse-position tracking* using the same code path — there is no separate "mouse mode" logic elsewhere in the game. Both paths feed raw positions into `js/input/flickDetector.js`, which maintains a short rolling buffer and emits a `flick` event (via the event bus) when velocity crosses a threshold, with a cooldown to prevent multi-firing on one swipe.

**Combat:** `js/combat/combatSystem.js` is the sole listener that turns `flick` events into damage. Enemies (`js/entities/enemy.js`) run their own attack-cycle state machine (`idle -> windup -> strike -> recover`); a player flick landing during the enemy's `windup` state counts as a parry (bonus damage multiplier, no damage taken) via `ENEMY_STATES` exported from `enemy.js`. Damage formula and tuning constants (flick velocity threshold, damage scaling, parry multiplier) live at the top of `combatSystem.js` and `flickDetector.js` — these are the primary values to retune for game feel.

**Game states:** `js/core/stateMachine.js` is a minimal state machine (`enter`/`update`/`render`/`exit` per state) driving `MENU -> CALIBRATION -> GAMEPLAY -> LEVEL_COMPLETE`/`GAME_OVER`. States are defined inline in `js/main.js` rather than as separate files — that's where the game loop, entity instances, and all event-bus wiring live, so most cross-cutting changes touch `main.js`.

**Entities** (`js/entities/`) extend a shared `EntityBase` (health, hit-flash timer, `takeDamage`) — `Player` and `Enemy` add their own rendering and (for `Enemy`) attack-cycle state.

**Audio** (`js/audio/audioManager.js`) is entirely synthesized via the Web Audio API (oscillators/gain envelopes) — there are no sound asset files. This was a deliberate simplification to avoid sourcing/licensing audio clips; if real SFX are added later, wire them in here rather than scattering `new Audio()` calls elsewhere.

**Persistence:** none yet. Coins are tracked in memory (`main.js`) and reset on page reload — this is intentional MVP scope, not a bug. If a shop/upgrade system is added, persistence should go through `localStorage` in a new `js/core/saveSystem.js`, matching the pattern described in the project's plan file rather than storing state ad hoc.

**No art assets:** all visuals (player, enemy, backgrounds) are drawn with canvas primitives (rects/arcs/gradients) directly in each entity's `render()` method and in `drawBackground()` in `main.js` — there is no `/assets/images` pipeline currently.
