# Sword Flick 🗡️

A 2D sword-fighting game you play by waving your hand at your webcam. The faster you flick, the more damage you deal!

## ▶️ Play now

**[Play in your browser → samyshii.github.io/helloworld](https://samyshii.github.io/helloworld/)**

No download needed — just open the link and allow camera access. (The first load takes a few seconds while the hand-tracking loads.)

## How to play

You can either use the live link above, or run it on your own computer:

1. Open the `helloworld` folder on your Desktop.
2. **Double-click `start.command`.**
   - A small black window will pop up and your browser will open automatically to the game.
   - The first time you do this, macOS might show a security warning since the file was downloaded/created rather than from the App Store. If that happens: right-click (or Control-click) `start.command` → choose **Open** → click **Open** again in the dialog. You only need to do this once.
3. Click **Start Game**, then allow camera access when your browser asks.
4. Show your hand to the camera and **flick it quickly** to swing your sword at the enemy soldier. Watch for the enemy's sword to glow orange — that's their wind-up; flick right then to land a bonus "parry" hit and avoid taking damage!
5. Defeat the enemy to earn coins. Click **Fight Again** to keep playing.

No camera? No problem — if the game can't access your webcam, it automatically switches to mouse control, so you can still play by moving your mouse quickly.

### If double-clicking doesn't work

Open the Terminal app, then copy-paste these two lines and press Enter:

```
cd ~/Desktop/helloworld
python3 -m http.server 8787
```

Then open your browser and go to `http://localhost:8787`.

To stop the game server, close the black terminal window (or press Control+C in it).

## Features

- **Multiple levels** — each with its own map (forest, rocks, snow, lava) and a tougher enemy whose wind-up gets faster, tightening your parry timing.
- **Live hand-tracking window** — a small webcam preview shows your hand with the tracked skeleton so you can see exactly what the game sees.
- **Gear shop (the Armory)** — spend coins earned in battle on weapons and armor across four rarity tiers, with permanent stat upgrades.
- **Combo system** — chain quick hits for a growing combo multiplier.
- **Loads of juice** — particles, screen shake, screen flash, floating damage numbers, and fully synthesized sound effects (including shop purchase/equip chimes).
- **Progress is saved** — coins, unlocked levels, and owned/equipped gear persist between sessions via your browser's local storage.
- **No camera? No problem** — falls back to mouse control automatically.
