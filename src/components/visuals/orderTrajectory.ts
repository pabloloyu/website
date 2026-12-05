type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];

const curves: readonly Curve[] = [
  [[-.10, .85], [.05, .85], [.12, .73], [.30, .73]],
  [[.30, .73], [.43, .73], [.53, .64], [.48, .51]],
  [[.48, .51], [.43, .37], [.23, .35], [.32, .22]],
  [[.32, .22], [.42, .08], [.56, .20], [.62, .35]],
  [[.62, .35], [.68, .53], [.78, .58], [.84, .47]],
  [[.84, .47], [.94, .30], [.91, .19], [1.07, .15]],
];

export const orderStops = [.19, .40, .65, .78] as const;

export function orderPoint(progress: number): Point {
  const offset = Math.min(Math.max(progress, 0), 1) * curves.length;
  const index = Math.min(Math.floor(offset), curves.length - 1);
  const t = offset - index;
  const u = 1 - t;
  const [a, b, c, d] = curves[index];

  return [
    u ** 3 * a[0] + 3 * u ** 2 * t * b[0] + 3 * u * t ** 2 * c[0] + t ** 3 * d[0],
    u ** 3 * a[1] + 3 * u ** 2 * t * b[1] + 3 * u * t ** 2 * c[1] + t ** 3 * d[1],
  ];
}

const samples = Array.from({ length: 91 }, (_, index) => orderPoint(index / 90));

export function orderOutline(spread: number) {
  const shifted = (point: Point, index: number, sign: number) => {
    const offset = .35 + .65 * Math.sin(Math.PI * index / (samples.length - 1));
    return `${(point[0] * 100).toFixed(2)}% ${((point[1] + sign * spread * offset) * 100).toFixed(2)}%`;
  };
  return `polygon(${[
    ...samples.map((point, index) => shifted(point, index, -1)),
    ...samples.map((point, index) => shifted(point, index, 1)).reverse(),
  ].join(", ")})`;
}

function paintFibers(context: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = context.createLinearGradient(0, height * .68, width, height * .25);
  gradient.addColorStop(0, "#3154f724");
  gradient.addColorStop(.18, "#5b60ff");
  gradient.addColorStop(.40, "#4fcfff");
  gradient.addColorStop(.58, "#a3a0ff");
  gradient.addColorStop(.77, "#5fdcff");
  gradient.addColorStop(1, "#356dff0d");
  context.strokeStyle = gradient;

  for (let line = -17; line <= 17; line += 1) {
    context.beginPath();
    context.globalAlpha = .48 - Math.abs(line) * .015;
    context.lineWidth = line === 0 ? 1.55 : .75;

    samples.forEach(([x, y], index) => {
      const t = index / (samples.length - 1);
      const extent = .27 + .73 * Math.sin(Math.PI * t);
      const bend = Math.sin(t * 8.5 + line * .04);
      context.lineTo(
        x * width + line * width * .0016 * bend * extent,
        y * height + line * height * .0035 * extent,
      );
    });

    context.stroke();
  }

  context.globalAlpha = 1;
  for (const stop of orderStops) {
    const [x, y] = orderPoint(stop);
    context.beginPath();
    context.arc(x * width, y * height, 5.5, 0, Math.PI * 2);
    context.fillStyle = "#101e40";
    context.fill();
    context.lineWidth = 1;
    context.strokeStyle = "#88b8fa";
    context.stroke();
  }
}

export function createOrderTrajectory(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  const backdrop = document.createElement("canvas");
  const ink = backdrop.getContext("2d");
  if (!context || !ink) return;

  let width = 0;
  let height = 0;
  let scale = 0;
  let previous = -1;

  return function draw(position: number) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (!w || !h) return;

    if (width !== w || height !== h || scale !== dpr) {
      width = w;
      height = h;
      scale = dpr;
      canvas.width = backdrop.width = Math.max(1, Math.round(width * scale));
      canvas.height = backdrop.height = Math.max(1, Math.round(height * scale));
      ink.setTransform(backdrop.width / width, 0, 0, backdrop.height / height, 0, 0);
      paintFibers(ink, width, height);
      previous = -1;
    }

    if (Math.abs(previous - position) < .001) return;
    previous = position;

    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(backdrop, 0, 0);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

    const step = Math.min(Math.floor(position), orderStops.length - 2);
    const travel = orderStops[step] + (orderStops[step + 1] - orderStops[step]) * (position - step);
    const [x, y] = orderPoint(travel);
    const tail = Math.max(0, travel - .14);
    const [fromX, fromY] = orderPoint(tail);
    const sheen = context.createLinearGradient(fromX * width, fromY * height, x * width, y * height);
    sheen.addColorStop(0, "#537aff00");
    sheen.addColorStop(.55, "#58b7ff");
    sheen.addColorStop(1, "#effdff");
    context.beginPath();
    for (let i = 0; i <= 24; i += 1) {
      const [px, py] = orderPoint(tail + (travel - tail) * i / 24);
      context.lineTo(px * width, py * height);
    }
    context.strokeStyle = sheen;
    context.lineWidth = 2.7;
    context.stroke();

    const centerX = x * width;
    const centerY = y * height;
    const aura = context.createRadialGradient(centerX, centerY, 1, centerX, centerY, 36);
    aura.addColorStop(0, "#e8fbff");
    aura.addColorStop(.2, "#7ad8ffbb");
    aura.addColorStop(1, "#58aeff00");
    context.fillStyle = aura;
    context.fillRect(centerX - 37, centerY - 37, 74, 74);
    context.beginPath();
    context.arc(centerX, centerY, 12.5, 0, Math.PI * 2);
    context.lineWidth = 1;
    context.strokeStyle = "#aeebffd9";
    context.stroke();
    context.beginPath();
    context.arc(centerX, centerY, 4.1, 0, Math.PI * 2);
    context.fillStyle = "#f2ffff";
    context.fill();

    canvas.dataset.flowPosition = position.toFixed(3);
  };
}
