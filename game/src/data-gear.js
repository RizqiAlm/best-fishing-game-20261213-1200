// Gear shelf (48) + contract board (36).

export const GEAR_SHELF = [
  // Rods
  { id: 'rod-bamboo-jukung', kind: 'rod', name: 'Bamboo Jukung Rod', price: 0, desc: 'Grandfather\'s bamboo.', stats: { power: 0.35, arc: 0.5 } },
  { id: 'rod-rotan-river', kind: 'rod', name: 'Rotan River Rod', price: 180, desc: 'Whippy singing rattan.', stats: { power: 0.5, arc: 0.65 } },
  { id: 'rod-karang-reef', kind: 'rod', name: 'Karang Reef Rod', price: 420, desc: 'Stiff coral blank.', stats: { power: 0.62, arc: 0.4 } },
  { id: 'rod-arus-runner', kind: 'rod', name: 'Arus Runner Rod', price: 850, desc: 'Punches across seam.', stats: { power: 0.78, arc: 0.55 } },
  { id: 'rod-bagan-night', kind: 'rod', name: 'Bagan Night Rod', price: 1400, desc: 'Glow guides, dark water.', stats: { power: 0.86, arc: 0.7 } },
  { id: 'rod-legenda-marlin', kind: 'rod', name: 'Legenda Marlin Rod', price: 2600, desc: 'Bends like a bow.', stats: { power: 1, arc: 0.6 } },
  { id: 'rod-naga-samudra', kind: 'rod', name: 'Naga Samudra Rod', price: 3400, desc: 'Sea-dragon inlay.', stats: { power: 1, arc: 0.8 } },
  { id: 'rod-cakra-arus', kind: 'rod', name: 'Cakra Arus Rod', price: 4600, desc: 'Fast blank, spears wind.', stats: { power: 1, arc: 0.45 } },
  { id: 'rod-rembulan', kind: 'rod', name: 'Rembulan Rod', price: 5800, desc: 'Moon silver, feather-light.', stats: { power: 1, arc: 0.72 } },
  { id: 'rod-jurang-abyss', kind: 'rod', name: 'Jurang Abyss Rod', price: 7200, desc: 'Built for ledge giants.', stats: { power: 1, arc: 0.55 } },
  // Lures
  { id: 'lure-shell-spoon', kind: 'lure', name: 'Shell Spoon', price: 0, desc: 'Fluttering shell flash.', stats: { depth: 0.35, action: 'flutter' } },
  { id: 'lure-karang-popper', kind: 'lure', name: 'Karang Popper', price: 150, desc: 'Chugs like fleeing bait.', stats: { depth: 0.05, action: 'splash' } },
  { id: 'lure-cumi-jig', kind: 'lure', name: 'Cumi Squid Jig', price: 320, desc: 'Glows to snapper zone.', stats: { depth: 0.75, action: 'sink' } },
  { id: 'lure-terbang-stick', kind: 'lure', name: 'Terbang Stickbait', price: 640, desc: 'Skips for pass trevally.', stats: { depth: 0.15, action: 'splash' } },
  { id: 'lure-dalam-pilchard', kind: 'lure', name: 'Dalam Pilchard', price: 1100, desc: 'Heavy drop-off metal.', stats: { depth: 0.9, action: 'sink' } },
  { id: 'lure-arus-dawn', kind: 'lure', name: 'Arus Dawn Minnow', price: 2000, desc: 'Swims where giants wait.', stats: { depth: 0.45, action: 'flutter' } },
  { id: 'lure-mutiara-glow', kind: 'lure', name: 'Mutiara Glow Jig', price: 2800, desc: 'Pearl jig, pulses beds.', stats: { depth: 0.65, action: 'sink' } },
  { id: 'lure-badai-stick', kind: 'lure', name: 'Badai Storm Stick', price: 3800, desc: 'True in storm wash.', stats: { depth: 0.25, action: 'splash' } },
  { id: 'lure-kelapa-kelp', kind: 'lure', name: 'Kelapa Kelp Spoon', price: 4800, desc: 'Weedless kelp spoon.', stats: { depth: 0.5, action: 'flutter' } },
  { id: 'lure-jurang-glow', kind: 'lure', name: 'Jurang Glow Jig', price: 6000, desc: 'Glows on the abyss ledge.', stats: { depth: 0.95, action: 'sink' } },
  // Lines
  { id: 'line-coconut-fibre', kind: 'line', name: 'Coconut Fibre Line', price: 0, desc: 'Hand-twisted coir.', stats: { tolerance: 0.3 } },
  { id: 'line-pasir-mono', kind: 'line', name: 'Pasir Mono Line', price: 160, desc: 'Vanishes in turquoise.', stats: { tolerance: 0.45 } },
  { id: 'line-karang-braid', kind: 'line', name: 'Karang Braid Line', price: 450, desc: 'Saws through coral.', stats: { tolerance: 0.6 } },
  { id: 'line-arus-heavy', kind: 'line', name: 'Arus Heavy Line', price: 900, desc: 'Hauls against current.', stats: { tolerance: 0.75 } },
  { id: 'line-baja-leader', kind: 'line', name: 'Baja Leader Line', price: 1500, desc: 'Wire vs barracuda teeth.', stats: { tolerance: 0.88 } },
  { id: 'line-sutera-legenda', kind: 'line', name: 'Sutera Legenda Line', price: 2800, desc: 'Silk, near unbreakable.', stats: { tolerance: 1 } },
  { id: 'line-layar-sutra', kind: 'line', name: 'Layar Sutra Line', price: 3600, desc: 'Shrugs off reef rub.', stats: { tolerance: 1 } },
  { id: 'line-pusaka-laut', kind: 'line', name: 'Pusaka Laut Line', price: 4800, desc: 'Blessed, brutally strong.', stats: { tolerance: 1 } },
  { id: 'line-anyaman-baja', kind: 'line', name: 'Anyaman Baja Line', price: 6000, desc: 'Steel-woven, kelp-proof.', stats: { tolerance: 1 } },
  { id: 'line-benang-fajar', kind: 'line', name: 'Benang Fajar Line', price: 7400, desc: 'Dawn-thread, near invisible.', stats: { tolerance: 1 } },
  // Baits
  { id: 'bait-rice-cake', kind: 'bait', name: 'Rice Cake Bait', price: 0, desc: 'Everything nibbles it.', stats: { attract: 0.2, tag: 'any' } },
  { id: 'bait-udang-shrimp', kind: 'bait', name: 'Udang Shrimp Bait', price: 140, desc: 'Shrimp for reef mouths.', stats: { attract: 0.4, tag: 'reef' } },
  { id: 'bait-cumi-strip', kind: 'bait', name: 'Cumi Strip Bait', price: 380, desc: 'Pelagics cannot ignore.', stats: { attract: 0.55, tag: 'pelagic' } },
  { id: 'bait-ikan-bilis', kind: 'bait', name: 'Ikan Bilis Bait', price: 720, desc: 'Fires up the surface.', stats: { attract: 0.65, tag: 'surface' } },
  { id: 'bait-kerang-bottom', kind: 'bait', name: 'Kerang Bottom Bait', price: 1200, desc: 'For deep bottom dwellers.', stats: { attract: 0.8, tag: 'bottom' } },
  { id: 'bait-emas-legend', kind: 'bait', name: 'Emas Legend Bait', price: 2400, desc: 'Secret golden recipe.', stats: { attract: 1, tag: 'any' } },
  { id: 'bait-mutiara-reef', kind: 'bait', name: 'Mutiara Reef Bait', price: 3000, desc: 'Pearl-bed shellfish mash.', stats: { attract: 1, tag: 'reef' } },
  { id: 'bait-sirih-surface', kind: 'bait', name: 'Sirih Surface Bait', price: 3600, desc: 'Betel-scented surface slick.', stats: { attract: 1, tag: 'surface' } },
  { id: 'bait-jurang-bottom', kind: 'bait', name: 'Jurang Bottom Bait', price: 4400, desc: 'Deep ledge offal mix.', stats: { attract: 1, tag: 'bottom' } },
  { id: 'bait-pusaka-pelagic', kind: 'bait', name: 'Pusaka Pelagic Bait', price: 5400, desc: 'Heirloom oil, open-sea draw.', stats: { attract: 1, tag: 'pelagic' } },
  // Reels
  { id: 'reel-kayu-jukung', kind: 'reel', name: 'Kayu Jukung Reel', price: 0, desc: 'Carved wood, honest drag.', stats: { speed: 0.3, drag: 0.3 } },
  { id: 'reel-rotan-spin', kind: 'reel', name: 'Rotan Spin Reel', price: 200, desc: 'Light rattan spool.', stats: { speed: 0.45, drag: 0.4 } },
  { id: 'reel-karang-drag', kind: 'reel', name: 'Karang Drag Reel', price: 500, desc: 'Reef-tough drag washers.', stats: { speed: 0.55, drag: 0.55 } },
  { id: 'reel-arus-runner', kind: 'reel', name: 'Arus Runner Reel', price: 950, desc: 'Fast gears for the seam.', stats: { speed: 0.7, drag: 0.6 } },
  { id: 'reel-bagan-night', kind: 'reel', name: 'Bagan Night Reel', price: 1500, desc: 'Glow spool for dark work.', stats: { speed: 0.75, drag: 0.72 } },
  { id: 'reel-badai-storm', kind: 'reel', name: 'Badai Storm Reel', price: 2300, desc: 'Sealed against storm wash.', stats: { speed: 0.85, drag: 0.82 } },
  { id: 'reel-rembulan', kind: 'reel', name: 'Rembulan Reel', price: 3400, desc: 'Moon-silver, silky retrieve.', stats: { speed: 0.92, drag: 0.9 } },
  { id: 'reel-jurang-abyss', kind: 'reel', name: 'Jurang Abyss Reel', price: 5000, desc: 'Abyss-grade stopping power.', stats: { speed: 1, drag: 1 } },
];

export const STARTER_GEAR = {
  rod: 'rod-bamboo-jukung',
  lure: 'lure-shell-spoon',
  line: 'line-coconut-fibre',
  bait: 'bait-rice-cake',
  reel: 'reel-kayu-jukung',
};

// Contracts; some unlock spots.
export const CONTRACT_BOARD = [
  { id: 'dawn-mackerel', title: 'Dawn Mackerel Run', speciesId: 'indian-mackerel', count: 5, minKg: 0.3, reward: 220, unlockSpot: null, byTime: 'dawn' },
  { id: 'bagan-supper', title: 'Bagan Supper Order', speciesId: 'scad', count: 8, minKg: 0.2, reward: 260, unlockSpot: null, byTime: 'night' },
  { id: 'bandeng-feast', title: 'Bandeng Feast', speciesId: 'milkfish', count: 4, minKg: 1, reward: 380, unlockSpot: null, byTime: null },
  { id: 'estuary-mullet', title: 'Estuary Mullet Basket', speciesId: 'mullet', count: 6, minKg: 0.5, reward: 300, unlockSpot: null, byTime: null },
  { id: 'golden-rabbitfish', title: 'Golden Rabbitfish', speciesId: 'rabbitfish', count: 4, minKg: 0.5, reward: 420, unlockSpot: null, byTime: 'noon' },
  { id: 'emperor-table', title: 'Emperor\'s Table', speciesId: 'emperor-snapper', count: 3, minKg: 2, reward: 700, unlockSpot: null, byTime: null },
  { id: 'red-after-dark', title: 'Red After Dark', speciesId: 'red-snapper', count: 3, minKg: 3, reward: 950, unlockSpot: null, byTime: 'night' },
  { id: 'trout-trophy', title: 'Coral Trout Trophy', speciesId: 'coral-trout', count: 2, minKg: 3, reward: 1100, unlockSpot: null, byTime: null },
  { id: 'parrot-colours', title: 'Parrot Colours', speciesId: 'parrotfish', count: 3, minKg: 1.5, reward: 650, unlockSpot: null, byTime: 'noon' },
  { id: 'seam-skipjack', title: 'Seam Skipjack Haul', speciesId: 'skipjack-tuna', count: 5, minKg: 2, reward: 900, unlockSpot: null, byTime: null },
  { id: 'mahi-cartwheel', title: 'Mahi Cartwheel', speciesId: 'mahi-mahi', count: 2, minKg: 6, reward: 1300, unlockSpot: null, byTime: 'dawn' },
  { id: 'pass-keeper', title: 'Pass Keeper\'s Price', speciesId: 'spanish-mackerel', count: 3, minKg: 4, reward: 1500, unlockSpot: 'reef-pass', byTime: 'dusk' },
  { id: 'lagoon-key', title: 'Key to the Lagoon', speciesId: 'giant-trevally', count: 1, minKg: 12, reward: 2200, unlockSpot: 'hidden-lagoon', byTime: null },
  { id: 'yellowfin-gold', title: 'Yellowfin Gold', speciesId: 'yellowfin-tuna', count: 1, minKg: 15, reward: 2600, unlockSpot: null, byTime: null },
  { id: 'sail-at-dawn', title: 'Sail at Dawn', speciesId: 'sailfish', count: 1, minKg: 20, reward: 3400, unlockSpot: null, byTime: 'dawn' },
  { id: 'marlin-legend', title: 'Black Marlin Legend', speciesId: 'black-marlin', count: 1, minKg: 60, reward: 6000, unlockSpot: null, byTime: 'dusk' },
  { id: 'scad-basket', title: 'Scad Basket', speciesId: 'scad', count: 12, minKg: 0.3, reward: 300, unlockSpot: null, byTime: null },
  { id: 'fusilier-festival', title: 'Fusilier Festival', speciesId: 'fusilier', count: 10, minKg: 0.3, reward: 350, unlockSpot: null, byTime: 'noon' },
  { id: 'threadfin-supper', title: 'Threadfin Supper', speciesId: 'threadfin-bream', count: 6, minKg: 0.6, reward: 480, unlockSpot: null, byTime: null },
  { id: 'longtom-leap', title: 'Longtom Leap', speciesId: 'longtom', count: 4, minKg: 1, reward: 620, unlockSpot: null, byTime: 'dawn' },
  { id: 'milkfish-dawn', title: 'Milkfish at Dawn', speciesId: 'milkfish', count: 6, minKg: 2, reward: 650, unlockSpot: null, byTime: 'dawn' },
  { id: 'surgeon-royal', title: 'Royal Surgeonfish', speciesId: 'surgeonfish', count: 5, minKg: 0.5, reward: 700, unlockSpot: null, byTime: 'noon' },
  { id: 'sweetlips-gold', title: 'Golden Sweetlips', speciesId: 'sweetlips', count: 4, minKg: 2, reward: 800, unlockSpot: null, byTime: 'dusk' },
  { id: 'ribbon-after-dark', title: 'Ribbon After Dark', speciesId: 'ribbonfish', count: 3, minKg: 1.2, reward: 1100, unlockSpot: null, byTime: 'night' },
  { id: 'queenfish-crown', title: 'Queenfish Crown', speciesId: 'queenfish', count: 3, minKg: 3, reward: 1400, unlockSpot: null, byTime: 'dusk' },
  { id: 'grouper-cave', title: 'Cave Grouper', speciesId: 'grouper', count: 2, minKg: 8, reward: 1700, unlockSpot: null, byTime: null },
  { id: 'barracuda-watch', title: 'Barracuda Watch', speciesId: 'barracuda', count: 2, minKg: 6, reward: 1900, unlockSpot: null, byTime: null },
  { id: 'cobia-cruiser', title: 'Cobia Cruiser', speciesId: 'cobia', count: 2, minKg: 10, reward: 2600, unlockSpot: null, byTime: 'noon' },
  { id: 'golden-hoard', title: 'Golden Trevally Hoard', speciesId: 'golden-trevally', count: 2, minKg: 5, reward: 3000, unlockSpot: null, byTime: null },
  { id: 'pearl-diver', title: 'Pearl Diver\'s Toll', speciesId: 'coral-trout', count: 2, minKg: 5, reward: 3200, unlockSpot: 'pearl-beds', byTime: 'noon' },
  { id: 'napoleon-giant', title: 'Napoleon Giant', speciesId: 'napoleon-wrasse', count: 1, minKg: 15, reward: 3600, unlockSpot: null, byTime: 'noon' },
  { id: 'storm-rider', title: 'Storm Rider', speciesId: 'wahoo', count: 1, minKg: 12, reward: 4200, unlockSpot: 'storm-reef', byTime: 'dusk' },
  { id: 'moon-tide', title: 'Moon Tide', speciesId: 'moonfish-opah', count: 1, minKg: 15, reward: 4800, unlockSpot: 'moon-channel', byTime: 'night' },
  { id: 'dogtooth-depths', title: 'Dogtooth Depths', speciesId: 'dogtooth-tuna', count: 1, minKg: 25, reward: 5200, unlockSpot: null, byTime: 'dusk' },
  { id: 'reef-shark-legend', title: 'Reef Shark Legend', speciesId: 'reef-shark', count: 1, minKg: 30, reward: 8000, unlockSpot: null, byTime: 'night' },
  { id: 'abyss-legend', title: 'Abyss Legend', speciesId: 'black-marlin', count: 1, minKg: 100, reward: 10000, unlockSpot: 'abyss-ledge', byTime: 'dusk' },
];

export function gearById(id) {
  return GEAR_SHELF.find((gear) => gear.id === id) || null;
}

export function contractById(id) {
  return CONTRACT_BOARD.find((contract) => contract.id === id) || null;
}
