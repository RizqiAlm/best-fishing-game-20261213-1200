// ARUS DAWN fishing spots and times of day.
// arus is current strength (0 slack, 1 ripping); palettes stay bright.

export const SPOT_TABLE = [
  {
    id: 'mangrove-mouth', name: 'Mangrove Mouth', feature: 'mangrove',
    blurb: 'Roots and muddy channels where milkfish roll at dawn.',
    depthM: 4, arus: 0.3, locked: false, unlockContract: null,
    palette: { skyTop: '#7fd4e8', skyBot: '#fdf3d0', seaTop: '#3fbfae', seaBot: '#1e7d78', sand: '#f2e2b8' },
  },
  {
    id: 'coral-garden', name: 'Coral Garden', feature: 'coral',
    blurb: 'Sunlit bommies and fans, home to trout and parrotfish.',
    depthM: 12, arus: 0.25, locked: false, unlockContract: null,
    palette: { skyTop: '#5fc9f2', skyBot: '#e8fbff', seaTop: '#2ec4d8', seaBot: '#14708f', sand: '#f7ecc8' },
  },
  {
    id: 'volcanic-drop', name: 'Volcanic Drop-off', feature: 'volcano',
    blurb: 'Black sand plunging into blue, where snapper hold deep.',
    depthM: 60, arus: 0.55, locked: false, unlockContract: null,
    palette: { skyTop: '#6fb7e8', skyBot: '#ffe9c9', seaTop: '#2a8fc4', seaBot: '#123f6e', sand: '#4a4238' },
  },
  {
    id: 'current-seam', name: 'Current Seam', feature: 'open',
    blurb: 'Two currents shear past each other and pelagics patrol the line.',
    depthM: 80, arus: 1, locked: false, unlockContract: null,
    palette: { skyTop: '#4fb2ec', skyBot: '#eaf7ff', seaTop: '#1fa8c9', seaBot: '#0d4d7d', sand: '#e8d9ae' },
  },
  {
    id: 'bagan-lights', name: 'Bagan Lights', feature: 'bagan',
    blurb: 'Lift-net platforms glowing over black water, thick with scad.',
    depthM: 20, arus: 0.35, locked: false, unlockContract: null,
    palette: { skyTop: '#2a3a6e', skyBot: '#7d6ba8', seaTop: '#1e5a78', seaBot: '#0d2c47', sand: '#8a7a5c' },
  },
  {
    id: 'hidden-lagoon', name: 'Hidden Lagoon', feature: 'lagoon',
    blurb: 'A still turquoise bowl behind the reef, whispered about in the village.',
    depthM: 9, arus: 0.1, locked: true, unlockContract: 'lagoon-key',
    palette: { skyTop: '#8fe3d8', skyBot: '#fff7da', seaTop: '#4fe0c0', seaBot: '#1a8f7d', sand: '#fdf0c4' },
  },
  {
    id: 'reef-pass', name: 'Reef Pass', feature: 'reef',
    blurb: 'The gap in the barrier reef where trevally ambush the tide.',
    depthM: 25, arus: 0.8, locked: true, unlockContract: 'pass-keeper',
    palette: { skyTop: '#63c7e8', skyBot: '#ffe3c2', seaTop: '#25b5b0', seaBot: '#0f5f7d', sand: '#f2dfae' },
  },
  {
    id: 'river-estuary', name: 'River Estuary', feature: 'estuary',
    blurb: 'Brackish green water where mullet graze the mudflats.',
    depthM: 5, arus: 0.45, locked: false, unlockContract: null,
    palette: { skyTop: '#93d8c9', skyBot: '#fdf0cd', seaTop: '#57b89a', seaBot: '#2c6e5e', sand: '#e5d3a3' },
  },
];

export const TIME_ORDER = ['dawn', 'noon', 'dusk', 'night'];

export const TIME_TABLE = [
  {
    id: 'dawn', name: 'Dawn', skyTop: '#5a7dc9', skyBot: '#ffb37d',
    sunX: 0.18, sunY: 0.42, sunColor: '#ffd98a', sunR: 34,
    light: 'rgba(255, 178, 110, 0.16)', arusMul: 1.25, starAlpha: 0.15,
  },
  {
    id: 'noon', name: 'Noon', skyTop: '#3fa9e8', skyBot: '#d9f4ff',
    sunX: 0.5, sunY: 0.14, sunColor: '#fff3b0', sunR: 30,
    light: 'rgba(255, 250, 220, 0.06)', arusMul: 0.85, starAlpha: 0,
  },
  {
    id: 'dusk', name: 'Dusk', skyTop: '#4a4a8c', skyBot: '#ff8a5c',
    sunX: 0.82, sunY: 0.44, sunColor: '#ff9a5c', sunR: 38,
    light: 'rgba(255, 130, 80, 0.18)', arusMul: 1.35, starAlpha: 0.3,
  },
  {
    id: 'night', name: 'Night', skyTop: '#101c3d', skyBot: '#2c3a66',
    sunX: 0.72, sunY: 0.18, sunColor: '#f2ecd8', sunR: 24,
    light: 'rgba(30, 45, 95, 0.34)', arusMul: 0.7, starAlpha: 1,
  },
];

export function spotById(id) {
  return SPOT_TABLE.find((spot) => spot.id === id) || null;
}

export function timeById(id) {
  return TIME_TABLE.find((time) => time.id === id) || null;
}
