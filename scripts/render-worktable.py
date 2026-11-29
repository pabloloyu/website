#!/usr/bin/env python3
"""Render the homepage engraving loop with Python, NumPy, OpenCV and FFmpeg.

Run from any directory: python scripts/render-worktable.py [wide|mobile]
"""

import argparse
import math
import subprocess
import tempfile
from pathlib import Path

import cv2
import numpy as np


ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'public/images/worktable'
OUTPUT = ROOT / 'public/media/worktable'
FPS = 24
SHOT = 6
PAPER = np.array([226, 238, 249], np.float32)  # BGR
EDITIONS = {
    'wide': ((1600, 720), ('landscape', 'build', 'operate')),
    'mobile': ((900, 600), ('portrait', 'build-mobile', 'operate-mobile')),
}
# Normalized coordinates in the original illustrations and their mobile crops.
GESTURES = {
    'wide': [
        ((.572, .528), (.630, .340)),
        ((.666, .480), (.720, .300)),
        ((.695, .484), (.793, .555), (.638, .909), (.804, .148)),
    ],
    'mobile': [
        ((.366, .528), (.465, .340)),
        ((.515, .480), (.600, .300)),
        ((.547, .484), (.696, .555), (.463, .909), (.707, .148)),
    ],
}


def smooth(t):
    t = np.clip(t, 0., 1.)
    return t * t * (3. - 2. * t)


def noise(size, seed):
    # A fixed pattern follows the paper, avoiding animated grain or shimmer.
    rng = np.random.default_rng(seed)
    coarse = cv2.resize(rng.uniform(-1, 1, (12, 21)).astype('f'), size,
                        interpolation=cv2.INTER_CUBIC)
    fine = cv2.resize(rng.uniform(-1, 1, (48, 76)).astype('f'), size,
                      interpolation=cv2.INTER_CUBIC)
    return .70 * coarse + .30 * fine


def ink_drawing(image, edition):
    """Hand-registered translucent inks, keyed to the 1002×668 detail crop."""
    h, w = image.shape[:2]

    def register(points):
        coords = np.array(points, dtype='f')
        if edition == 'wide':
            # The mobile artwork is the rightmost 1262 px of the 1870 px master.
            coords *= 841 / 668
            coords[:, 0] += 608
            coords *= (w / 1870, h / 841)
        else:
            coords *= (w / 1002, h / 668)
        return np.round(coords * 16).astype('int32')

    color = image.astype('f')
    mask = np.zeros((h, w), dtype='uint8')

    def wash(points, transmittance, feather=0):
        mask.fill(0)
        cv2.fillPoly(mask, [register(points)], 255, cv2.LINE_AA, shift=4)
        ink = cv2.GaussianBlur(mask, (0, 0), feather) if feather else mask
        # Multiplying the ink into the stock keeps each etched line and paper fiber.
        color[:] *= 1 + ink[..., None] / 255. * (np.array(transmittance, dtype='f') - 1)

    # Soft sienna on the drafter's hand and fingers, ending before the blue cuff.
    wash([(340,190),(377,146),(400,122),(449,118),(510,123),(548,112),(577,111),
          (610,132),(631,164),(618,187),(594,210),(544,236),(501,250),(486,279),
          (457,302),(406,320),(385,310),(357,287),(343,252)], (.84,.93,1.), 8)
    # Four printed cells. Their centers retain the original pencil texture.
    wash([(505,380),(598,411),(565,487),(474,455)], (1.,.88,.65))
    wash([(692,370),(770,394),(759,418),(681,396)], (.77,.94,.84))
    wash([(677,405),(755,430),(745,456),(666,431)], (.66,.80,1.))
    wash([(590,567),(675,596),(663,624),(579,596)], (.70,.86,.96))
    mask.fill(0)
    cv2.polylines(mask,[register([(367,353),(381,357),(399,361),(415,367),
                                  (430,376),(444,387),(456,401),(469,420),(480,435)])],
                  False, 255, max(1,round(h / 390)), cv2.LINE_AA, shift=4)
    color *= 1 + mask[..., None] / 255. * (np.array([.84,.69,.43], dtype='f') - 1)
    return np.clip(color, 0, 255).astype('uint8')


class Plate:
    def __init__(self, index, edition, name):
        self.index = index
        size, _ = EDITIONS[edition]
        self.width, self.height = size
        self.anchors = GESTURES[edition][index]
        src = cv2.imread(str(ART / (name + '.webp')))
        if src is None:
            raise FileNotFoundError(name)
        self.color = cv2.resize(src, size, interpolation=cv2.INTER_AREA)
        # Normalize the stock across the three differently printed originals.
        original_paper = np.median(src[:32, :32], axis=(0, 1))
        if np.min(original_paper) > 175:
            self.color = np.clip(self.color.astype('f') + PAPER - original_paper,
                                 0, 255).astype('uint8')
        luminance = cv2.cvtColor(self.color, cv2.COLOR_BGR2GRAY)
        self.etch = np.clip(luminance[..., None] * (PAPER / 240.), 0, 255).astype('uint8')
        if index == 0:
            self.color = ink_drawing(self.color, edition)

        y, x = np.indices((self.height, self.width), dtype='f')
        self.x, self.y = x, y
        u, v = x / self.width, y / self.height
        point, wrist = self.anchors[:2]
        distance = np.hypot((u - point[0]) * self.width / self.height * .76, v - point[1])
        texture = noise(size, index + 41)
        self.ink_front = (distance + .10 * texture
                          + .028 * np.sin(19 * u + 9 * v)) / max(1., distance.max())
        self.turn = (.80 * u + .20 * (1 - v) + .052 * texture).astype('f')

        def weight(center, radius_x, radius_y):
            return np.exp(-.5 * (((u - center[0]) * self.width / self.height / radius_x) ** 2
                                 + ((v - center[1]) / radius_y) ** 2)).astype('f')

        self.subject = np.maximum(weight(point, .155, .130),
                                  .69 * weight(wrist, .180, .180))
        if index == 2:
            self.cable = weight(self.anchors[2], .225, .108)
            lamp_x, _ = self.anchors[3]
            # Clip to the amber ink so a tiny electrical pulse stays inside the lamps.
            b, g, r = cv2.split(self.color.astype('f'))
            amber = np.clip((r - b - 32) / 54, 0., 1.)
            lamp_regions = sum(weight((lamp_x, cy), .037, .021) for cy in (.148, .258, .344))
            self.lamps = np.clip(amber * lamp_regions * 20, 0, 20).astype('uint8')
        self.ones = np.ones((self.height, self.width), dtype='f')

    def print_color(self, t):
        amount = smooth((t - .25) / 3.6)
        mask = smooth((amount * 1.42 - .15 - self.ink_front) / .18)
        frame = cv2.blendLinear(self.etch, self.color, self.ones - mask, mask)
        if self.index == 2:
            pulse = (.5 - .5 * math.cos(2 * math.pi * t / 2.4)) * amount
            glow = (self.lamps * pulse).astype('uint8')
            frame = cv2.add(frame, cv2.merge((glow // 5, glow // 2, glow)))
        return frame

    def pencil_offset(self, t):
        progress = smooth((t - .45) / 3.)
        return (.040 * self.height * progress,
                self.height * (.012 * progress - .009 * math.sin(math.pi * progress)))

    def frame(self, t):
        if t == 0:
            return self.etch
        image = self.print_color(t)
        h = self.height
        if self.index == 0:
            dx, dy = self.pencil_offset(t)
        elif self.index == 1:
            seat = smooth((t - .4) / 2.75)
            ease_back = smooth((t - 3.05) / .8)
            dx = h * (.007 * seat - .001 * ease_back)
            dy = h * (.023 * seat - .003 * ease_back)
        else:
            plug = smooth((t - .45) / 2.75)
            dx, dy = -.012 * h * plug, -.004 * h * plug

        offset_x, offset_y = dx * self.subject, dy * self.subject
        if self.index == 2:
            # The cable trails the hand briefly and then settles in its socket.
            swing = smooth(t / .65) * math.sin(2.4 * t) * math.exp(-.36 * t)
            offset_x += h * .018 * swing * self.cable
            offset_y += h * .008 * swing * self.cable
        frame = cv2.remap(image, self.x - offset_x, self.y - offset_y, cv2.INTER_LINEAR,
                          borderMode=cv2.BORDER_REPLICATE)
        if self.index == 0 and t > .45:
            tip = np.array(self.anchors[0]) * [self.width, h]
            samples = np.linspace(.45, min(t, 3.45), 24)
            path = [tip + self.pencil_offset(s) for s in samples]
            # Fixed-point antialiasing keeps the short architectural stroke registered
            # where the moving nib touches the drawing.
            if np.linalg.norm(path[-1] - path[0]) > 1:
                cv2.polylines(frame, [np.round(np.array(path) * 16).astype('int32')],
                              False, (139, 78, 38), 1, cv2.LINE_AA, shift=4)
        return frame

    def turn_page(self, frame, next_plate, t):
        # A feathered diagonal pass replaces the previous engraving with clean ink.
        # Endpoint frames are identical at the boundary, including the last-to-first cut.
        progress = smooth((t - 4.95) / .97)
        mask = smooth((progress * 1.42 - .15 - self.turn) / .21)
        return cv2.blendLinear(frame, next_plate.etch, self.ones - mask, mask)


def render(edition):
    size, names = EDITIONS[edition]
    plates = [Plate(i, edition, name) for i, name in enumerate(names)]
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUTPUT) as directory:
        base = Path(directory) / ('studio-' + edition)
        if not cv2.imwrite(str(base.with_suffix('.webp')), plates[0].etch,
                           [cv2.IMWRITE_WEBP_QUALITY, 84]):
            raise RuntimeError('Could not encode poster')
        command = [
            'ffmpeg', '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
            '-f', 'rawvideo', '-pixel_format', 'bgr24', '-video_size', f'{size[0]}x{size[1]}',
            '-framerate', str(FPS), '-i', '-', '-an', '-vf', 'scale=out_color_matrix=bt709',
            '-c:v', 'libx264', '-preset', 'slow', '-threads', '4', '-crf', '24',
            '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-colorspace', 'bt709',
            '-color_trc', 'bt709', '-g', str(FPS * SHOT), '-movflags', '+faststart',
            str(base.with_suffix('.mp4')),
        ]
        with subprocess.Popen(command, stdin=subprocess.PIPE) as ffmpeg:
            for i, plate in enumerate(plates):
                following = plates[(i + 1) % len(plates)]
                for number in range(SHOT * FPS):
                    t = number / FPS
                    frame = plate.frame(t)
                    if t >= 4.95:
                        frame = plate.turn_page(frame, following, t)
                    ffmpeg.stdin.write(frame.tobytes())
            ffmpeg.stdin.close()
            if ffmpeg.wait():
                raise RuntimeError('FFmpeg failed')
        for asset in base.parent.iterdir():
            asset.replace(OUTPUT / asset.name)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('edition', nargs='?', choices=EDITIONS)
    args = parser.parse_args()
    cv2.setNumThreads(3)
    for choice in [args.edition] if args.edition else EDITIONS:
        render(choice)
