import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** 8x8 ordered Bayer threshold matrix (values 0..63). */
const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
] as const;

const CELL_PX = 3;

/**
 * Crisp 8x8 Bayer-dithered highlight/shadow field for the `#start` colour block.
 * Renders at 1/CELL_PX resolution with `image-rendering: pixelated` so every
 * dither square stays razor-sharp with zero idle CPU cost.
 */
export function DitherField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const draw = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(1, Math.ceil(rect.width / CELL_PX));
      const h = Math.max(1, Math.ceil(rect.height / CELL_PX));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = ctx.createImageData(w, h);
      const data = img.data;

      for (let y = 0; y < h; y++) {
        const ny = y / h;
        const row = BAYER_8[y & 7]!;
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          const threshold = (row[x & 7]! + 0.5) / 64;

          // Bright highlight sweep from top-right, fading clear of the left-aligned copy.
          const dx = nx - 0.94;
          const dy = ny - 0.14;
          const dist = Math.hypot(dx * 0.85, dy * 1.15);
          const highlight = Math.max(0, 1 - dist / 0.82) ** 1.65 * 0.72;

          // Subtle deep dither along the lower-right corner for tonal depth.
          const sdx = nx - 0.86;
          const sdy = ny - 1.05;
          const sdist = Math.hypot(sdx * 0.7, sdy * 1.4);
          const shadow = Math.max(0, 1 - sdist / 0.72) ** 1.8 * 0.42;

          const idx = (y * w + x) * 4;
          if (highlight > threshold) {
            data[idx] = 255;
            data[idx + 1] = 255;
            data[idx + 2] = 255;
            data[idx + 3] = 44;
          } else if (shadow > threshold) {
            data[idx] = 0;
            data[idx + 1] = 10;
            data[idx + 2] = 40;
            data[idx + 3] = 42;
          }
        }
      }

      ctx.putImageData(img, 0, 0);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ imageRendering: "pixelated" }}
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    />
  );
}

/**
 * Minimal ordered-dither Browcode mark for the hero's open right column.
 * Samples the block `b` silhouette into a 4px Bayer-dithered grid in `--primary`
 * with a soft radial dither fade around it.
 */
export function HeroDither({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const W = 264;
    const H = 224;
    const STEP = 4;
    const cols = Math.floor(W / STEP);
    const rows = Math.floor(H / STEP);
    canvas.width = cols;
    canvas.height = rows;

    // Offscreen mask of the block `b` mark at grid resolution
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = cols;
    maskCanvas.height = rows;
    const mctx = maskCanvas.getContext("2d");
    if (!mctx) return;

    mctx.clearRect(0, 0, cols, rows);
    mctx.save();
    // Center the 32x32 block `b` path (bounds x:7..25, y:4..28) inside cols x rows
    const scale = Math.min(cols, rows) / 34;
    mctx.translate(cols / 2 - 16 * scale, rows / 2 - 16 * scale);
    mctx.scale(scale, scale);
    const path = new Path2D("M7 4h6v9h12v15H7Zm5.5 13.5v6h7v-6Z");
    mctx.fillStyle = "#fff";
    mctx.fill(path, "evenodd");
    mctx.restore();
    const maskData = mctx.getImageData(0, 0, cols, rows).data;

    const draw = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Resolve --primary to RGB
      const probe = document.createElement("canvas");
      probe.width = probe.height = 1;
      const pctx = probe.getContext("2d", { willReadFrequently: true });
      let r = 37,
        g = 99,
        b = 235;
      if (pctx) {
        pctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--primary").trim() || "#2563eb";
        pctx.fillRect(0, 0, 1, 1);
        const px = pctx.getImageData(0, 0, 1, 1).data;
        r = px[0] ?? r;
        g = px[1] ?? g;
        b = px[2] ?? b;
      }

      const img = ctx.createImageData(cols, rows);
      const data = img.data;

      for (let y = 0; y < rows; y++) {
        const brow = BAYER_8[y & 7]!;
        const dy = (y / rows - 0.5) * 2;
        for (let x = 0; x < cols; x++) {
          const dx = (x / cols - 0.5) * 2;
          const idx = (y * cols + x) * 4;
          const inMark = (maskData[idx + 3] ?? 0) / 255;
          const radial = Math.max(0, 1 - Math.hypot(dx, dy) * 0.92) ** 1.9 * 0.34;
          const intensity = Math.max(inMark * 0.78, radial);
          const threshold = (brow[x & 7]! + 0.5) / 64;

          if (intensity > threshold) {
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = inMark > 0.4 ? 215 : 115;
          }
        }
      }

      ctx.putImageData(img, 0, 0);
    };

    draw();
    const observer = new MutationObserver(draw);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ imageRendering: "pixelated" }}
      className={cn("pointer-events-none h-[224px] w-[264px] select-none", className)}
    />
  );
}
