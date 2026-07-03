import { flickDetector } from "./flickDetector.js";

// Shared, always-current input position that the game loop reads each frame.
export const InputState = {
  x: 0,
  y: 0,
  active: false,
  mode: "none", // 'hand' | 'mouse' | 'none'
};

let canvasEl = null;
// Guards against re-initializing the camera/MediaPipe (or adding duplicate
// mouse listeners) if initHandTracking() is called more than once -- e.g.
// the player revisits the level-select screen and CALIBRATION runs again.
let initState = "idle"; // 'idle' | 'pending' | 'done'

// Small live webcam window (only created in camera mode) so the player can
// see their hand and the tracked skeleton overlaid on it.
let previewCanvas = null;
let previewCtx = null;

// Finger-bone pairs (indices into MediaPipe's 21 hand landmarks) for the skeleton.
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

function ensurePreview() {
  if (previewCanvas || !canvasEl) return;
  const wrap = document.createElement("div");
  wrap.className = "hand-preview-wrap";

  previewCanvas = document.createElement("canvas");
  previewCanvas.className = "hand-preview-cam";
  previewCanvas.width = 200;
  previewCanvas.height = 150;
  previewCtx = previewCanvas.getContext("2d");

  const label = document.createElement("div");
  label.className = "hand-preview-label";
  label.textContent = "HAND TRACKING";

  wrap.appendChild(previewCanvas);
  wrap.appendChild(label);
  (canvasEl.parentElement || document.body).appendChild(wrap);
}

function drawPreview(results) {
  if (!previewCtx) return;
  const w = previewCanvas.width;
  const h = previewCanvas.height;

  // Mirror horizontally so it reads like a selfie / matches the in-game sword.
  previewCtx.save();
  previewCtx.translate(w, 0);
  previewCtx.scale(-1, 1);

  if (results.image) {
    previewCtx.drawImage(results.image, 0, 0, w, h);
  } else {
    previewCtx.fillStyle = "#0a0e1a";
    previewCtx.fillRect(0, 0, w, h);
  }

  const hands = results.multiHandLandmarks;
  if (hands && hands.length > 0) {
    const lm = hands[0];
    // Bones
    previewCtx.strokeStyle = "rgba(255,209,92,0.9)";
    previewCtx.lineWidth = 2.5;
    previewCtx.lineCap = "round";
    for (const [a, b] of HAND_CONNECTIONS) {
      previewCtx.beginPath();
      previewCtx.moveTo(lm[a].x * w, lm[a].y * h);
      previewCtx.lineTo(lm[b].x * w, lm[b].y * h);
      previewCtx.stroke();
    }
    // Joints
    previewCtx.fillStyle = "#8fd0ff";
    for (const p of lm) {
      previewCtx.beginPath();
      previewCtx.arc(p.x * w, p.y * h, 2.5, 0, Math.PI * 2);
      previewCtx.fill();
    }
    // Wrist (the point that drives the sword)
    previewCtx.fillStyle = "#ff5a5a";
    previewCtx.beginPath();
    previewCtx.arc(lm[0].x * w, lm[0].y * h, 4.5, 0, Math.PI * 2);
    previewCtx.fill();
  }
  previewCtx.restore();

  if (!hands || hands.length === 0) {
    previewCtx.fillStyle = "rgba(255,255,255,0.85)";
    previewCtx.font = "600 13px Rubik, sans-serif";
    previewCtx.textAlign = "center";
    previewCtx.fillText("Show your hand", w / 2, h / 2);
    previewCtx.textAlign = "left";
  }
}

function setStatus(message) {
  window.dispatchEvent(new CustomEvent("inputstatus", { detail: message }));
}

export async function initHandTracking(canvas) {
  canvasEl = canvas;

  if (initState !== "idle") {
    // Already set up (or setting up) -- just re-announce current status.
    if (initState === "done") {
      setStatus(
        InputState.mode === "hand"
          ? "Camera ready -- show your hand and flick it!"
          : "Using mouse control. Move fast to flick!"
      );
    }
    return;
  }
  initState = "pending";

  const hasMediaPipe =
    typeof window.Hands === "function" && typeof window.Camera === "function";
  const hasCamera = !!navigator.mediaDevices?.getUserMedia;

  if (!hasMediaPipe || !hasCamera) {
    enableMouseFallback(canvas);
    initState = "done";
    setStatus("Using mouse control (camera tracking unavailable). Move fast to flick!");
    return;
  }

  try {
    const videoEl = document.createElement("video");
    videoEl.style.display = "none";
    document.body.appendChild(videoEl);

    const hands = new window.Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.5,
    });
    hands.onResults(onResults);

    const camera = new window.Camera(videoEl, {
      onFrame: async () => {
        await hands.send({ image: videoEl });
      },
      width: 640,
      height: 480,
    });

    await camera.start();
    InputState.mode = "hand";
    initState = "done";
    ensurePreview();
    setStatus("Camera ready -- show your hand and flick it!");
  } catch (err) {
    console.warn("Hand tracking unavailable, falling back to mouse control:", err);
    enableMouseFallback(canvas);
    initState = "done";
    setStatus("Camera unavailable -- using mouse control. Move fast to flick!");
  }
}

function onResults(results) {
  if (!canvasEl) return;
  drawPreview(results);
  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const wrist = results.multiHandLandmarks[0][0];
    // Mirror horizontally so moving your hand right moves the sword right
    // (matches what you'd expect looking at yourself like a mirror).
    const x = (1 - wrist.x) * canvasEl.width;
    const y = wrist.y * canvasEl.height;
    InputState.x = x;
    InputState.y = y;
    InputState.active = true;
    flickDetector.update(x, y, performance.now());
  } else {
    InputState.active = false;
  }
}

function enableMouseFallback(canvas) {
  InputState.mode = "mouse";
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    InputState.x = x;
    InputState.y = y;
    InputState.active = true;
    flickDetector.update(x, y, performance.now());
  });
}
