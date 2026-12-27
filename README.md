# Fuse Cut

A quick reaction game for phones and desktops. Watch the lighter, find the burning fuse, and cut it before the spark reaches the bomb.

[![Fuse Cut gameplay showing the player selecting and cutting a burning fuse](demo/preview.gif)](demo/fuse-cut.mp4)

**[Watch the 30-second demo](demo/fuse-cut.mp4)** · [Download the MP4](https://raw.githubusercontent.com/aravindFrontEnd/Blast-game/main/demo/fuse-cut.mp4)

## Play offline

[Download Fuse Cut.html](https://github.com/aravindFrontEnd/Blast-game/raw/refs/heads/main/Fuse%20Cut.html) and open the saved file in a browser. It includes the artwork, font, and game logic.

## How to play

Wait for the **spark on the rope**. The lighter's flame alone is too early.

| Action | Touch or mouse | Keyboard |
| --- | --- | --- |
| Start or retry | Tap the play area | Enter |
| Select a fuse when there are two | Tap the left or right side | ← / → or A / D |
| Cut | Tap anywhere for one fuse, or the center for two | Space |
| Toggle sound | Tap the speaker | M |

You start halfway through Level 2 with **0.85 seconds** to cut a single fuse. Level 3 adds a second fuse and gives you **1.70 seconds** to choose and cut. Each subsequent level takes 0.25 seconds off the timer until it reaches 0.66 seconds.

Fill both dots to advance. An early cut, a wrong fuse, or a missed deadline breaks your streak. Your best streak stays in the browser when local storage is available.

## Run from source

Clone the repository and start a local server with Python 3.

```sh
git clone https://github.com/aravindFrontEnd/Blast-game.git
cd Blast-game
python3 -m http.server 8126 --bind 127.0.0.1 --directory game
```

Open [localhost:8126](http://localhost:8126). The game uses HTML Canvas, JavaScript, and the Web Audio API. No package installation is required.

Edit [game/game.js](game/game.js) for gameplay and drawing, or [game/index.html](game/index.html) for layout. Run `node bundle.cjs` from the repository root to rebuild the offline HTML file after changes.

## Assets

The game uses artwork adapted from the reference recording and a generated backdrop. The [Lilita One font license](game/FONT-LICENSE.txt) is included. The demo uses edited gameplay with added sound effects.
