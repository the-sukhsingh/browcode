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
  uniform float compact;
  uniform vec2 resolution;

  const float PI = 3.14159265;

  float spineAt(float x, float t) {
    float base = 0.09 + 0.59 * (1.0 - exp(-3.55 * x)) - 0.05 * compact;
    return base + 0.014 * sin(x * 4.2 - t * 0.85);
  }

  void main() {
    float x = uv.x;
    float y = uv.y;
    float px = 1.0 / max(resolution.y, 1.0);
    float t = time * 0.38;

    // Curve slope for perpendicular distance so the tube radius stays uniform
    float eps = 0.002;
    float sy = spineAt(x, t);
    float dy = (spineAt(x + eps, t) - spineAt(x - eps, t)) / (2.0 * eps);
    float aspect = resolution.x / max(resolution.y, 1.0);
    float slopeNorm = dy / max(aspect, 0.5);
    float perpScale = inversesqrt(1.0 + slopeNorm * slopeNorm);

    float d = (y - sy) * perpScale;
    // Radius grows smoothly as the wire mesh sweeps from upper-left toward right
    float R = mix(0.085, 0.195, smoothstep(0.0, 1.0, x)) * (1.0 + 0.05 * sin(x * 4.5 - t));

    float wireW = max(1.15 * px, 0.0014);
    float accumAlpha = 0.0;
    vec3 accumColor = vec3(0.0);

    vec3 colA = mix(vec3(0.16, 0.44, 0.98), vec3(0.24, 0.56, 1.00), night);
    vec3 colB = mix(vec3(0.32, 0.78, 1.00), vec3(0.42, 0.86, 1.00), night);

    if (abs(d) <= R + wireW * 3.0) {
      float s = clamp(d / R, -1.0, 1.0);
      float cosTheta = sqrt(max(0.0001, 1.0 - s * s));
      float theta = asin(s);

      // 1. Longitudinal wires wrapping around the tube circumference
      float ribs = 14.0;
      float rot = t * 0.28;

      float fPhase = (theta + rot) * ribs / (2.0 * PI);
      float fDist = abs(fract(fPhase + 0.5) - 0.5) * (2.0 * PI * R / ribs) * cosTheta;
      float frontLong = smoothstep(wireW * 1.4, 0.0, fDist) * smoothstep(0.0, 0.18, cosTheta);

      float bPhase = (PI - theta + rot) * ribs / (2.0 * PI);
      float bDist = abs(fract(bPhase + 0.5) - 0.5) * (2.0 * PI * R / ribs) * cosTheta;
      float backLong = smoothstep(wireW * 1.4, 0.0, bDist) * smoothstep(0.0, 0.18, cosTheta) * 0.34;

      // 2. Cross-sectional radial rings curving around the tube radius
      float ringFreq = 26.0;
      float tilt = 0.028 * mix(0.65, 1.15, x);
      float ringShift = t * 0.18;

      float uFront = x - tilt * cosTheta;
      float rFrontDist = abs(fract(uFront * ringFreq - ringShift + 0.5) - 0.5) / ringFreq;
      float frontRing = smoothstep(wireW * 1.35, 0.0, rFrontDist) * smoothstep(0.0, 0.12, cosTheta);

      float uBack = x + tilt * cosTheta;
      float rBackDist = abs(fract(uBack * ringFreq - ringShift + 0.5) - 0.5) / ringFreq;
      float backRing = smoothstep(wireW * 1.35, 0.0, rBackDist) * smoothstep(0.0, 0.12, cosTheta) * 0.28;

      // Subtle outer silhouette rim for crisp tubular radius definition
      float rimDist = abs(abs(d) - R);
      float rim = smoothstep(wireW * 1.6, 0.0, rimDist) * 0.42;

      float wire = max(max(frontLong, frontRing), max(max(backLong, backRing), rim));
      float endFade = smoothstep(0.0, 0.07, x) * smoothstep(1.0, 0.84, x);

      float grad = clamp(0.5 + 0.5 * s + 0.25 * sin(x * 3.0 - t), 0.0, 1.0);
      vec3 col = mix(colA, colB, grad);

      float alpha = wire * endFade * mix(0.62, 0.78, night);
      accumAlpha = alpha;
      accumColor = col * alpha;
    }

    gl_FragColor = vec4(accumColor, clamp(accumAlpha, 0.0, 0.9));
  }
`;

/**
 * Sweeping 3D wireframe-tube WebGL background for the `/pair` page,
 * following the original upper-left to right SignalWave trajectory.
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
    const compactLoc = gl.getUniformLocation(program, "compact");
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
      gl.uniform1f(compactLoc, canvas.clientWidth <= 890 ? 1 : 0);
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
