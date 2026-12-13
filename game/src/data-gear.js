// ARUS DAWN gear shelf (24 pieces) and contract board (16 orders).
// The cheapest piece of each kind is the free starter gear.

export const GEAR_SHELF = [
  // Rods: power sets cast distance, arc sets the cast trajectory height.
  { id: 'rod-bamboo-jukung', kind: 'rod', name: 'Bamboo Jukung Rod', price: 0, desc: 'Your grandfather\'s bamboo, still true.', stats: { power: 0.35, arc: 0.5 } },
  { id: 'rod-rotan-river', kind: 'rod', name: 'Rotan River Rod', price: 180, desc: 'Whippy rattan that sings on the cast.', stats: { power: 0.5, arc: 0.65 } },
  { id: 'rod-karang-reef', kind: 'rod', name: 'Karang Reef Rod', price: 420, desc: 'Stiff blank for bullying trout off coral.', stats: { power: 0.62, arc: 0.4 } },
  { id: 'rod-arus-runner', kind: 'rod', name: 'Arus Runner Rod', price: 850, desc: 'Built to punch lures across the seam.', stats: { power: 0.78, arc: 0.55 } },
  { id: 'rod-bagan-night', kind: 'rod', name: 'Bagan Night Rod', price: 1400, desc: 'Glow-wrapped guides for dark water work.', stats: { power: 0.86, arc: 0.7 } },
  { id: 'rod-legenda-marlin', kind: 'rod', name: 'Legenda Marlin Rod', price: 2600, desc: 'A legend-grade blank that bends like a bow.', stats: { power: 1, arc: 0.6 } },
  // Lures: depth is the swimming band, action shapes the retrieve.
  { id: 'lure-shell-spoon', kind: 'lure', name: 'Shell Spoon', price: 0, desc: 'A polished shell that flutters and flashes.', stats: { depth: 0.35, action: 'flutter' } },
  { id: 'lure-karang-popper', kind: 'lure', name: 'Karang Popper', price: 150, desc: 'Chugs and spits on the surface like fleeing bait.', stats: { depth: 0.05, action: 'splash' } },
  { id: 'lure-cumi-jig', kind: 'lure', name: 'Cumi Squid Jig', price: 320, desc: 'Sinks glowing into the snapper zone.', stats: { depth: 0.75, action: 'sink' } },
  { id: 'lure-terbang-stick', kind: 'lure', name: 'Terbang Stickbait', price: 640, desc: 'Skips and darts for trevally in the pass.', stats: { depth: 0.15, action: 'splash' } },
  { id: 'lure-dalam-pilchard', kind: 'lure', name: 'Dalam Pilchard', price: 1100, desc: 'A heavy metal pilchard for the drop-off.', stats: { depth: 0.9, action: 'sink' } },
  { id: 'lure-arus-dawn', kind: 'lure', name: 'Arus Dawn Minnow', price: 2000, desc: 'Swims the seam exactly where the giants wait.', stats: { depth: 0.45, action: 'flutter' } },
  // Lines: tolerance is how much tension abuse the line forgives.
  { id: 'line-coconut-fibre', kind: 'line', name: 'Coconut Fibre Line', price: 0, desc: 'Hand-twisted coir, honest and stretchy.', stats: { tolerance: 0.3 } },
  { id: 'line-pasir-mono', kind: 'line', name: 'Pasir Mono Line', price: 160, desc: 'Clear monofilament that vanishes in turquoise.', stats: { tolerance: 0.45 } },
  { id: 'line-karang-braid', kind: 'line', name: 'Karang Braid Line', price: 450, desc: 'Braided to saw through coral contact.', stats: { tolerance: 0.6 } },
  { id: 'line-arus-heavy', kind: 'line', name: 'Arus Heavy Line', price: 900, desc: 'Thick line for hauling against the current.', stats: { tolerance: 0.75 } },
  { id: 'line-baja-leader', kind: 'line', name: 'Baja Leader Line', price: 1500, desc: 'Wire-tipped against barracuda teeth.', stats: { tolerance: 0.88 } },
  { id: 'line-sutera-legenda', kind: 'line', name: 'Sutera Legenda Line', price: 2800, desc: 'Silk-smooth, near unbreakable, absurdly dear.', stats: { tolerance: 1 } },
  // Baits: attract biases the bite toward rarer fish in its tag zone.
  { id: 'bait-rice-cake', kind: 'bait', name: 'Rice Cake Bait', price: 0, desc: 'Village staple; everything nibbles it.', stats: { attract: 0.2, tag: 'any' } },
  { id: 'bait-udang-shrimp', kind: 'bait', name: 'Udang Shrimp Bait', price: 140, desc: 'Fresh shrimp for reef mouths.', stats: { attract: 0.4, tag: 'reef' } },
  { id: 'bait-cumi-strip', kind: 'bait', name: 'Cumi Strip Bait', price: 380, desc: 'Squid strips that pelagics cannot ignore.', stats: { attract: 0.55, tag: 'pelagic' } },
  { id: 'bait-ikan-bilis', kind: 'bait', name: 'Ikan Bilis Bait', price: 720, desc: 'Anchovy mash that fires up the surface.', stats: { attract: 0.65, tag: 'surface' } },
  { id: 'bait-kerang-bottom', kind: 'bait', name: 'Kerang Bottom Bait', price: 1200, desc: 'Crushed shellfish for deep bottom dwellers.', stats: { attract: 0.8, tag: 'bottom' } },
  { id: 'bait-emas-legend', kind: 'bait', name: 'Emas Legend Bait', price: 2400, desc: 'A secret golden recipe whispered by old captains.', stats: { attract: 1, tag: 'any' } },
];

export const STARTER_GEAR = {
  rod: 'rod-bamboo-jukung',
  lure: 'lure-shell-spoon',
  line: 'line-coconut-fibre',
  bait: 'bait-rice-cake',
};

// Contracts: deliver count fish of speciesId at or above minKg.
// unlockSpot contracts open new water when completed.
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
];

export function gearById(id) {
  return GEAR_SHELF.find((gear) => gear.id === id) || null;
}

export function contractById(id) {
  return CONTRACT_BOARD.find((contract) => contract.id === id) || null;
}
