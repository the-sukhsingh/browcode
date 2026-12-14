import { useEffect, useRef } from "react";
import { useTheme } from "@/lib/theme";
import { useReducedMotion } from "./stageshow/kit/reduced-motion";

const vertex = `
  attribute vec2 position;
  varying vec2 uv;
  void main(){
    uv = position * vec2(.5, -.5) + .5;
    gl_Position = vec4(position, 0., 1.);
  }
`;

const fragment = `
  precision highp float;
  varying vec2 uv;
  uniform float time;
  uniform float night;
  uniform float compact;

  // A bright, sharp lip over a translucent falloff. The fine contours
  // share the displacement of the fold so they travel along the fabric.
  float fold(float d, float scale){
    float side = smoothstep(-.002, .006, d);
    float body = exp(-abs(d)*scale);
    float lines = .5 + .5*cos(d*540.);
    return body*(.16 + side*(.66 + .18*lines)) + .21*exp(-abs(d)*180.);
  }
  void main(){
    float x = uv.x;
    float edge = abs(x-.5)*2.;
    float t = time * .38;
    float u = x + .025*sin(5.*x+t);
    float y = uv.y - .12*compact;
    float path = .63 - .24*edge*edge + .047*sin(9.*u + t*.7);
    float a = y-path-.051*sin(14.*u-t);
    float b = y-path-.105*cos(12.*u+t*.6)-.022;
    float c = y-path+.14*sin(u*9.+.6+t*.5);
    float glow = exp(-abs(y-path)*5.);
    float density = .52*fold(a,12.) + .56*fold(b,10.) + .29*fold(c,15.) + .24*glow;
    float mask = smoothstep(.1,.93,edge) + .19;
    mask *= smoothstep(.11,.39,y)*(1.-smoothstep(.55,.93,y));
    mask *= mix(1.,.72,compact);
    vec3 base = mix(vec3(.22,.52,1.),vec3(.055,.23,.85),night);
    vec3 tint = mix(base,vec3(.12,.31,1.),smoothstep(.25,1.,density));
    tint = mix(tint,vec3(.32,.87,1.),.69*exp(-abs(b)*42.));
    float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
    float alpha = clamp((density + grain*.092)*mask,0.,.91);
    gl_FragColor = vec4(tint*alpha,alpha);
  }
`;

// The CSS wash remains behind the canvas if the GPU isn't available.
export function SignalWave() {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const reduced = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;
    const program = gl.createProgram();
    if (!program) return;
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind);
      if (!shader) {
        gl.deleteProgram(program);
        return;
      }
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
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(gl.getUniformLocation(program, "night"), theme === "dark" ? 1 : 0);
    const time = gl.getUniformLocation(program, "time");
    const compact = gl.getUniformLocation(program, "compact");
    let frame = 0,
      last = 0,
      elapsed = 0;
    let visible = false;

    const draw = () => {
      gl.uniform1f(time, elapsed / 1000);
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
      if (visible && !reduced && !document.hidden) frame = requestAnimationFrame(animate);
    };
    const resize = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 1.5, 1600 / canvas.clientWidth);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(compact, canvas.clientWidth <= 890 ? 1 : 0);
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
  return <canvas className="signal-wave" ref={ref} aria-hidden="true" />;
}
