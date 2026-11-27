// Tuning parameters, dimensions, and color schemes for The Great Gobble Escape.
// The logical playfield is fixed at 1280x720 and scaled smoothly to the browser window.

export const FIELD = {
  width: 1280,
  height: 720,
  groundY: 570,
};

export const STEP = 1 / 60;

export const TURKEY = {
  width: 76,
  height: 64,
  duckHeight: 36,
  baseX: 420,
  jumpVelocity: -660,
  gravity: 1650,
  runSpeed: 420,       // Base world scrolling speed in px/s
  invulnerableTime: 1.8,
  coyoteTime: 0.12,
  jumpBufferTime: 0.12,
};

export const LIVES = 3;
export const TOTAL_DISTANCE = 1000; // Meters to Freedom Forest

export const FARMER = {
  catchDistance: 90,   // Distance from turkey when caught
  nominalDistance: 270, // Default distance behind turkey
  minDistance: 70,
  maxDistance: 390,
  stumbleCatchRate: 90, // How many pixels the farmer closes on hit
  recoveryRate: 28,     // How many px/s the farmer drops back during clean running
  searchDuration: 2.2,  // Duration farmer searches when turkey hides
};

export const STAGES = {
  FARMYARD: {
    id: 1,
    name: 'FARMYARD',
    distanceEnd: 350,
    knifeRate: 0,
    speedMultiplier: 1.0,
  },
  BARNYARD: {
    id: 2,
    name: 'BARNYARD',
    distanceEnd: 700,
    knifeRate: 1.8,
    speedMultiplier: 1.15,
  },
  KITCHEN: {
    id: 3,
    name: 'KITCHEN APPROACH',
    distanceEnd: 1000,
    knifeRate: 1.1,
    speedMultiplier: 1.3,
  },
};

export const HAZARDS = {
  FENCE: 1,
  HAYSTACK: 2,
  MUD: 3,
  BARREL: 4,
  KNIFE: 5,
  OVEN: 6,
};

export const CORN_POINTS = 50;
export const CLOSE_CALL_POINTS = 25;
export const BEST_KEY = 'turkey-escape.best';

export const PALETTE = {
  // Autumn Atmosphere
  skyTop: '#ff9e58',
  skyBottom: '#ffd399',
  skyKitchenTop: '#2d141b',
  skyKitchenBottom: '#6e2b20',
  sun: '#fff3c4',
  sunGlow: '#ffaa44',
  mountains: '#59323c',
  hills: '#7b443b',
  treesFar: '#4a3b2c',
  treesMid: '#2d472b',
  ground: '#613b1e',
  groundGrass: '#855124',
  groundTrack: '#502f15',
  groundKitchen: '#2a1f1d',
  tileBorder: '#4a3530',

  // Characters & Items
  turkeyBody: '#803417',
  turkeyChest: '#9e4620',
  turkeyHead: '#a43419',
  turkeyEye: '#ffffff',
  turkeyPupil: '#1a1008',
  turkeyBeak: '#f5a623',
  turkeyWattle: '#d62828',
  turkeyLeg: '#d97724',
  tailFeathers: ['#446b41', '#b85d19', '#d97d25', '#8f2d17'],

  farmerShirt: '#2b5278',
  farmerOveralls: '#1a334d',
  farmerSkin: '#f2bd9b',
  farmerHat: '#b38234',
  farmerHatBand: '#751a1a',
  farmerNetHandle: '#8a5d3b',
  farmerNetMesh: '#e2e8f0',

  fenceWood: '#80532d',
  fencePost: '#5e3a1d',
  haystackBody: '#d4a337',
  haystackDark: '#99711e',
  haystackHole: '#3b2505',
  mud: '#382212',
  barrelWood: '#7c4826',
  barrelHoop: '#42454a',

  knifeBlade: '#e2e8f0',
  knifeGlint: '#ffffff',
  knifeHandle: '#573318',
  shadow: 'rgba(0, 0, 0, 0.45)',

  ovenBrick: '#3f211d',
  ovenMortar: '#20110e',
  ovenGlow: '#ff4d00',
  ovenFire: '#ffea00',
  ovenSign: '#e64a19',

  cornKernel: '#fbc02d',
  cornHusk: '#7cb342',

  // HUD
  hudBg: 'rgba(20, 16, 24, 0.82)',
  hudBorder: '#ff9800',
  textGold: '#ffca28',
  textWhite: '#ffffff',
  textMuted: '#d1bca8',
  featherLive: '#ff5722',
  featherLost: '#544641',
  dangerRed: '#e53935',
  safeGreen: '#43a047',
};

export const FONT = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
