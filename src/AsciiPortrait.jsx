import { useEffect, useRef } from "react";
import { FilesetResolver, FaceLandmarker, ImageSegmenter } from "@mediapipe/tasks-vision";

const RAMP = " .^,:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const RAIN = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const GCS = "https://storage.googleapis.com/mediapipe-models/";
const W = 640, CW = 5, CH = 9;

export default function AsciiPortrait({
  source = "photo", // "photo" (blink is generated) or "video" (your own blink clip)
  photo = "/face.jpg",
  video = "/blink.mp4",
  cols = 160,
  look = "gold", // "gold" | "colour" | "words"
  words = "",
}) {
  const cv = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const lens = useRef({ x: 0, y: 0, on: false, r: 0 });
  const live = useRef({});
  live.current = { look, text: words.replace(/[^A-Za-z]/g, "") || "gift" };

  useEffect(() => {
    let alive = true, raf;
    const onMove = (e) => {
      mouse.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    };
    addEventListener("pointermove", onMove);

    (async () => {
      let src, sw, sh;
      if (source === "video") {
        src = Object.assign(document.createElement("video"), { src: video, loop: true, muted: true, playsInline: true });
        await src.play();
        sw = src.videoWidth; sh = src.videoHeight;
      } else {
        src = new Image(); src.src = photo; await src.decode();
        sw = src.naturalWidth; sh = src.naturalHeight;
      }
      if (!alive) return;

      const mk = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
      const H = Math.round((W * sh) / sw);
      const rows = Math.round((H / W) * cols * (CW / CH));
      const work = mk(W, H), layer = mk(W, H), small = mk(cols, rows);
      const wctx = work.getContext("2d", { willReadFrequently: true });
      const lctx = layer.getContext("2d");
      const sctx = small.getContext("2d", { willReadFrequently: true });
      const out = cv.current;
      out.width = cols * CW; out.height = rows * CH;
      const octx = out.getContext("2d");
      octx.font = `${CH}px monospace`; octx.textBaseline = "top";

      // ---- find eyes + cut out the background (photo mode) ----
      let eyes = [], mask = null;
      if (source === "photo") {
        try {
          const fs = await FilesetResolver.forVisionTasks(WASM);
          const lm = await FaceLandmarker.createFromOptions(fs, {
            baseOptions: { modelAssetPath: GCS + "face_landmarker/face_landmarker/float16/1/face_landmarker.task" },
            runningMode: "IMAGE", numFaces: 1,
          });
          const p = lm.detect(src).faceLandmarks[0];
          if (p) {
            eyes = [[159, 145, 33, 133], [386, 374, 362, 263]].map(([u, l, a, b]) => ({ u: p[u], l: p[l], a: p[a], b: p[b] }));
            try {
              const sg = await ImageSegmenter.createFromOptions(fs, {
                baseOptions: { modelAssetPath: GCS + "image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite" },
                runningMode: "IMAGE", outputCategoryMask: true, outputConfidenceMasks: false,
              });
              const res = sg.segment(src);
              const m = res.categoryMask, d = m.getAsUint8Array(), mw = m.width, mh = m.height;
              const who = d[((p[1].y * mh) | 0) * mw + ((p[1].x * mw) | 0)]; // value under the nose = "person"
              const id = new ImageData(mw, mh);
              for (let i = 0; i < d.length; i++) id.data[i * 4 + 3] = d[i] === who ? 255 : 0;
              const mc = mk(mw, mh); mc.getContext("2d").putImageData(id, 0, 0);
              mask = mk(W, H);
              const mx = mask.getContext("2d"); mx.filter = "blur(2px)"; mx.drawImage(mc, 0, 0, W, H);
              res.close?.();
            } catch (e) { console.warn("No background cutout:", e); }
          }
        } catch (e) { console.warn("Face detection failed:", e); }
        wctx.drawImage(src, 0, 0, W, H);
        eyes.forEach((e) => {
          const x = ((e.a.x + e.b.x) / 2) * W, y = (e.l.y + Math.abs(e.b.x - e.a.x) * 0.2) * H;
          const d = wctx.getImageData(x - 2, y - 2, 5, 5).data;
          let r = 0, g = 0, b = 0;
          for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
          const n = d.length / 4;
          e.skin = `rgb(${(r / n) | 0},${(g / n) | 0},${(b / n) | 0})`;
        });
      }

      // ---- blink ----
      let nextBlink = performance.now() + 6500, blinkStart = -1, dbl = false;
      const blinkAmount = (t) => {
        if (blinkStart < 0 && t > nextBlink) blinkStart = t;
        if (blinkStart < 0) return 0;
        const k = (t - blinkStart) / 180;
        if (k >= 1) {
          blinkStart = -1; dbl = !dbl && Math.random() < 0.2;
          nextBlink = t + (dbl ? 120 : 2200 + Math.random() * 3500);
          return 0;
        }
        return Math.sin(Math.PI * k);
      };
      const drawLid = (c, e, b) => {
        const x1 = e.a.x * W, x2 = e.b.x * W, w = Math.abs(x2 - x1), cx = (x1 + x2) / 2;
        const top = e.u.y * H - w * 0.14, bottom = e.l.y * H + w * 0.04, edge = top + (bottom - top) * b;
        c.fillStyle = e.skin;
        c.beginPath(); c.ellipse(cx, (top + edge) / 2, w * 0.62, Math.max(1, (edge - top) / 2), 0, 0, 6.283); c.fill();
        if (b > 0.6) {
          c.strokeStyle = "rgba(20,12,10,.75)"; c.lineWidth = w * 0.045;
          c.beginPath(); c.ellipse(cx, edge - w * 0.02, w * 0.5, w * 0.05, 0, 0, Math.PI); c.stroke();
        }
      };

      // ---- rain + reveal state ----
      const rnd = Float32Array.from({ length: cols * rows }, Math.random);
      const spd = Array.from({ length: cols }, () => 14 + Math.random() * 26);
      const off = Array.from({ length: cols }, () => Math.random() * (rows + 24));
      const born = performance.now();
      let sx = 0, sy = 0, last = 0;

      const frame = (t) => {
        if (!alive) return;
        raf = requestAnimationFrame(frame);
        if (t - last < 33) return;
        last = t;
        const { look: lk, text } = live.current;
        const rv = Math.min(1, Math.max(0, (t - born - 2600) / 5200));

        // head eases toward the cursor + breathing
        sx += (mouse.current.x - sx) * 0.08; sy += (mouse.current.y - sy) * 0.08;
        const br = Math.sin(t / 1400), sc = 1.04 + br * 0.003;
        lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, W, H);
        lctx.translate(W / 2 + sx * 9, H / 2 + sy * 6 + br * 1.5); lctx.rotate(sx * 0.018); lctx.scale(sc, sc); lctx.translate(-W / 2, -H / 2);
        lctx.drawImage(src, 0, 0, W, H);
        const b = blinkAmount(t);
        if (b > 0.02) eyes.forEach((e) => drawLid(lctx, e, b));
        if (mask) { lctx.globalCompositeOperation = "destination-in"; lctx.drawImage(mask, 0, 0, W, H); lctx.globalCompositeOperation = "source-over"; }
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        wctx.fillStyle = "#000"; wctx.fillRect(0, 0, W, H); wctx.drawImage(layer, 0, 0);

        sctx.drawImage(work, 0, 0, cols, rows);
        const { data } = sctx.getImageData(0, 0, cols, rows);
        octx.fillStyle = "#000"; octx.fillRect(0, 0, out.width, out.height);

        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const i = y * cols + x, p = i * 4;
            if (rv * 1.02 > 0.5 * (y / rows) + 0.5 * rnd[i]) {
              const r = data[p], g = data[p + 1], bl = data[p + 2];
              let lum = (0.299 * r + 0.587 * g + 0.114 * bl) / 255;
              lum = Math.min(1, Math.max(0, (lum - 0.5) * 1.3 + 0.55)) ** 0.75;
              if (lum < 0.05) continue;
              let ch;
              if (lk === "words") ch = text[i % text.length];
              else { ch = RAMP[(lum * (RAMP.length - 1)) | 0]; if (ch === " ") continue; }
              octx.fillStyle = lk === "colour"
                ? `rgb(${Math.min(255, r * 1.25) | 0},${Math.min(255, g * 1.25) | 0},${Math.min(255, bl * 1.25) | 0})`
                : `rgb(${(70 + lum * 185) | 0},${(46 + lum * 180) | 0},${(20 + lum * 150) | 0})`;
              octx.fillText(ch, x * CW, y * CH);
            } else {
              const d = ((t / 1000) * spd[x] + off[x]) % (rows + 24) - y;
              if (d < 0 || d > 16) continue;
              octx.fillStyle = d < 1 ? "#fff4d6" : `rgba(217,178,106,${((1 - d / 16) * 0.85).toFixed(2)})`;
              octx.fillText(RAIN[(x * 7 + y * 13 + ((t / 110) | 0)) % RAIN.length], x * CW, y * CH);
            }
          }
        }

        // lens: the real photograph shows through the letters
        const L = lens.current;
        L.r += ((L.on && rv > 0.9 ? out.width * 0.13 : 0) - L.r) * 0.18;
        if (L.r > 2) {
          octx.save(); octx.beginPath(); octx.arc(L.x, L.y, L.r, 0, 6.283); octx.clip();
          octx.drawImage(src, 0, 0, out.width, out.height); octx.restore();
          octx.strokeStyle = "#d9b26a"; octx.lineWidth = 3; octx.beginPath(); octx.arc(L.x, L.y, L.r, 0, 6.283); octx.stroke();
        }
      };
      raf = requestAnimationFrame(frame);
    })();

    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); };
  }, [source, photo, video, cols]);

  const setLens = (e, on) => {
    const r = cv.current.getBoundingClientRect(), k = cv.current.width / r.width;
    Object.assign(lens.current, { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, on });
  };
  return (
    <canvas
      ref={cv}
      onPointerMove={(e) => setLens(e, true)}
      onPointerDown={(e) => setLens(e, true)}
      onPointerLeave={() => (lens.current.on = false)}
      aria-label="Portrait drawn in letters. Move over it to see the photograph."
    />
  );
}