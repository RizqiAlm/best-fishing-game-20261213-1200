// Spots (14) + times; arus = current strength.

export const SPOT_TABLE = [
  {
    id: 'mangrove-mouth', name: 'Mangrove Mouth', feature: 'mangrove',
    blurb: 'Milkfish roll at dawn.',
    depthM: 4, arus: 0.3, locked: false, unlockContract: null,
    palette: { skyTop: '#7fd4e8', skyBot: '#fdf3d0', seaTop: '#3fbfae', seaBot: '#1e7d78', sand: '#f2e2b8' },
  },
  {
    id: 'coral-garden', name: 'Coral Garden', feature: 'coral',
    blurb: 'Trout and parrotfish.',
    depthM: 12, arus: 0.25, locked: false, unlockContract: null,
    palette: { skyTop: '#5fc9f2', skyBot: '#e8fbff', seaTop: '#2ec4d8', seaBot: '#14708f', sand: '#f7ecc8' },
  },
  {
    id: 'volcanic-drop', name: 'Volcanic Drop-off', feature: 'volcano',
    blurb: 'Snapper hold deep.',
    depthM: 60, arus: 0.55, locked: false, unlockContract: null,
    palette: { skyTop: '#6fb7e8', skyBot: '#ffe9c9', seaTop: '#2a8fc4', seaBot: '#123f6e', sand: '#4a4238' },
  },
  {
    id: 'current-seam', name: 'Current Seam', feature: 'open',
    blurb: 'Pelagics patrol the line.',
    depthM: 80, arus: 1, locked: false, unlockContract: null,
    palette: { skyTop: '#4fb2ec', skyBot: '#eaf7ff', seaTop: '#1fa8c9', seaBot: '#0d4d7d', sand: '#e8d9ae' },
  },
  {
    id: 'bagan-lights', name: 'Bagan Lights', feature: 'bagan',
    blurb: 'Glowing, thick with scad.',
    depthM: 20, arus: 0.35, locked: false, unlockContract: null,
    palette: { skyTop: '#2a3a6e', skyBot: '#7d6ba8', seaTop: '#1e5a78', seaBot: '#0d2c47', sand: '#8a7a5c' },
  },
  {
    id: 'hidden-lagoon', name: 'Hidden Lagoon', feature: 'lagoon',
    blurb: 'Still turquoise bowl.',
    depthM: 9, arus: 0.1, locked: true, unlockContract: 'lagoon-key',
    palette: { skyTop: '#8fe3d8', skyBot: '#fff7da', seaTop: '#4fe0c0', seaBot: '#1a8f7d', sand: '#fdf0c4' },
  },
  {
    id: 'reef-pass', name: 'Reef Pass', feature: 'reef',
    blurb: 'Trevally ambush tide.',
    depthM: 25, arus: 0.8, locked: true, unlockContract: 'pass-keeper',
    palette: { skyTop: '#63c7e8', skyBot: '#ffe3c2', seaTop: '#25b5b0', seaBot: '#0f5f7d', sand: '#f2dfae' },
  },
  {
    id: 'river-estuary', name: 'River Estuary', feature: 'estuary',
    blurb: 'Mullet graze mudflats.',
    depthM: 5, arus: 0.45, locked: false, unlockContract: null,
    palette: { skyTop: '#93d8c9', skyBot: '#fdf0cd', seaTop: '#57b89a', seaBot: '#2c6e5e', sand: '#e5d3a3' },
  },
  {
    id: 'pearl-beds', name: 'Pearl Beds', feature: 'pearl',
    blurb: 'Shells glint on pale sand.',
    depthM: 18, arus: 0.35, locked: true, unlockContract: 'pearl-diver',
    palette: { skyTop: '#8fd8ec', skyBot: '#fff0e0', seaTop: '#4fc9c0', seaBot: '#1e7d8c', sand: '#f7e8d0' },
  },
  {
    id: 'turtle-cove', name: 'Turtle Cove', feature: 'turtle',
    blurb: 'Turtles graze seagrass.',
    depthM: 7, arus: 0.2, locked: false, unlockContract: null,
    palette: { skyTop: '#7fe0d8', skyBot: '#fdf6d8', seaTop: '#3fd0a8', seaBot: '#177d6e', sand: '#f2e6bc' },
  },
  {
    id: 'storm-reef', name: 'Storm Reef', feature: 'storm',
    blurb: 'Hunters ride the wash.',
    depthM: 30, arus: 0.85, locked: true, unlockContract: 'storm-rider',
    palette: { skyTop: '#7db8d8', skyBot: '#e8f0e8', seaTop: '#2e9cb8', seaBot: '#14506e', sand: '#d8d2b8' },
  },
  {
    id: 'moon-channel', name: 'Moon Channel', feature: 'moon',
    blurb: 'Silver moon channel.',
    depthM: 45, arus: 0.6, locked: true, unlockContract: 'moon-tide',
    palette: { skyTop: '#8fb8e8', skyBot: '#f2ecd8', seaTop: '#3a9cc4', seaBot: '#1a4d7d', sand: '#e8dfc0' },
  },
  {
    id: 'kelp-forest', name: 'Kelp Forest', feature: 'kelp',
    blurb: 'Cool green kelp.',
    depthM: 15, arus: 0.4, locked: false, unlockContract: null,
    palette: { skyTop: '#7fd8c8', skyBot: '#f4f8d8', seaTop: '#2eb894', seaBot: '#14665e', sand: '#e2dcb4' },
  },
  {
    id: 'abyss-ledge', name: 'Abyss Ledge', feature: 'abyss',
    blurb: 'Sheer ledge, endless blue.',
    depthM: 120, arus: 0.7, locked: true, unlockContract: 'abyss-legend',
    palette: { skyTop: '#6fb0e0', skyBot: '#ffe8cc', seaTop: '#2484b8', seaBot: '#0d3560', sand: '#cfc4a8' },
  },
];

export const TIME_ORDER = ['dawn', 'noon', 'dusk', 'night'];

export const TIME_TABLE = [
  {
    id: 'dawn', name: 'Dawn', skyTop: '#4a6fc4', skyBot: '#ffb37d',
    sunX: 0.66, sunY: 0.54, sunColor: '#ffd98a', sunR: 118,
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
