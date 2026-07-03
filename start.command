#!/bin/bash
# Double-click this file to play Sword Flick.
# It starts a tiny local web server and opens the game in your browser.
cd "$(dirname "$0")"
PORT=8787
( sleep 1; open "http://localhost:$PORT" ) &
echo "Starting Sword Flick... your browser will open automatically."
echo "(Leave this window open while you play. Close it when you're done.)"
python3 -m http.server "$PORT"
