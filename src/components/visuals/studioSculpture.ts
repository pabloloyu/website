// The NoCoda monogram, in the 16 × 19 coordinate space of the brand mark.
const outline = [
  [16, 0], [10, 3], [10, 0], [0, 5], [0, 19], [4, 17], [4, 7],
  [6, 6], [6, 19], [16, 14], [16, 10], [10, 13], [10, 7], [16, 4],
];

function sampleMark() {
  const points: number[] = [];
  let seed = 157;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Interleave xyz, light intensity, diameter and a stable phase for each point.
  function dot(x: number, y: number, z: number, intensity: number, radius: number) {
    points.push(x - 8, 9.5 - y, z, intensity, radius, random());
  }
  function face(a: number, b: number, top: number, bottom: number) {
    for (let i = a * 9; i < b * 9; i++) {
      const x = i / 9;
      for (let j = top * 9; j < bottom * 9; j++) {
        const y = j / 9 - x * .5;
        dot(x, y, 1.7, .36 + .8 * random(), 1.8 + random());
        if (random() < .22) dot(x, y, -1.7, .29, 1.7);
        if (random() < .14) {
          const spread = random() ** 3 * 7;
          dot(x + spread, y - spread * .55 + (random() - .5) * spread, random() * 6 - 3, .23 + random() * .65, 1.6 + random() * 2);
        }
      }
    }
  }
  face(0, 4, 5, 19);
  face(4, 6, 5, 9);
  face(6, 10, 5, 22);
  face(10, 16, 8, 12);
  face(10, 16, 18, 22);
  outline.forEach(([x, y], index) => {
    const [u, v] = outline[(index + 1) % outline.length];
    const steps = Math.ceil(10 * Math.hypot(x - u, y - v));
    for (let i = 0; i < steps; i++) {
      const dx = x + (u - x) * i / steps;
      const dy = y + (v - y) * i / steps;
      for (let j = 0; j <= 24; j++) {
        const rim = j === 24 || j === 0;
        dot(dx, dy, j / 24 * 3.4 - 1.7, rim ? 1.35 : .13 + random() * .24, rim ? 3.4 : 2.1);
      }
    }
  });
  // Negative intensity distinguishes the moving filaments behind the mark.
  for (let i = 0; i < 88; i++) {
    for (let j = 0; j < 260; j++) {
      points.push(j / 260, i / 88, random(), -.18 - random() * .34, 1.1 + 1.2 * random(), random());
    }
  }
  return new Float32Array(points);
}

const vertex = `
  attribute vec3 position, light;
  uniform vec2 resolution, pointer;
  uniform float seconds, ripple;
  varying vec3 tint;

  mat2 rotate(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }

  void main() {
    vec3 p = position;
    float s = seconds;
    float power = light.x;
    float size = light.y;
    float seed = light.z;
    float scale = min(resolution.y, resolution.x * .68);
    if (power > 0.) {
      float spread = 1. - smoothstep(.0, 1.25, s + p.y*.018 + seed*.42);
      float wave = length(p.xy) - ripple * 21.;
      spread += .27 * exp(-wave * wave * .09);
      p += spread * vec3((seed-.4)*24., sin(63.*seed)*8., cos(seed*212.)*12.);
      p.xz *= rotate(.39 + .16*sin(s*.48) - pointer.x*.58 + spread*.74);
      p.yz *= rotate(-.16 + .09*sin(s*.62) - pointer.y*.44);
      p.xy *= rotate(-.065 + .04*sin(s*.71));
      float depth = 58./(58.-p.z);
      p.xy *= depth;
      size *= depth;
      float sheen = pow(.5+.5*cos(.42*p.x+.22*p.y - s*1.17), 6.);
      float twinkle = .8+.2*sin(seed*36.+s*2.8);
      vec3 cobalt = vec3(.03,.21,1.);
      vec3 ice = vec3(.60,.88,1.);
      float edge = smoothstep(1.05,1.4,power);
      tint = mix(cobalt,ice,clamp(.22+.065*p.z+.34*sheen+.38*edge,0.,1.));
      tint *= power * twinkle * (1.+sheen*.8);
    } else {
      float t = fract(p.x + s * .036 + p.y * .048);
      float k = p.y - .5;
      p.x = (t-.5)*49.;
      p.y = sin(7.*t + 2.4 + s*.34 + k*2.) * 3.4 + (t-.5)*11.
          + k*3.9*cos(9.*t+s*.24) + (seed-.5)*.21;
      p.y += 1.2*sin(5.*t + k*4. + s*.37) + pointer.y * 1.7;
      float fade = smoothstep(.0,.19,t)*smoothstep(.0,.19,1.-t);
      float pulse = pow(.5+.5*sin(18.*t - s*1.7 - k*5.),5.);
      tint = vec3(.08,.38,1.) * (-power) * fade * (.35+.8*pulse);
    }
    gl_Position = vec4(p.xy * scale / resolution / 12., 0., 1.);
    gl_PointSize = max(1.,size * scale / 480.);
  }
`;

const fragment = `
  precision mediump float;
  varying vec3 tint;
  void main() {
    vec2 d = 2.*gl_PointCoord - 1.;
    float intensity = max(0., 1.-dot(d,d));
    vec3 color = tint*intensity*intensity;
    gl_FragColor = vec4(color, min(1.,color.b));
  }
`;

export function mountSculpture(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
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
  const points = sampleMark();
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  for (const [index, key] of ["position", "light"].entries()) {
    const location = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, 12 * index);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const resolution = gl.getUniformLocation(program, "resolution");
  const pointer = gl.getUniformLocation(program, "pointer");
  const seconds = gl.getUniformLocation(program, "seconds");
  const ripple = gl.getUniformLocation(program, "ripple");
  let targetX = 0, targetY = 0, x = 0, y = 0;
  let frame = 0, elapsed = 0, previous = 0;
  let visible = false, slowFrames = 0;
  let animateUntil = 5, lastTouch = -2;
  function wake() {
    animateUntil = Math.max(animateUntil, elapsed + 2);
    if (!frame) syncPlayback();
  }
  function pulse() {
    lastTouch = elapsed;
    wake();
  }
  function move(e: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    targetX = 2 * (e.clientX - bounds.left) / bounds.width - 1;
    targetY = 2 * (e.clientY - bounds.top) / bounds.height - 1;
    wake();
  }
  function reset() { targetX = targetY = 0; wake(); }
  function resize() {
    if (!gl) return;
    const dpi = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round(canvas.clientWidth * dpi);
    canvas.height = Math.round(canvas.clientHeight * dpi);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    wake();
  }
  function draw(time: number) {
    if (!gl) return;
    frame = requestAnimationFrame(draw);
    const dt = previous ? time - previous : 24;
    if (previous && dt < 1000 / 32) return;
    previous = time;
    elapsed += dt / 1000;
    // Software renderers can stall scrolling. Keep the static render on slow devices.
    slowFrames = dt > 150 ? slowFrames + 1 : 0;
    if (slowFrames >= 3) {
      lost();
      observer.disconnect();
      return;
    }
    const ease = 1 - Math.exp(-.007 * dt);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    gl.uniform2f(pointer, x, y);
    gl.uniform1f(seconds, elapsed);
    gl.uniform1f(ripple, Math.min(2, elapsed - lastTouch));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, points.length / 6);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (elapsed >= animateUntil) stop();
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
  }
  function lost() {
    stop();
    visible = false;
    delete canvas.dataset.ready;
  }
  function syncPlayback() {
    if (!visible || document.hidden || document.querySelector("dialog[open]")) stop();
    else if (!frame && gl && !gl.isContextLost()) frame = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  });
  const size = new ResizeObserver(resize);
  resize();
  size.observe(canvas);
  observer.observe(canvas);
  document.addEventListener("visibilitychange", syncPlayback);
  document.addEventListener("toggle", syncPlayback, true);
  document.addEventListener("close", syncPlayback, true);
  canvas.addEventListener("pointerdown", pulse);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", reset);
  canvas.addEventListener("webglcontextlost", lost);
  return () => {
    lost();
    observer.disconnect();
    size.disconnect();
    document.removeEventListener("visibilitychange", syncPlayback);
    document.removeEventListener("toggle", syncPlayback, true);
    document.removeEventListener("close", syncPlayback, true);
    canvas.removeEventListener("pointerdown", pulse);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerleave", reset);
    canvas.removeEventListener("webglcontextlost", lost);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
