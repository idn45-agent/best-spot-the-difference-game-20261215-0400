// The three Twin Tides scenes: metadata, difference tables and painters.
// Difference coordinates live in the 600x600 panel space shared by both
// pictures; `r` is the fair click radius around each hidden change.
import { paintMoonlitHarbor } from './paint-harbor.js';
import { paintClockworkGarden } from './paint-garden.js';
import { paintStarObservatory } from './paint-observatory.js';

export const SCENES = [
  {
    id: 'moonlit-harbor',
    name: 'Moonlit Harbor',
    keeperNote: 'The keeper swears the harbour painting changed overnight.',
    timeLimitSeconds: 150,
    hints: 3,
    paint: paintMoonlitHarbor,
    differences: [
      { id: 'harbor-stripe', x: 110, y: 308, r: 32, label: 'A lighthouse stripe turned teal' },
      { id: 'harbor-emblem', x: 340, y: 402, r: 30, label: 'The sun emblem left the mainsail' },
      { id: 'harbor-window', x: 514, y: 322, r: 24, label: 'A harbour window went dark' },
      { id: 'harbor-buoy', x: 205, y: 466, r: 30, label: 'The warning buoy vanished' },
      { id: 'harbor-bird', x: 356, y: 72, r: 26, label: 'One gull flew out of the painting' },
      { id: 'harbor-lantern', x: 285, y: 244, r: 26, label: 'A festival lantern turned violet' },
      { id: 'harbor-cat', x: 150, y: 540, r: 32, label: 'The harbour cat slipped away' },
    ],
  },
  {
    id: 'clockwork-garden',
    name: 'Clockwork Garden',
    keeperNote: 'Someone wound the garden backwards. Eight things are off.',
    timeLimitSeconds: 140,
    hints: 3,
    paint: paintClockworkGarden,
    differences: [
      { id: 'garden-sun-ray', x: 147, y: 60, r: 28, label: 'The gear-sun lost a ray' },
      { id: 'garden-gear', x: 196, y: 196, r: 44, label: 'The great gear turned teal' },
      { id: 'garden-clock-jewel', x: 310, y: 166, r: 30, label: 'The clock jewel changed colour' },
      { id: 'garden-fruit', x: 72, y: 272, r: 26, label: 'A brass gear-fruit is missing' },
      { id: 'garden-window', x: 310, y: 309, r: 26, label: 'The tower window went dark' },
      { id: 'garden-butterfly-spot', x: 472, y: 378, r: 32, label: 'The butterfly lost a wing spot' },
      { id: 'garden-flower-center', x: 92, y: 512, r: 30, label: 'A flower heart turned teal' },
      { id: 'garden-picket', x: 533, y: 548, r: 26, label: 'A fence picket is missing' },
    ],
  },
  {
    id: 'star-observatory',
    name: 'Star Observatory',
    keeperNote: 'The astronomer charted nine changes in the night sky.',
    timeLimitSeconds: 130,
    hints: 3,
    paint: paintStarObservatory,
    differences: [
      { id: 'observatory-planet-ring', x: 478, y: 104, r: 46, label: 'The ringed planet lost its ring' },
      { id: 'observatory-comet', x: 184, y: 97, r: 34, label: 'The comet tail shrank and warmed' },
      { id: 'observatory-constellation-star', x: 362, y: 172, r: 26, label: 'A constellation star went out' },
      { id: 'observatory-planet-moon', x: 122, y: 176, r: 26, label: 'The small planet lost its moon' },
      { id: 'observatory-telescope-stripe', x: 233, y: 312, r: 28, label: 'The telescope stripe turned amber' },
      { id: 'observatory-beacon', x: 466, y: 326, r: 26, label: 'The antenna beacon went dark' },
      { id: 'observatory-rocket-window', x: 544, y: 448, r: 26, label: 'The rocket porthole turned violet' },
      { id: 'observatory-window', x: 141, y: 452, r: 24, label: 'An observatory window went dark' },
      { id: 'observatory-pine', x: 64, y: 500, r: 36, label: 'A pine tree vanished from the hill' },
    ],
  },
];

export function sceneByIndex(index) {
  return SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
}
