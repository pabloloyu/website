// Adapted from the public Lumis demo. The two Pexels clips have no audio.
// Healthcare by Andrey Kirievskiy (3197799), packaging by Amar Preciado (8633310).
// These are hand-annotated boxes in the video's original 16:9 frame.
export type Box = readonly [x: number, y: number, width: number, height: number];
export type Keyframe = readonly [time: number, ...box: Box];
export type Clip = {
  duration: number;
  video: string;
  poster: string;
  tracks: readonly (readonly Keyframe[])[];
};

export function boxesAt(tracks: Clip["tracks"], time: number) {
  return tracks.flatMap((track, index) => {
    const end = track.findIndex(([stamp]) => stamp >= time);
    if (end < 0 || (end === 0 && track[0][0] > time)) return [];
    const a = track[Math.max(0, end - 1)];
    const b = track[end];
    const mix = a[0] === b[0] ? 0 : (time - a[0]) / (b[0] - a[0]);
    const interpolate = (axis: 1 | 2 | 3 | 4) => a[axis] + (b[axis] - a[axis]) * mix;
    return [{ id: index, box: [interpolate(1), interpolate(2), interpolate(3), interpolate(4)] as Box }];
  });
}

export const clips: Record<"healthcare" | "factory", Clip> = {
  healthcare: {
    duration: 6.64,
    video: "/companies/lumis/healthcare.mp4",
    poster: "/companies/lumis/healthcare.webp",
    tracks: [
      [[0, .178, .342, .148, .36], [1.6, .173, .345, .156, .36], [3.4, .178, .35, .151, .36], [5.2, .177, .342, .152, .36], [6.64, .176, .343, .154, .358]],
      [[0, .241, .353, .102, .307], [2.4, .24, .355, .104, .31], [4.6, .242, .358, .101, .313], [6.64, .24, .352, .104, .314]],
      [[0, .484, .353, .08, .201], [2.4, .48, .357, .085, .198], [4.6, .485, .355, .083, .203], [6.64, .48, .353, .085, .201]],
      [[0, .535, .362, .066, .181], [2.4, .536, .366, .065, .18], [4.6, .535, .36, .066, .185], [6.64, .536, .365, .066, .18]],
      [[0, .665, .315, .063, .14], [3.4, .666, .318, .063, .14], [6.64, .665, .315, .063, .14]],
      [
        [2.7, .924, .288, .029, .182], [3, .914, .288, .036, .19], [3.5, .898, .284, .039, .201],
        [4, .885, .286, .04, .207], [4.5, .874, .28, .043, .214], [5, .876, .276, .045, .222],
        [5.5, .884, .272, .045, .23], [6, .892, .271, .047, .239], [6.64, .899, .268, .051, .255],
      ],
    ],
  },
  factory: {
    duration: 5.83,
    video: "/companies/lumis/factory-ceiling.mp4",
    poster: "/companies/lumis/factory-ceiling.webp",
    tracks: [
      [
        [0, 0.1, 0.245, 0.2, 0.285], [0.8, 0.1, 0.245, 0.165, 0.3], [1.6, 0.1, 0.24, 0.165, 0.325],
        [2.4, 0.1, 0.24, 0.16, 0.325], [3.2, 0.1, 0.24, 0.24, 0.325], [4, 0.1, 0.24, 0.18, 0.32],
        [4.8, 0.1, 0.255, 0.21, 0.31], [5.84, 0.1, 0.265, 0.245, 0.285],
      ],
      [
        [0, 0.218, 0, 0.148, 0.285], [0.8, 0.218, 0, 0.17, 0.39], [1.6, 0.218, 0, 0.205, 0.315],
        [2.4, 0.218, 0, 0.15, 0.285], [3.2, 0.218, 0, 0.16, 0.31], [4, 0.218, 0, 0.165, 0.305],
        [4.8, 0.21, 0, 0.155, 0.42], [5.84, 0.21, 0, 0.178, 0.33],
      ],
      [
        [0, 0.6, 0.12, 0.19, 0.405], [0.8, 0.59, 0.13, 0.175, 0.395], [1.6, 0.595, 0.145, 0.165, 0.385],
        [2.4, 0.565, 0.165, 0.17, 0.345], [3.2, 0.575, 0.195, 0.15, 0.31], [4, 0.58, 0.2, 0.14, 0.3],
        [4.8, 0.58, 0.2, 0.145, 0.305], [5.84, 0.58, 0.205, 0.17, 0.3],
      ],
      [
        [0, 0.47, 0.59, 0.205, 0.225], [0.8, 0.485, 0.55, 0.187, 0.26], [1.6, 0.49, 0.54, 0.18, 0.27],
        [2.4, 0.485, 0.56, 0.185, 0.25], [3.2, 0.53, 0.56, 0.145, 0.25], [4, 0.487, 0.615, 0.185, 0.215],
        [4.8, 0.477, 0.605, 0.195, 0.2], [5.84, 0.485, 0.55, 0.185, 0.255],
      ],
      [
        [0, 0.13, 0.745, 0.14, 0.225], [0.8, 0.13, 0.745, 0.14, 0.225], [1.6, 0.13, 0.745, 0.14, 0.225],
        [2.4, 0.13, 0.72, 0.145, 0.245], [3.2, 0.135, 0.705, 0.15, 0.245], [4, 0.14, 0.675, 0.16, 0.255],
        [4.8, 0.145, 0.66, 0.16, 0.255], [5.84, 0.145, 0.65, 0.165, 0.265],
      ],
      [
        [0, 0.245, 0.745, 0.187, 0.255], [0.8, 0.255, 0.77, 0.175, 0.23], [1.6, 0.255, 0.79, 0.175, 0.21],
        [2.4, 0.255, 0.78, 0.185, 0.22], [3.2, 0.255, 0.725, 0.215, 0.275], [4, 0.25, 0.755, 0.177, 0.245],
        [4.8, 0.25, 0.755, 0.172, 0.245], [5.84, 0.25, 0.79, 0.18, 0.21],
      ],
    ],
  },
};

// Everyone who enters these recordings stays until the end. Once the Nth
// person has been on screen for two seconds, the example alert would fire.
export function alertTime(clip: Clip, threshold: number) {
  const entered = clip.tracks[threshold - 1]?.[0][0];
  return entered !== undefined && entered + 2 <= clip.duration ? entered + 2 : null;
}
