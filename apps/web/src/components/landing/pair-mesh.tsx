import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/theme";
import { useReducedMotion } from "./stageshow/kit/reduced-motion";

const vertex = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = position * vec2(0.5, -0.5) + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragment = `
  precision highp float;
  varying vec2 uv;
  uniform float time;
  uniform float night;
  uniform vec2 resolution;

  // Curved 3D wireframe mesh surface with a gentle radial arch (radius R)
  float surfY(vec2 xz, float t) {
    float R = 2.6;
    float xClamped = clamp(xz.x, -2.3, 2.3);
    float arch = sqrt(max(0.01, R * R - xClamped * xClamped)) - R;
    float wave =
      0.11 * sin(xz.x * 1.55 + t * 0.65) * cos(xz.y * 1.2 - t * 0.4) +
      0.045 * sin(xz.y * 2.1 + xz.x * 0.9 - t * 0.55);
    return arch * 0.72 + wave - 0.12;
  }

  void main() {
    float aspect = resolution.x / max(resolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    float t = time * 0.45;

    vec3 ro = vec3(0.0, 0.52, -1.75);
    vec3 rd = normalize(vec3(p.x, p.y - 0.16, 1.28));

    float dist = 0.25;
    float hitDist = -1.0;
    vec3 prevPos = ro + rd * dist;

    for (int i = 0; i < 34; i++) {
      vec3 pos = ro + rd * dist;
      float h = surfY(pos.xz, t);
      if (pos.y <= h) {
        // Binary refine intersection for crisp grid lines
        float a = dist - 0.17;
        float b = dist;
        for (int j = 0; j < 4; j++) {
          float mid = 0.5 * (a + b);
          vec3 mp = ro + rd * mid;
          if (mp.y <= surfY(mp.xz, t)) {
            b = mid;
          } else {
            a = mid;
          }
        }
        hitDist = 0.5 * (a + b);
        break;
      }
      prevPos = pos;
      dist += 0.17;
      if (dist > 6.2) break;
    }

    if (hitDist < 0.0) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec3 hit = ro + rd * hitDist;
    float freq = 5.2;
    vec2 cell = abs(fract(hit.xz * freq - 0.5) - 0.5) / freq;
    float wireWidth = 0.0028 * (1.0 + hitDist * 0.72);

    float gx = 1.0 - smoothstep(0.0, wireWidth, cell.x);
    float gz = 1.0 - smoothstep(0.0, wireWidth, cell.y);
    float wire = max(gx, gz);
    float node = 1.0 - smoothstep(0.0, wireWidth * 2.2, length(cell));

    float depthFade = exp(-hitDist * 0.34) * smoothstep(0.35, 1.05, hitDist);
    float edgeFade = smoothstep(1.35, 0.25, length(p * vec2(0.68, 1.0)));
    float intensity = clamp(wire * 0.75 + node * 0.35, 0.0, 1.0) * depthFade * edgeFade;

    vec3 colA = mix(vec3(0.14, 0.42, 0.96), vec3(0.24, 0.56, 1.00), night);
    vec3 colB = mix(vec3(0.26, 0.74, 0.98), vec3(0.38, 0.85, 1.00), night);
    float grad = 0.5 + 0.5 * sin(hit.x * 0.85 - hit.z * 0.45 + t * 0.3);
    vec3 col = mix(colA, colB, grad);

    float alpha = intensity * mix(0.62, 0.78, night);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

/**
 * Curved 3D wireframe mesh WebGL background for the `/pair` page.
 */
export function PairMeshWave({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", {
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    if (!program) return;

    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind);
      if (!shader) continue;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }

    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(gl.getUniformLocation(program, "night"), theme === "dark" ? 1 : 0);

    const timeLoc = gl.getUniformLocation(program, "time");
    const resLoc = gl.getUniformLocation(program, "resolution");

    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let visible = false;

    const draw = () => {
      gl.uniform1f(timeLoc, elapsed / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const animate = (now: number) => {
      if (now - last >= 1000 / 30) {
        elapsed += Math.min(80, now - last);
        last = now;
        draw();
      }
      frame = requestAnimationFrame(animate);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduced && !document.hidden) {
        frame = requestAnimationFrame(animate);
      }
    };

    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2, 1920 / Math.max(canvas.clientWidth, 1));
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      draw();
    });

    const view = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    });

    resize.observe(canvas);
    view.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    return () => {
      resize.disconnect();
      view.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(frame);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [theme, reduced]);

  return <canvas className={className} ref={ref} aria-hidden="true" />;
}
