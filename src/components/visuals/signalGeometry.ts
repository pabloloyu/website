const rows = 61;
const columns = 76;
const circle = Math.PI * 2;

type Vertex = [number, number, number];
type Shape = (u: number, v: number) => Vertex;
type Color = readonly [number, number, number];
type Signal = {
  mesh: Float32Array;
  color: Color;
  light: Color;
  yaw: number;
  pitch: number;
};

const flows: Shape = (u, v) => {
  const angle = u * circle;
  const across = (v - .5) * (.61 + .27 * Math.sin(angle) ** 2);
  const twist = angle * 2 - .4;
  const fold = Math.sin(2 * angle);
  return [
    (1.68 + across * Math.cos(twist)) * Math.cos(angle),
    .84 * fold + across * Math.sin(twist) + .15 * Math.cos(angle),
    (.74 + across * Math.cos(twist)) * Math.sin(angle) - .28 * fold,
  ];
};

const interfaces: Shape = (u, v) => {
  const angle = u * circle;
  const round = (value: number) => Math.sign(value) * Math.pow(Math.abs(value), .42);
  const turn = (v - .5) * .66;
  const x = round(Math.cos(angle)) * (1.65 - v * .78);
  const y = round(Math.sin(angle)) * (1.16 - v * .54);
  return [
    x * Math.cos(turn) - y * Math.sin(turn) + (v - .46) * .65,
    x * Math.sin(turn) + y * Math.cos(turn) - (v - .44) * .4,
    (v - .5) * 2.98 + .14 * Math.cos(2 * angle),
  ];
};

const intelligence: Shape = (u, v) => {
  const longitude = u * circle;
  const latitude = (v - .5) * Math.PI;
  const radius = 1.27 + .24 * Math.sin(longitude * 3 + latitude * 4) * Math.cos(latitude * 1.9);
  const twist = longitude + latitude * 1.24;
  return [
    radius * Math.cos(latitude) * Math.cos(twist) * 1.1,
    radius * Math.sin(latitude) * .99 + .11 * Math.cos(longitude * 3) * Math.cos(latitude),
    radius * Math.cos(latitude) * Math.sin(twist),
  ];
};

const infrastructure: Shape = (u, v) => {
  const branch = v < .33 ? -1 : v < .67 ? 0 : 1;
  const within = ((v * 3) % 1) - .5;
  const opening = Math.pow(Math.abs(2 * u - 1), 1.65);
  const lane = branch * (u < .5 ? 1 : -.7) * opening;
  return [
    (u - .5) * 4.25,
    lane * (1 + .25 * Math.sin(u * Math.PI)) + within * (.35 + opening * .4) + .29 * Math.sin(u * circle - .8),
    Math.sin(u * circle) * (branch * .35 + within * .45) + lane * .37,
  ];
};

const blue = [86, 115, 255] as const;
const ice = [164, 237, 255] as const;
const lavender = [203, 182, 255] as const;
const mint = [159, 255, 202] as const;

function mesh(shape: Shape) {
  const vertices = new Float32Array(rows * columns * 3);
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      vertices.set(shape(column / (columns - 1), row / (rows - 1)), (row * columns + column) * 3);
    }
  }
  return vertices;
}

export const signals: Signal[] = [
  { mesh: mesh(flows), color: blue, light: ice, yaw: -.28, pitch: -.18 },
  { mesh: mesh(interfaces), color: [117, 102, 255], light: lavender, yaw: -.49, pitch: -.19 },
  { mesh: mesh(intelligence), color: [105, 90, 255], light: ice, yaw: .27, pitch: -.23 },
  { mesh: mesh(infrastructure), color: [79, 130, 255], light: mint, yaw: -.17, pitch: -.27 },
];

export const mix = (a: number, b: number, progress: number) => a + (b - a) * progress;

function rgb(color: Color, alpha: number) {
  return `rgba(${Math.round(color[0])}, ${Math.round(color[1])}, ${Math.round(color[2])}, ${alpha})`;
}

export function colorBetween(start: Color, end: Color, progress: number): Color {
  return [mix(start[0], end[0], progress), mix(start[1], end[1], progress), mix(start[2], end[2], progress)];
}

export function paintSignal(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  from: Float32Array,
  to: Float32Array,
  projected: Float32Array,
  progress: number,
  color: Color,
  light: Color,
  yaw: number,
  pitch: number,
  flare: number,
) {
  const xCenter = width * .5;
  const yCenter = height * .51;
  const size = Math.min(width / 5.05, height / 3.6);
  const yawCos = Math.cos(yaw);
  const yawSin = Math.sin(yaw);
  const pitchCos = Math.cos(pitch);
  const pitchSin = Math.sin(pitch);

  ctx.clearRect(0, 0, width, height);
  for (let point = 0; point < from.length; point += 3) {
    const x = mix(from[point], to[point], progress);
    const y = mix(from[point + 1], to[point + 1], progress);
    const z = mix(from[point + 2], to[point + 2], progress);
    const rotatedX = x * yawCos - z * yawSin;
    const rotatedZ = x * yawSin + z * yawCos;
    const rotatedY = y * pitchCos - rotatedZ * pitchSin;
    const depth = y * pitchSin + rotatedZ * pitchCos;
    const scale = size * (5.8 / (5.8 - depth)) * (1 - flare * .025);
    projected[point] = xCenter + rotatedX * scale;
    projected[point + 1] = yCenter - rotatedY * scale;
    projected[point + 2] = depth;
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const gradient = ctx.createLinearGradient(width * .09, height * .71, width * .92, height * .23);
  gradient.addColorStop(0, rgb(color, .09));
  gradient.addColorStop(.16, rgb(color, .92));
  gradient.addColorStop(.54, rgb(light, .96));
  gradient.addColorStop(.77, rgb(color, 1));
  gradient.addColorStop(1, rgb(light, .36));
  const shade = ctx.createRadialGradient(xCenter, yCenter, 0, xCenter, yCenter, size * 1.69);
  shade.addColorStop(0, rgb(color, .15 + flare * .045));
  shade.addColorStop(1, rgb(color, 0));
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = rgb(color, .19);
  ctx.lineWidth = .55;
  for (let column = 0; column < columns; column += 5) {
    ctx.beginPath();
    for (let row = 0; row < rows; row++) {
      const offset = (row * columns + column) * 3;
      if (row === 0) ctx.moveTo(projected[offset], projected[offset + 1]);
      else ctx.lineTo(projected[offset], projected[offset + 1]);
    }
    ctx.stroke();
  }

  ctx.strokeStyle = gradient;
  for (let row = 0; row < rows; row++) {
    const offset = row * columns * 3;
    const depth = projected[offset + Math.floor(columns / 2) * 3 + 2];
    ctx.globalAlpha = Math.min(1, .57 + Math.max(0, depth + .64) * .33);
    ctx.lineWidth = row % 10 === 0 ? 1.42 : .75;
    ctx.beginPath();
    ctx.moveTo(projected[offset], projected[offset + 1]);
    for (let column = 1; column < columns; column++) {
      const point = offset + column * 3;
      ctx.lineTo(projected[point], projected[point + 1]);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.fillStyle = rgb(light, .85);
  for (let row = 3; row < rows; row += 7) {
    for (let column = 5 + (row % 4); column < columns - 4; column += 17) {
      const point = (row * columns + column) * 3;
      const depth = projected[point + 2];
      if (depth < -.4) continue;
      ctx.beginPath();
      ctx.arc(projected[point], projected[point + 1], Math.min(2.1, 1.05 + depth * .44), 0, circle);
      ctx.fill();
    }
  }
}
