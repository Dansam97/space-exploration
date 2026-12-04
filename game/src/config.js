// Kestrel Survey — configuration: sector layout, palette, tuning, names.
// Every site is hand-placed, so each screenshot is reproducible frame by frame.
// Original fiction: the survey vessel Kestrel charts the unmapped Verge.

export const VIEW = { width: 1280, height: 720 };
export const SECTOR = { width: 3600, height: 2400 };
export const STARFIELD_SEED = 20261204;
export const SITE_COUNT = 12;

export const SHIP_TUNING = {
  accel: 150, // px per second squared while thrusting
  maxSpeed: 330,
  drag: 0.12, // gentle space drag so drift decays instead of lasting forever
  turnRate: 3.6, // radians per second
  radius: 14,
  thrustFuelPerSec: 5,
  scanFuelCost: 2,
  scanRange: 170, // extra reach beyond a site's own radius
  scanSeconds: 1.2,
};

export const PALETTE = {
  spaceTop: '#070b1d',
  spaceBottom: '#0d1230',
  hudPanel: 'rgba(8, 14, 34, 0.82)',
  hudBorder: '#3d5a8a',
  hudText: '#cfe3ff',
  hudDim: '#7f9cc4',
  accent: '#ffd166',
  accentCyan: '#5ee6d8',
  danger: '#ff5d5d',
  ok: '#7dffa8',
  logText: '#b8d0f0',
};

export const STARS = [
  { name: 'Halcyon', x: 600, y: 500, radius: 46, color: '#ffe9a8', glow: '#ffca3a' },
  { name: 'Mirell', x: 1500, y: 420, radius: 40, color: '#ffb37a', glow: '#ff7a2a' },
  { name: 'Varkesh', x: 2600, y: 700, radius: 44, color: '#ff9a8a', glow: '#e8384f' },
  { name: 'Ilyra', x: 900, y: 1700, radius: 38, color: '#bcd8ff', glow: '#4f8dff' },
  { name: 'Thessan', x: 2400, y: 1800, radius: 42, color: '#d9b8ff', glow: '#9a5cff' },
];

// Planets orbit their star: angle advances with mission time, so the map is alive.
export const PLANETS = [
  { id: 'tarn', name: 'Tarn', kind: 'planet', star: 0, orbitRadius: 200, angle0: 0.6, orbitSpeed: 0.02, radius: 26, color: '#b0623a', dark: '#5e2f1c', detail: 'cratered', data: 30, ore: 10, blurb: 'Cratered iron world. Old impact glass glints under the survey lamp.' },
  { id: 'sable', name: 'Sable', kind: 'planet', star: 1, orbitRadius: 220, angle0: 2.4, orbitSpeed: 0.016, radius: 30, color: '#d9a75e', dark: '#8a6428', detail: 'dunes', data: 35, ore: 15, blurb: 'Dune sea that never settles. Buried metal sings to the scanner.' },
  { id: 'mirell-prime', name: 'Mirell Prime', kind: 'planet', star: 1, orbitRadius: 330, angle0: 4.2, orbitSpeed: 0.011, radius: 34, color: '#3f8fd2', dark: '#174a75', detail: 'ocean', data: 45, ore: 5, blurb: 'One ocean, no land. Something vast moves beneath the swell.' },
  { id: 'varkesh-2', name: 'Varkesh-2', kind: 'planet', star: 2, orbitRadius: 210, angle0: 1.1, orbitSpeed: 0.018, radius: 28, color: '#c23b2a', dark: '#571410', detail: 'lava', data: 40, ore: 20, blurb: 'Lava rivers under a thin crust. The heat alone is worth charting.' },
  { id: 'ilyra-veil', name: "Ilyra's Veil", kind: 'planet', star: 3, orbitRadius: 250, angle0: 3.5, orbitSpeed: 0.012, radius: 48, color: '#4fb8a6', dark: '#1d5e54', detail: 'bands', ring: true, data: 55, ore: 5, blurb: 'Ringed gas giant. Its bands hide a calm eye the charts never named.' },
  { id: 'thessan-minor', name: 'Thessan Minor', kind: 'planet', star: 4, orbitRadius: 215, angle0: 5.3, orbitSpeed: 0.015, radius: 24, color: '#a8c8e8', dark: '#4a6a8a', detail: 'ice', data: 35, ore: 10, blurb: 'Ice moon with a warm heart. Geysers vent on a slow, patient clock.' },
];

export const FIXED_SITES = [
  { id: 'waystation', name: 'Waystation Halcyon', kind: 'station', x: 780, y: 660, radius: 30, color: '#ffd166', data: 0, ore: 0, blurb: 'Home berth. Refuel and patch the hull here — no questions asked.' },
  { id: 'choir', name: 'The Shattered Choir', kind: 'belt', x: 1800, y: 1150, radius: 260, color: '#9a8a7a', data: 25, ore: 40, blurb: 'A dead world, sung apart. Ore drifts in the wreck-field.' },
  { id: 'giants', name: 'Grave of Giants', kind: 'belt', x: 2900, y: 1450, radius: 220, color: '#7a8a9a', data: 25, ore: 35, blurb: 'Hull-ribs of ships older than the Verge. Salvage with care.' },
  { id: 'meridian', name: 'SS Meridian', kind: 'derelict', x: 2150, y: 850, radius: 26, color: '#c8b8a8', data: 60, ore: 15, blurb: 'Derelict colony ship, crew log intact. Her last entry ends mid-sentence.' },
  { id: 'whisper', name: 'The Whisper', kind: 'anomaly', x: 3050, y: 2050, radius: 40, color: '#c98aff', data: 80, ore: 0, blurb: 'A signal with no source, counting down in a language of primes.' },
  { id: 'listening-post', name: 'Listening Post K-9', kind: 'outpost', x: 1250, y: 2050, radius: 24, color: '#8affc9', data: 50, ore: 10, blurb: 'Abandoned ear to the dark. Its dishes still turn toward the Whisper.' },
];

export const ASTEROID_BELTS = [
  { siteId: 'choir', count: 26, seed: 777 },
  { siteId: 'giants', count: 22, seed: 4242 },
];

export const CONTROLS = [
  ['W / Up', 'thrust'],
  ['A D / Left Right', 'steer'],
  ['E', 'scan site'],
  ['Click', 'set nav marker'],
  ['Enter', 'launch / restart'],
  ['P', 'pause'],
];

export const SHIP_NAME = 'SV Kestrel';
export const SECTOR_NAME = 'The Verge';
export const GAME_TITLE = 'KESTREL SURVEY';
export const GAME_SUBTITLE = 'Charting the unmapped Verge — twelve sites, one tank of nerve.';
