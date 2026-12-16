// The three Koi & Clockwork scenes and the seven differences hiding in
// each. Coordinates are panel-local: every picture is painted into a
// 600x500 panel, and a difference is a circle (x, y, r) in that space.
// scenes.js paints the left twin plain and the right twin with each
// difference's `id` switched on, so a find is fair from either side.
export const PANEL = { w: 600, h: 500 };

export const LEVELS = [
  {
    key: 'pond',
    title: 'Koi Pond at Dawn',
    subtitle: 'Scene 1 · warm-up ripples',
    seconds: 180,
    differences: [
      { id: 'sun', x: 492, y: 78, r: 44, label: 'the sun loses its rays' },
      { id: 'koi-gold', x: 168, y: 398, r: 46, label: 'the gold koi turns white' },
      { id: 'lotus', x: 430, y: 352, r: 38, label: 'a lotus bloom closes' },
      { id: 'lantern', x: 84, y: 238, r: 36, label: 'the stone lantern goes dark' },
      { id: 'dragonfly', x: 318, y: 150, r: 34, label: 'the dragonfly flies off' },
      { id: 'bridge-flag', x: 270, y: 240, r: 38, label: 'the bridge flag changes colour' },
      { id: 'frog', x: 528, y: 448, r: 34, label: 'the frog hops away' },
    ],
  },
  {
    key: 'tearoom',
    title: 'The Clockwork Tea Room',
    subtitle: 'Scene 2 · gears and steam',
    seconds: 170,
    differences: [
      { id: 'clock', x: 300, y: 108, r: 48, label: 'the clock hands jump an hour' },
      { id: 'cat', x: 118, y: 420, r: 44, label: 'the cat leaves its cushion' },
      { id: 'lamp', x: 492, y: 96, r: 40, label: 'the hanging lamp turns teal' },
      { id: 'teapot', x: 452, y: 252, r: 38, label: 'a teapot vanishes from the shelf' },
      { id: 'cups', x: 268, y: 372, r: 40, label: 'one teacup is missing' },
      { id: 'picture', x: 128, y: 150, r: 44, label: 'the framed print changes' },
      { id: 'gear', x: 540, y: 398, r: 38, label: 'the brass gear loses a tooth ring' },
    ],
  },
  {
    key: 'greenhouse',
    title: 'Aurora Greenhouse',
    subtitle: 'Scene 3 · the quiet hunt',
    seconds: 160,
    differences: [
      { id: 'aurora', x: 300, y: 66, r: 52, label: 'the aurora shifts from green to violet' },
      { id: 'moon', x: 516, y: 84, r: 38, label: 'the moon thins to a crescent' },
      { id: 'butterfly', x: 196, y: 208, r: 34, label: 'the butterfly is gone' },
      { id: 'can', x: 96, y: 430, r: 40, label: 'the watering can turns copper' },
      { id: 'bulb', x: 392, y: 168, r: 32, label: 'one string bulb goes out' },
      { id: 'orchid', x: 486, y: 330, r: 40, label: 'the orchid blooms white' },
      { id: 'fountain', x: 292, y: 402, r: 46, label: 'the fountain jet stops' },
    ],
  },
];
