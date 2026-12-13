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
