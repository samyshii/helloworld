# Sword Flick 🗡️

A 2D sword-fighting game you play by waving your hand at your webcam. The faster you flick, the more damage you deal!

## How to play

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

## What's here so far (v1)

- One level, one enemy soldier, full hand-flick combat with particles, screen shake, floating damage numbers, and sound effects.
- Coins are earned per fight (not saved between sessions yet).

More levels, a gear shop, and coin-saving are planned next!
