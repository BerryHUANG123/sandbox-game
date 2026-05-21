// ================================================================
// SANDWORLD — 2D Open Sandbox Survival Game
// ================================================================
// No fixed剧情 · 全随机演化 · 无限自由
// ================================================================

// ===================== 1. CONFIGURATION =====================
const CFG = {
  TILE_SIZE: 32,
  CHUNK_SIZE: 16,
  VIEW_TILES_X: 30,
  VIEW_TILES_Y: 22,
  GAME_SPEED: 200,
  DAY_LENGTH: 300,
  SAVE_INTERVAL: 60000,
  WORLD_SEED: Math.floor(Math.random() * 2147483647),
  MAX_STAT: 100,
  MAX_STACK: 99,
  INVENTORY_SIZE: 40,
  HOTBAR_SIZE: 10,
  ENTITY_CHUNK_RANGE: 2,
  PLAYER_SPEED: 2.5,
  RUN_MULTIPLIER: 1.8,
};

// ===================== 2. UTILITY =====================
const $ = id => document.getElementById(id);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const tileKey = (cx, cy) => `${cx},${cy}`;
const worldToTile = wx => Math.floor(wx / CFG.TILE_SIZE);
const tileWorld = tx => tx * CFG.TILE_SIZE + CFG.TILE_SIZE / 2;

// ===================== 3. SEEDED RNG =====================
class SeededRandom {
  constructor(seed) { this.s = seed >>> 0; }
  next() {
    this.s = (this.s * 1664525 + 1013904223) & 0xffffffff;
    return (this.s >>> 0) / 0xffffffff;
  }
  range(min, max) { return min + this.next() * (max - min); }
  int(min, max) { return Math.floor(this.range(min, max + 1)); }
}

// ===================== 4. TILE REGISTRY =====================
const T = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, WATER: 5,
  WOOD: 6, LEAVES: 7, PLANKS: 8, BRICK: 9, STONE_BRICK: 10,
  GLASS: 11, COAL_ORE: 12, IRON_ORE: 13, GOLD_ORE: 14, GEM_ORE: 15,
  FURNACE: 16, CHEST: 17, FARMLAND: 18, WHEAT: 19, WOOD_WALL: 20,
  TORCH: 21, PATH: 22, SNOW: 23, ICE: 24, CACTUS: 25,
  FLOWER: 26, MUSHROOM: 27, LAVA: 28, GRAVEL: 29, CLAY: 30,
};

const TILE_DATA = {
  [T.AIR]:     { name: '虚空', color: '#00000000', solid: false, transparent: true, hardness: 0, drop: null },
  [T.GRASS]:   { name: '草地', color: '#4a7c2e', solid: true, transparent: false, hardness: 1, drop: T.DIRT },
  [T.DIRT]:    { name: '泥土', color: '#8B5E3C', solid: true, transparent: false, hardness: 1, drop: T.DIRT },
  [T.STONE]:   { name: '石头', color: '#808080', solid: true, transparent: false, hardness: 3, drop: T.STONE },
  [T.SAND]:    { name: '沙地', color: '#E8D5A3', solid: true, transparent: false, hardness: 1, drop: T.SAND },
  [T.WATER]:   { name: '水源', color: '#2277cc', solid: false, transparent: true, liquid: true, hardness: 0, drop: null },
  [T.WOOD]:    { name: '木头', color: '#6B4226', solid: true, transparent: false, hardness: 2, drop: T.WOOD },
  [T.LEAVES]:  { name: '树叶', color: '#2d8a4e', solid: true, transparent: true, hardness: 1, drop: T.AIR },
  [T.PLANKS]:  { name: '木板', color: '#C4A265', solid: true, transparent: false, hardness: 2, drop: T.PLANKS },
  [T.BRICK]:   { name: '红砖', color: '#B85C38', solid: true, transparent: false, hardness: 4, drop: T.BRICK },
  [T.STONE_BRICK]: { name: '石砖', color: '#6B6B6B', solid: true, transparent: false, hardness: 5, drop: T.STONE_BRICK },
  [T.GLASS]:   { name: '玻璃', color: '#88CCEE', solid: true, transparent: true, hardness: 1, drop: T.GLASS },
  [T.COAL_ORE]:{ name: '煤矿', color: '#3a3a3a', solid: true, transparent: false, hardness: 3, drop: T.COAL_ORE },
  [T.IRON_ORE]:{ name: '铁矿', color: '#D4A574', solid: true, transparent: false, hardness: 4, drop: T.IRON_ORE },
  [T.GOLD_ORE]:{ name: '金矿', color: '#FFD700', solid: true, transparent: false, hardness: 5, drop: T.GOLD_ORE },
  [T.GEM_ORE]: { name: '宝石矿', color: '#FF69B4', solid: true, transparent: false, hardness: 6, drop: T.GEM_ORE },
  [T.FURNACE]: { name: '熔炉', color: '#444444', solid: true, transparent: false, hardness: 4, drop: T.FURNACE },
  [T.CHEST]:   { name: '箱子', color: '#8B6914', solid: true, transparent: false, hardness: 3, drop: T.CHEST },
  [T.FARMLAND]:{ name: '农田', color: '#6B4226', solid: true, transparent: false, hardness: 1, drop: T.DIRT },
  [T.WHEAT]:   { name: '小麦', color: '#FFD700', solid: false, transparent: true, hardness: 1, drop: T.WHEAT },
  [T.WOOD_WALL]: { name: '木墙', color: '#5C3A1E', solid: true, transparent: false, hardness: 3, drop: T.PLANKS },
  [T.TORCH]:   { name: '火把', color: '#FFA500', solid: false, transparent: true, hardness: 0, drop: T.TORCH },
  [T.PATH]:    { name: '小路', color: '#A09070', solid: true, transparent: false, hardness: 1, drop: T.DIRT },
  [T.SNOW]:    { name: '雪地', color: '#F0F0FF', solid: true, transparent: false, hardness: 1, drop: T.SNOW },
  [T.ICE]:     { name: '冰面', color: '#B0D4F1', solid: true, transparent: true, hardness: 2, drop: T.ICE },
  [T.CACTUS]:  { name: '仙人掌', color: '#2d8a4e', solid: true, transparent: false, hardness: 2, drop: T.CACTUS },
  [T.FLOWER]:  { name: '花朵', color: '#FF6B9D', solid: false, transparent: true, hardness: 0, drop: T.FLOWER },
  [T.MUSHROOM]:{ name: '蘑菇', color: '#D2691E', solid: false, transparent: true, hardness: 0, drop: T.MUSHROOM },
  [T.LAVA]:    { name: '岩浆', color: '#FF4500', solid: false, transparent: true, liquid: true, hardness: 0, drop: null },
  [T.GRAVEL]:  { name: '砾石', color: '#9E9E9E', solid: true, transparent: false, hardness: 2, drop: T.GRAVEL },
  [T.CLAY]:    { name: '粘土', color: '#C0A080', solid: true, transparent: false, hardness: 2, drop: T.CLAY },
};

const TILE_COLORS = {};
for (const [id, data] of Object.entries(TILE_DATA)) {
  if (data) TILE_COLORS[id] = data.color;
}

// ===================== 5. ITEM DEFINITIONS =====================
const ITEMS = {
  wood: { name: '木头', icon: '🪵', tile: T.WOOD },
  stone: { name: '石头', icon: '🪨', tile: T.STONE },
  sand: { name: '沙子', icon: '⏳', tile: T.SAND },
  dirt: { name: '泥土', icon: '🧱', tile: T.DIRT },
  planks: { name: '木板', icon: '📦', tile: T.PLANKS },
  brick: { name: '红砖', icon: '🧱', tile: T.BRICK },
  stone_brick: { name: '石砖', icon: '🗿', tile: T.STONE_BRICK },
  glass: { name: '玻璃', icon: '🪟', tile: T.GLASS },
  coal: { name: '煤炭', icon: '⬛', tile: T.COAL_ORE },
  iron_ore: { name: '铁矿', icon: '⛏️', tile: T.IRON_ORE },
  gold_ore: { name: '金矿', icon: '✨', tile: T.GOLD_ORE },
  gem: { name: '宝石', icon: '💎', tile: T.GEM_ORE },
  fiber: { name: '纤维', icon: '🧵', tile: null },
  food: { name: '食物', icon: '🍎', tile: null },
  water: { name: '净水', icon: '💧', tile: null },
  wheat: { name: '小麦', icon: '🌾', tile: T.WHEAT },
  clay: { name: '粘土', icon: '🏺', tile: T.CLAY },
  gravel: { name: '砾石', icon: '🪨', tile: T.GRAVEL },
  snow: { name: '雪球', icon: '❄️', tile: T.SNOW },
  cactus: { name: '仙人掌', icon: '🌵', tile: T.CACTUS },
  flower: { name: '花朵', icon: '🌸', tile: T.FLOWER },
  mushroom: { name: '蘑菇', icon: '🍄', tile: T.MUSHROOM },
  torch: { name: '火把', icon: '🔥', tile: T.TORCH },
  plank_wall: { name: '木墙', icon: '🧱', tile: T.WOOD_WALL },
  furnace: { name: '熔炉', icon: '🔥', tile: T.FURNACE },
  chest: { name: '箱子', icon: '📦', tile: T.CHEST },
  path: { name: '小路', icon: '🛤️', tile: T.PATH },
  sword: { name: '石剑', icon: '🗡️', tile: null },
  pickaxe: { name: '石镐', icon: '⛏️', tile: null },
  axe: { name: '石斧', icon: '🪓', tile: null },
  shovel: { name: '石锹', icon: '🫴', tile: null },
  fishing_rod: { name: '鱼竿', icon: '🎣', tile: null },
};

// Item key from tile ID
const TILE_TO_ITEM = {};
for (const [key, item] of Object.entries(ITEMS)) {
  if (item.tile !== null) TILE_TO_ITEM[item.tile] = key;
}

// ===================== 6. CRAFTING RECIPES =====================
const RECIPES = [
  { result: 'planks', count: 4, ingredients: { wood: 1 }, category: '材料' },
  { result: 'brick', count: 2, ingredients: { clay: 1, stone: 1 }, category: '材料' },
  { result: 'stone_brick', count: 2, ingredients: { stone: 2 }, category: '材料' },
  { result: 'glass', count: 1, ingredients: { sand: 2 }, category: '材料' },
  { result: 'torch', count: 4, ingredients: { wood: 1, coal: 1 }, category: '材料' },
  { result: 'fiber', count: 2, ingredients: { wood: 1 }, category: '材料' },
  { result: 'path', count: 4, ingredients: { gravel: 1, dirt: 1 }, category: '材料' },
  { result: 'plank_wall', count: 4, ingredients: { planks: 2 }, category: '建筑' },
  { result: 'furnace', count: 1, ingredients: { stone: 4, brick: 2 }, category: '建筑' },
  { result: 'chest', count: 1, ingredients: { planks: 4, wood: 2 }, category: '建筑' },
  { result: 'sword', count: 1, ingredients: { stone: 3, wood: 2 }, category: '工具' },
  { result: 'pickaxe', count: 1, ingredients: { stone: 3, wood: 2 }, category: '工具' },
  { result: 'axe', count: 1, ingredients: { stone: 3, wood: 2 }, category: '工具' },
  { result: 'shovel', count: 1, ingredients: { stone: 2, wood: 2 }, category: '工具' },
  { result: 'fishing_rod', count: 1, ingredients: { fiber: 3, wood: 2 }, category: '工具' },
  { result: 'food', count: 2, ingredients: { wheat: 2, wood: 1 }, category: '生存' },
  { result: 'water', count: 1, ingredients: { sand: 1, coal: 1 }, category: '生存' },
  { result: 'glass', count: 3, ingredients: { sand: 4, coal: 1 }, category: '材料' },
  { result: 'stone_brick', count: 4, ingredients: { stone: 3, brick: 1 }, category: '材料' },
  { result: 'brick', count: 2, ingredients: { stone_brick: 1 }, category: '材料' },
];

// ===================== 7. RANDOM EVENTS =====================
const EVENT_TEMPLATES = [
  { id: 'earthquake', name: '地震', desc: '大地震动了！地形发生变化', rarity: 0.08, effect: 'terrain' },
  { id: 'meteor', name: '流星雨', desc: '流星坠落，带来了稀有矿石', rarity: 0.05, effect: 'resources' },
  { id: 'rain', name: '暴雨', desc: '暴雨来袭，水源恢复', rarity: 0.15, effect: 'water' },
  { id: 'drought', name: '干旱', desc: '干旱持续，水源减少', rarity: 0.08, effect: 'drain' },
  { id: 'migration', name: '动物迁徙', desc: '大量动物迁徙经过此地', rarity: 0.1, effect: 'animals' },
  { id: 'raid', name: '掠夺者', desc: '掠夺者出现了！', rarity: 0.06, effect: 'enemies' },
  { id: 'bloom', name: '花季', desc: '花朵遍地绽放', rarity: 0.12, effect: 'nature' },
  { id: 'wildfire', name: '野火', desc: '野火蔓延，烧毁树木', rarity: 0.05, effect: 'fire' },
  { id: 'flood', name: '洪水', desc: '洪水淹没低洼区域', rarity: 0.04, effect: 'flood' },
  { id: 'treasure', name: '宝藏', desc: '地面裂开，露出宝藏', rarity: 0.03, effect: 'treasure' },
  { id: 'plague', name: '瘟疫', desc: '瘟疫蔓延，健康受损', rarity: 0.05, effect: 'sickness' },
  { id: 'blessing', name: '祝福', desc: '神秘力量降临，所有状态恢复', rarity: 0.02, effect: 'heal' },
  { id: 'sandstorm', name: '沙尘暴', desc: '沙尘暴来袭，视野受限', rarity: 0.07, effect: 'sandstorm' },
  { id: 'cold_snap', name: '寒潮', desc: '寒潮来袭，水源结冰', rarity: 0.06, effect: 'freeze' },
  { id: 'growth', name: '丰收', desc: '作物疯狂生长', rarity: 0.1, effect: 'growth' },
  { id: 'invasion', name: '虫群', desc: '虫群袭击，破坏建筑', rarity: 0.04, effect: 'bugs' },
  { id: 'aurora', name: '极光', desc: '极光出现，能量恢复', rarity: 0.06, effect: 'energy' },
  { id: 'volcano', name: '火山喷发', desc: '远处火山喷发，岩浆涌动', rarity: 0.02, effect: 'lava' },
];

// ===================== 8. WORLD GENERATION =====================
class WorldGen {
  constructor(seed) {
    this.rng = new SeededRandom(seed);
    this.seed = seed;
  }

  generateChunk(cx, cy) {
    const S = CFG.CHUNK_SIZE;
    const chunk = new Uint8Array(S * S);
    const rng = new SeededRandom(this.seed + cx * 7919 + cy * 6271 + cx * cy * 104729);

    for (let lx = 0; lx < S; lx++) {
      for (let ly = 0; ly < S; ly++) {
        const wx = cx * S + lx;
        const wy = cy * S + ly;
        const idx = ly * S + lx;

        const h = this.height(wx, wy);
        const biome = this.biome(wx, wy, h);
        const detail = rng.next();

        chunk[idx] = this.tileFor(wx, wy, h, biome, detail, rng);
      }
    }
    return chunk;
  }

  height(x, y) {
    const n1 = this.noise(x * 0.04, y * 0.04);
    const n2 = this.noise(x * 0.08, y * 0.08) * 0.5;
    const n3 = this.noise(x * 0.02, y * 0.02) * 0.3;
    return n1 + n2 + n3;
  }

  noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const rng = new SeededRandom(this.seed + ix * 49663 + iy * 31627);
    const v00 = rng.next();
    rng.s = this.seed + (ix + 1) * 49663 + iy * 31627; rng.next(); const v10 = rng.next();
    rng.s = this.seed + ix * 49663 + (iy + 1) * 31627; rng.next(); const v01 = rng.next();
    rng.s = this.seed + (ix + 1) * 49663 + (iy + 1) * 31627; rng.next(); const v11 = rng.next();
    const top = v00 + (v10 - v00) * sx;
    const bot = v01 + (v11 - v01) * sx;
    return top + (bot - top) * sy;
  }

  biome(x, y, h) {
    if (h < -0.15) return 'ocean';
    if (h < -0.05) return 'beach';
    if (h > 0.35) return 'mountain';
    if (h > 0.2) {
      const r = new SeededRandom(this.seed + x * 7933 + y * 6299); r.next();
      return r.next() > 0.5 ? 'forest' : 'plains';
    }
    const r = new SeededRandom(this.seed + x * 7933 + y * 6299); r.next();
    const val = r.next();
    if (val < 0.2) return 'desert';
    if (val < 0.35) return 'tundra';
    return val < 0.6 ? 'forest' : 'plains';
  }

  tileFor(x, y, h, biome, detail, rng) {
    if (biome === 'ocean') return T.WATER;
    if (biome === 'beach') return h < 0 ? T.WATER : T.SAND;

    const isSurface = h > 0;

    if (!isSurface) {
      const sub = Math.abs(h) * 3;
      if (sub < 0.8) return T.DIRT;
      if (sub < 1.5) return T.STONE;
      const ore = this.oreAt(x, y, rng);
      return ore;
    }

    switch (biome) {
      case 'desert':
        if (detail < 0.02 && h > 0.1) return T.CACTUS;
        return T.SAND;

      case 'tundra':
        if (detail < 0.03 && h > 0.15) return T.SNOW;
        return h > 0.15 ? T.SNOW : T.GRASS;

      case 'mountain':
        if (h > 0.5) return T.SNOW;
        if (h > 0.35) return T.STONE;
        return T.GRASS;

      case 'forest':
        if (detail < 0.06 && h > 0.08) return T.WOOD;
        if (detail < 0.09 && h > 0.1) return T.FLOWER;
        if (detail < 0.11 && h > 0.05) return T.MUSHROOM;
        return T.GRASS;

      case 'plains':
        if (detail < 0.04 && h > 0.08) return T.FLOWER;
        if (detail < 0.06 && h > 0.1) return T.WOOD;
        return T.GRASS;

      default:
        return T.GRASS;
    }
  }

  oreAt(x, y, rng) {
    const val = rng.next();
    if (val < 0.02) return T.GEM_ORE;
    if (val < 0.06) return T.GOLD_ORE;
    if (val < 0.15) return T.IRON_ORE;
    if (val < 0.35) return T.COAL_ORE;
    if (val < 0.5) return T.GRAVEL;
    if (val < 0.6) return T.CLAY;
    return T.STONE;
  }

  hasTree(chunk, lx, ly, S) {
    const idx = ly * S + lx;
    return chunk[idx] === T.WOOD;
  }

  decorateChunk(chunk, cx, cy) {
    const S = CFG.CHUNK_SIZE;
    const rng = new SeededRandom(this.seed + cx * 4463 + cy * 5569 + 12345);

    for (let lx = 2; lx < S - 2; lx++) {
      for (let ly = 2; ly < S - 2; ly++) {
        const idx = ly * S + lx;
        if (chunk[idx] !== T.WOOD) continue;

        const belowIdx = (ly + 1) * S + lx;
        if (belowIdx >= S * S) continue;
        if (chunk[belowIdx] !== T.GRASS && chunk[belowIdx] !== T.DIRT) continue;

        const treeHeight = rng.int(2, 4);
        for (let t = 1; t <= treeHeight; t++) {
          const ti = (ly - t) * S + lx;
          if (ti >= 0 && ti < S * S && chunk[ti] === T.AIR) chunk[ti] = T.WOOD;
        }

        const leafRadius = 2;
        for (let dlx = -leafRadius; dlx <= leafRadius; dlx++) {
          for (let dly = -leafRadius; dly <= leafRadius; dly++) {
            const leafDist = Math.abs(dlx) + Math.abs(dly);
            if (leafDist > leafRadius || (dlx === 0 && dly === 0)) continue;
            if (rng.next() > 0.3) continue;
            const lx2 = lx + dlx, ly2 = ly - treeHeight - 1 + dly;
            if (lx2 < 0 || lx2 >= S || ly2 < 0 || ly2 >= S) continue;
            const li = ly2 * S + lx2;
            if (chunk[li] === T.AIR) chunk[li] = T.LEAVES;
          }
        }
      }
    }
    return chunk;
  }
}

// ===================== 9. CHUNK SYSTEM =====================
class World {
  constructor(seed) {
    this.seed = seed;
    this.gen = new WorldGen(seed);
    this.chunks = new Map();
    this.treeDecorationDone = new Set();
  }

  getChunk(cx, cy) {
    const key = tileKey(cx, cy);
    if (this.chunks.has(key)) return this.chunks.get(key);

    const chunk = this.gen.generateChunk(cx, cy);
    this.chunks.set(key, chunk);

    if (!this.treeDecorationDone.has(key)) {
      this.gen.decorateChunk(chunk, cx, cy);
      this.treeDecorationDone.add(key);
    }
    return chunk;
  }

  ensureChunksAround(tx, ty, range) {
    const ccx = Math.floor(tx / CFG.CHUNK_SIZE);
    const ccy = Math.floor(ty / CFG.CHUNK_SIZE);
    for (let dx = -range; dx <= range; dx++) {
      for (let dy = -range; dy <= range; dy++) {
        this.getChunk(ccx + dx, ccy + dy);
      }
    }
  }

  getTile(tx, ty) {
    const cx = Math.floor(tx / CFG.CHUNK_SIZE);
    const cy = Math.floor(ty / CFG.CHUNK_SIZE);
    const chunk = this.getChunk(cx, cy);
    const lx = ((tx % CFG.CHUNK_SIZE) + CFG.CHUNK_SIZE) % CFG.CHUNK_SIZE;
    const ly = ((ty % CFG.CHUNK_SIZE) + CFG.CHUNK_SIZE) % CFG.CHUNK_SIZE;
    return chunk[ly * CFG.CHUNK_SIZE + lx];
  }

  setTile(tx, ty, tileId) {
    const cx = Math.floor(tx / CFG.CHUNK_SIZE);
    const cy = Math.floor(ty / CFG.CHUNK_SIZE);
    const key = tileKey(cx, cy);
    const chunk = this.getChunk(cx, cy);
    const lx = ((tx % CFG.CHUNK_SIZE) + CFG.CHUNK_SIZE) % CFG.CHUNK_SIZE;
    const ly = ((ty % CFG.CHUNK_SIZE) + CFG.CHUNK_SIZE) % CFG.CHUNK_SIZE;
    chunk[ly * CFG.CHUNK_SIZE + lx] = tileId;
    return true;
  }

  isSolid(tx, ty) {
    const tile = this.getTile(tx, ty);
    return TILE_DATA[tile]?.solid || false;
  }

  isTransparent(tx, ty) {
    const tile = this.getTile(tx, ty);
    return TILE_DATA[tile]?.transparent || false;
  }

  getTileName(tx, ty) {
    const tile = this.getTile(tx, ty);
    return TILE_DATA[tile]?.name || '未知';
  }
}

// ===================== 10. PLAYER =====================
class Player {
  constructor(world) {
    this.world = world;
    this.x = 0;
    this.y = 0;
    this.spawnX = 0;
    this.spawnY = 0;
    this.health = CFG.MAX_STAT;
    this.hunger = CFG.MAX_STAT;
    this.thirst = CFG.MAX_STAT;
    this.energy = CFG.MAX_STAT;
    this.level = 1;
    this.exp = 0;
    this.alive = true;
    this.inventory = new Array(CFG.INVENTORY_SIZE).fill(null).map(() => ({ item: null, count: 0 }));
    this.hotbarIndex = 0;
    this.facing = 0;
    this.moving = false;
    this.miningTimer = 0;
    this.miningTarget = null;
    this.statsDirty = true;
    this.deathInfo = '';
  }

  get selectedSlot() {
    return this.inventory[this.hotbarIndex];
  }

  get selectedItem() {
    return this.selectedSlot?.item;
  }

  findSpawn() {
    for (let r = 0; r < 20; r++) {
      const rx = Math.floor(Math.random() * 40 - 20);
      const ry = Math.floor(Math.random() * 40 - 20);
      if (!this.world.isSolid(rx, ry) && this.world.getTile(rx, ry) !== T.WATER) {
        this.x = rx * CFG.TILE_SIZE + CFG.TILE_SIZE / 2;
        this.y = ry * CFG.TILE_SIZE + CFG.TILE_SIZE / 2;
        this.spawnX = this.x;
        this.spawnY = this.y;
        return;
      }
    }
    this.x = 0; this.y = 0;
    this.spawnX = 0; this.spawnY = 0;
  }

  addItem(itemKey, count = 1) {
    if (!itemKey) return false;
    for (let i = 0; i < CFG.INVENTORY_SIZE; i++) {
      if (this.inventory[i].item === itemKey && this.inventory[i].count < CFG.MAX_STACK) {
        const canAdd = Math.min(count, CFG.MAX_STACK - this.inventory[i].count);
        this.inventory[i].count += canAdd;
        count -= canAdd;
        this.statsDirty = true;
        if (count <= 0) return true;
      }
    }
    for (let i = 0; i < CFG.INVENTORY_SIZE; i++) {
      if (this.inventory[i].item === null) {
        const canAdd = Math.min(count, CFG.MAX_STACK);
        this.inventory[i].item = itemKey;
        this.inventory[i].count = canAdd;
        count -= canAdd;
        this.statsDirty = true;
        if (count <= 0) return true;
      }
    }
    return count <= 0;
  }

  removeItem(itemKey, count = 1) {
    let removed = 0;
    for (let i = CFG.INVENTORY_SIZE - 1; i >= 0; i--) {
      if (this.inventory[i].item === itemKey) {
        const canRemove = Math.min(count - removed, this.inventory[i].count);
        this.inventory[i].count -= canRemove;
        removed += canRemove;
        if (this.inventory[i].count <= 0) {
          this.inventory[i].item = null;
          this.inventory[i].count = 0;
        }
        this.statsDirty = true;
        if (removed >= count) return true;
      }
    }
    return false;
  }

  hasItem(itemKey, count = 1) {
    let total = 0;
    for (const slot of this.inventory) {
      if (slot.item === itemKey) total += slot.count;
      if (total >= count) return true;
    }
    return false;
  }

  countItem(itemKey) {
    let total = 0;
    for (const slot of this.inventory) {
      if (slot.item === itemKey) total += slot.count;
    }
    return total;
  }

  damage(amount) {
    this.health = clamp(this.health - amount, 0, CFG.MAX_STAT);
    this.statsDirty = true;
    if (this.health <= 0) {
      this.alive = false;
      this.deathInfo = this.deathInfo || '未知原因死亡';
    }
  }

  heal(amount) {
    this.health = clamp(this.health + amount, 0, CFG.MAX_STAT);
    this.statsDirty = true;
  }

  eat(amount) {
    this.hunger = clamp(this.hunger + amount, 0, CFG.MAX_STAT);
    this.statsDirty = true;
  }

  drink(amount) {
    this.thirst = clamp(this.thirst + amount, 0, CFG.MAX_STAT);
    this.statsDirty = true;
  }

  rest(amount) {
    this.energy = clamp(this.energy + amount, 0, CFG.MAX_STAT);
    this.statsDirty = true;
  }

  addExp(amount) {
    this.exp += amount;
    const needed = this.level * 20;
    if (this.exp >= needed) {
      this.exp -= needed;
      this.level++;
      this.statsDirty = true;
      return true;
    }
    this.statsDirty = true;
    return false;
  }

  tick() {
    if (!this.alive) return;

    this.hunger = clamp(this.hunger - 0.05, 0, CFG.MAX_STAT);
    this.thirst = clamp(this.thirst - 0.07, 0, CFG.MAX_STAT);
    this.energy = clamp(this.energy - 0.02, 0, CFG.MAX_STAT);

    if (GAME.dayTime < 0.3 || GAME.dayTime > 0.7) {
      this.energy = clamp(this.energy - 0.03, 0, CFG.MAX_STAT);
    }

    if (this.hunger <= 0) this.damage(0.08);
    if (this.thirst <= 0) this.damage(0.12);
    if (this.energy <= 0) this.damage(0.05);

    if (this.hunger > 50) this.heal(0.02);
    this.statsDirty = true;
  }

  getState() {
    return {
      x: this.x, y: this.y, spawnX: this.spawnX, spawnY: this.spawnY,
      health: this.health, hunger: this.hunger, thirst: this.thirst, energy: this.energy,
      level: this.level, exp: this.exp, alive: this.alive,
      inventory: this.inventory.map(s => ({ item: s.item, count: s.count })),
      hotbarIndex: this.hotbarIndex,
    };
  }

  setState(s) {
    this.x = s.x; this.y = s.y;
    this.spawnX = s.spawnX; this.spawnY = s.spawnY;
    this.health = s.health; this.hunger = s.hunger; this.thirst = s.thirst; this.energy = s.energy;
    this.level = s.level; this.exp = s.exp; this.alive = s.alive;
    for (let i = 0; i < CFG.INVENTORY_SIZE; i++) {
      this.inventory[i] = s.inventory[i] || { item: null, count: 0 };
    }
    this.hotbarIndex = s.hotbarIndex || 0;
    this.statsDirty = true;
  }
}

// ===================== 11. ENTITY AI =====================
class Entity {
  constructor(type, x, y, world) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.world = world;
    this.health = this.maxHealth();
    this.speed = this.baseSpeed();
    this.targetX = x;
    this.targetY = y;
    this.state = 'wander';
    this.stateTimer = 0;
    this.lastTx = -999;
    this.lastTy = -999;
    this.age = 0;
  }

  maxHealth() {
    const h = { sheep: 10, cow: 15, chicken: 5, wolf: 20, bear: 40, zombie: 15, slime: 8 };
    return h[this.type] || 10;
  }

  baseSpeed() {
    const s = { sheep: 0.3, cow: 0.25, chicken: 0.4, wolf: 0.7, bear: 0.5, zombie: 0.35, slime: 0.3 };
    return s[this.type] || 0.3;
  }

  isHostile() {
    return ['wolf', 'bear', 'zombie'].includes(this.type);
  }

  isPassive() {
    return ['sheep', 'cow', 'chicken'].includes(this.type);
  }

  update(dt, player) {
    this.age += dt;
    this.stateTimer -= dt;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const d = Math.hypot(dx, dy);

    if (this.isHostile() && d < 120) {
      this.state = 'chase';
      const angle = Math.atan2(dy, dx);
      this.targetX = player.x - Math.cos(angle) * 16;
      this.targetY = player.y - Math.sin(angle) * 16;
    } else if (this.isPassive() && d < 60) {
      this.state = 'flee';
      const angle = Math.atan2(dy, dx);
      this.targetX = this.x - Math.cos(angle) * 80;
      this.targetY = this.y - Math.sin(angle) * 80;
    } else if (this.stateTimer <= 0) {
      this.state = 'wander';
      this.targetX = this.x + (Math.random() - 0.5) * 100;
      this.targetY = this.y + (Math.random() - 0.5) * 100;
      this.stateTimer = 30 + Math.random() * 60;
    }

    if (d < 24 && this.isHostile()) {
      player.damage(0.5);
    }

    const tdx = this.targetX - this.x;
    const tdy = this.targetY - this.y;
    const td = Math.hypot(tdx, tdy);

    if (td > 4) {
      const moveSpeed = this.state === 'chase' ? this.speed * 1.5 :
                        this.state === 'flee' ? this.speed * 1.8 : this.speed;
      this.x += (tdx / td) * moveSpeed;
      this.y += (tdy / td) * moveSpeed;
    }
  }

  getDrop() {
    const drops = {
      sheep: [{ item: 'fiber', count: 2 }],
      cow: [{ item: 'food', count: 2 }],
      chicken: [{ item: 'food', count: 1 }],
      wolf: [{ item: 'fiber', count: 1 }],
      bear: [{ item: 'fiber', count: 3 }],
      zombie: [{ item: 'stone', count: 1 }],
      slime: [{ item: 'clay', count: 2 }],
    };
    return drops[this.type] || [{ item: 'fiber', count: 1 }];
  }
}

// ===================== 12. INVENTORY UI =====================
class InventoryManager {
  constructor(game) {
    this.game = game;
  }

  renderHotbar() {
    const hotbar = $('hotbar');
    hotbar.innerHTML = '';
    const player = this.game.player;

    for (let i = 0; i < CFG.HOTBAR_SIZE; i++) {
      const slot = player.inventory[i];
      const div = document.createElement('div');
      div.className = 'hotbar-slot' + (i === player.hotbarIndex ? ' active' : '');
      div.dataset.index = i;

      if (slot.item && slot.count > 0) {
        const item = ITEMS[slot.item];
        const preview = document.createElement('div');
        preview.className = 'slot-tile-preview';
        if (item && item.tile !== null && TILE_DATA[item.tile]) {
          preview.style.background = TILE_DATA[item.tile].color;
        } else if (item) {
          preview.textContent = item.icon || '?';
          preview.style.background = 'rgba(255,255,255,0.1)';
          preview.style.fontSize = '16px';
          preview.style.display = 'flex';
          preview.style.alignItems = 'center';
          preview.style.justifyContent = 'center';
        }
        div.appendChild(preview);
        const count = document.createElement('span');
        count.className = 'slot-count';
        count.textContent = slot.count > 1 ? slot.count : '';
        div.appendChild(count);
      }

      div.addEventListener('click', () => {
        player.hotbarIndex = i;
        player.statsDirty = true;
        this.renderHotbar();
      });
      hotbar.appendChild(div);
    }
  }

  renderInventory() {
    const grid = $('inventory-grid');
    grid.innerHTML = '';
    const player = this.game.player;

    for (let i = 0; i < CFG.INVENTORY_SIZE; i++) {
      const slot = player.inventory[i];
      const div = document.createElement('div');
      div.className = 'inv-slot';
      div.dataset.index = i;

      if (slot.item && slot.count > 0) {
        const item = ITEMS[slot.item];
        if (item) {
          const icon = document.createElement('span');
          icon.style.fontSize = '20px';
          icon.textContent = item.icon || '?';
          div.appendChild(icon);

          const name = document.createElement('div');
          name.className = 'slot-name';
          name.textContent = item.name;
          div.appendChild(name);

          if (slot.count > 1) {
            const cnt = document.createElement('div');
            cnt.className = 'slot-count';
            cnt.textContent = slot.count;
            div.appendChild(cnt);
          }
        }
      }

      div.addEventListener('click', () => {
        this.onSlotClick(i);
      });

      div.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.onSlotRightClick(i);
      });

      grid.appendChild(div);
    }
  }

  onSlotClick(index) {
    const player = this.game.player;
    const slot = player.inventory[index];
    if (!slot.item || slot.count <= 0) return;

    const item = ITEMS[slot.item];

    if (item.tile !== null && !item.name.includes('剑') && !item.name.includes('镐') && !item.name.includes('斧') && !item.name.includes('锹') && !item.name.includes('竿')) {
      return;
    }

    if (slot.item === 'food') {
      if (player.hunger < CFG.MAX_STAT) {
        player.eat(25);
        player.removeItem('food');
        this.game.addEventLog('你吃了食物，饥饿值恢复');
        this.refresh();
      }
    } else if (slot.item === 'water') {
      if (player.thirst < CFG.MAX_STAT) {
        player.drink(30);
        player.removeItem('water');
        this.game.addEventLog('你喝了净水，口渴值恢复');
        this.refresh();
      }
    } else if (slot.item === 'sword' || slot.item === 'pickaxe' || slot.item === 'axe' || slot.item === 'shovel') {
      player.hotbarIndex = index;
      this.renderHotbar();
    }
  }

  onSlotRightClick(index) {
    const player = this.game.player;
    const slot = player.inventory[index];
    if (!slot.item || slot.count <= 0) return;

    player.hotbarIndex = index;
    this.renderHotbar();
    this.game.closeAllPanels();
  }

  refresh() {
    this.renderHotbar();
    if (!$('panel-inventory').classList.contains('hidden')) {
      this.renderInventory();
    }
    this.game.updateStats();
    this.game.supabase.markDirty();
  }
}

// ===================== 13. CRAFTING SYSTEM =====================
class CraftingManager {
  constructor(game) {
    this.game = game;
  }

  canCraft(recipe) {
    const player = this.game.player;
    for (const [ing, count] of Object.entries(recipe.ingredients)) {
      if (!player.hasItem(ing, count)) return false;
    }
    return true;
  }

  craft(recipe) {
    const player = this.game.player;
    if (!this.canCraft(recipe)) return false;

    for (const [ing, count] of Object.entries(recipe.ingredients)) {
      player.removeItem(ing, count);
    }

    player.addItem(recipe.result, recipe.count);
    player.addExp(5);
    this.game.addEventLog(`合成了 ${recipe.count} 个 ${ITEMS[recipe.result]?.name || recipe.result}`);
    this.game.inventoryManager.refresh();
    this.render();
    this.game.updateStats();
    return true;
  }

  render() {
    const grid = $('crafting-grid');
    grid.innerHTML = '';

    const categories = {};
    for (const recipe of RECIPES) {
      if (!categories[recipe.category]) categories[recipe.category] = [];
      categories[recipe.category].push(recipe);
    }

    for (const [cat, recipes] of Object.entries(categories)) {
      const catHeader = document.createElement('div');
      catHeader.style.cssText = 'font-size:13px;font-weight:600;margin:8px 0 4px;color:#f39c12;';
      catHeader.textContent = `— ${cat} —`;
      grid.appendChild(catHeader);

      for (const recipe of recipes) {
        const div = document.createElement('div');
        const canCraft = this.canCraft(recipe);
        div.className = 'craft-recipe' + (canCraft ? '' : ' disabled');

        const result = document.createElement('div');
        result.className = 'recipe-result';
        const item = ITEMS[recipe.result];
        result.textContent = `${item?.icon || '?'} ${item?.name || recipe.result} x${recipe.count}`;
        div.appendChild(result);

        const ings = document.createElement('div');
        ings.className = 'recipe-ingredients';
        ings.textContent = Object.entries(recipe.ingredients)
          .map(([k, v]) => `${ITEMS[k]?.name || k} x${v}`)
          .join(' + ');
        div.appendChild(ings);

        const btn = document.createElement('button');
        btn.className = 'recipe-craft-btn';
        btn.textContent = '合成';
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.craft(recipe);
        });
        div.appendChild(btn);

        grid.appendChild(div);
      }
    }
  }
}

// ===================== 14. EVENT SYSTEM =====================
class EventSystem {
  constructor(game) {
    this.game = game;
    this.activeEvents = [];
    this.cooldown = 0;
    this.totalEvents = 0;
    this.log = [];
  }

  tick() {
    this.cooldown--;
    if (this.cooldown > 0) return;

    const chance = Math.random();
    let cumulative = 0;
    let triggered = null;

    for (const tmpl of EVENT_TEMPLATES) {
      cumulative += tmpl.rarity;
      if (chance < cumulative) {
        triggered = tmpl;
        break;
      }
    }

    if (!triggered) {
      this.cooldown = 10 + Math.random() * 20;
      return;
    }

    this.trigger(triggered);
    this.cooldown = 30 + Math.random() * 40;
  }

  trigger(tmpl) {
    const player = this.game.player;
    const world = this.game.world;
    const game = this.game;

    this.totalEvents++;
    const logEntry = `[第${game.day}天] ${tmpl.name}: ${tmpl.desc}`;
    this.log.push(logEntry);
    game.addEventLog(logEntry);

    this.activeEvents.push({ template: tmpl, duration: 50 + Math.random() * 100, elapsed: 0 });

    game.showNotification(`⚡ ${tmpl.name}: ${tmpl.desc}`);

    switch (tmpl.effect) {
      case 'terrain': {
        const count = 5 + Math.floor(Math.random() * 10);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 20;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 20;
          const current = world.getTile(rtx, rty);
          if (current !== T.WATER && current !== T.LAVA) {
            world.setTile(rtx, rty, Math.random() > 0.5 ? T.DIRT : T.STONE);
          }
        }
        break;
      }
      case 'resources': {
        const count = 3 + Math.floor(Math.random() * 5);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 15;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 15;
          const ores = [T.GOLD_ORE, T.GEM_ORE, T.IRON_ORE, T.GOLD_ORE];
          world.setTile(rtx, rty, ores[Math.floor(Math.random() * ores.length)]);
        }
        game.showNotification('💎 稀有矿石出现在附近！');
        break;
      }
      case 'water': {
        for (let i = 0; i < 8; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 12;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 12;
          if (!world.isSolid(rtx, rty) || world.getTile(rtx, rty) === T.SAND) {
            world.setTile(rtx, rty, T.WATER);
          }
        }
        player.drink(20);
        break;
      }
      case 'drain': {
        player.thirst = clamp(player.thirst - 20, 0, CFG.MAX_STAT);
        game.showNotification('💧 口渴值下降');
        break;
      }
      case 'animals': {
        const count = 3 + Math.floor(Math.random() * 5);
        const types = ['sheep', 'cow', 'chicken'];
        for (let i = 0; i < count; i++) {
          const ex = player.x + (Math.random() - 0.5) * 200;
          const ey = player.y + (Math.random() - 0.5) * 200;
          const type = types[Math.floor(Math.random() * types.length)];
          game.entities.push(new Entity(type, ex, ey, world));
        }
        break;
      }
      case 'enemies': {
        const count = 2 + Math.floor(Math.random() * 4);
        const types = ['wolf', 'zombie', 'bear'];
        for (let i = 0; i < count; i++) {
          const ex = player.x + (Math.random() - 0.5) * 150;
          const ey = player.y + (Math.random() - 0.5) * 150;
          const type = types[Math.floor(Math.random() * types.length)];
          game.entities.push(new Entity(type, ex, ey, world));
        }
        break;
      }
      case 'nature': {
        const count = 8 + Math.floor(Math.random() * 10);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 20;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 20;
          const current = world.getTile(rtx, rty);
          if (current === T.GRASS || current === T.DIRT) {
            world.setTile(rtx, rty, Math.random() > 0.5 ? T.FLOWER : T.MUSHROOM);
          }
        }
        break;
      }
      case 'fire': {
        const count = 5 + Math.floor(Math.random() * 8);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 18;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 18;
          const current = world.getTile(rtx, rty);
          if (current === T.WOOD || current === T.LEAVES) {
            world.setTile(rtx, rty, T.AIR);
          }
        }
        break;
      }
      case 'flood': {
        const count = 5 + Math.floor(Math.random() * 8);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 15;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 15;
          const current = world.getTile(rtx, rty);
          if (current === T.GRASS || current === T.DIRT || current === T.SAND) {
            world.setTile(rtx, rty, T.WATER);
          }
        }
        break;
      }
      case 'treasure': {
        const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 8;
        const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 8;
        world.setTile(rtx, rty, T.CHEST);
        player.addItem('gem', 1 + Math.floor(Math.random() * 3));
        player.addItem('gold_ore', 2 + Math.floor(Math.random() * 4));
        game.showNotification('🎁 发现宝箱！获得宝石和金矿');
        break;
      }
      case 'sickness': {
        player.damage(15);
        game.showNotification('🤢 你感染了瘟疫');
        break;
      }
      case 'heal': {
        player.heal(CFG.MAX_STAT);
        player.eat(CFG.MAX_STAT);
        player.drink(CFG.MAX_STAT);
        player.rest(CFG.MAX_STAT);
        game.showNotification('✨ 神秘力量让你彻底恢复！');
        break;
      }
      case 'sandstorm': {
        player.damage(5);
        game.showNotification('🌪️ 沙尘暴让你受伤');
        break;
      }
      case 'freeze': {
        const count = 3 + Math.floor(Math.random() * 5);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 12;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 12;
          if (world.getTile(rtx, rty) === T.WATER) world.setTile(rtx, rty, T.ICE);
          if (world.getTile(rtx, rty) === T.GRASS) world.setTile(rtx, rty, T.SNOW);
        }
        player.damage(8);
        break;
      }
      case 'growth': {
        const count = 5 + Math.floor(Math.random() * 8);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 15;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 15;
          if (world.getTile(rtx, rty) === T.FARMLAND) world.setTile(rtx, rty, T.WHEAT);
        }
        player.addItem('wheat', 2 + Math.floor(Math.random() * 4));
        break;
      }
      case 'bugs': {
        const count = 3 + Math.floor(Math.random() * 5);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 12;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 12;
          const current = world.getTile(rtx, rty);
          if (current === T.PLANKS || current === T.WOOD_WALL || current === T.WOOD) {
            world.setTile(rtx, rty, T.AIR);
          }
        }
        player.damage(5);
        break;
      }
      case 'energy': {
        player.rest(50);
        break;
      }
      case 'lava': {
        const count = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < count; i++) {
          const rtx = Math.floor(player.x / CFG.TILE_SIZE) + (Math.random() - 0.5) * 20;
          const rty = Math.floor(player.y / CFG.TILE_SIZE) + (Math.random() - 0.5) * 20;
          const current = world.getTile(rtx, rty);
          if (current === T.STONE || current === T.DIRT || current === T.GRASS) {
            world.setTile(rtx, rty, T.LAVA);
          }
        }
        game.showNotification('🌋 岩浆从地下涌出！');
        break;
      }
    }
    game.inventoryManager.refresh();
  }

  update() {
    for (let i = this.activeEvents.length - 1; i >= 0; i--) {
      this.activeEvents[i].elapsed++;
      if (this.activeEvents[i].elapsed >= this.activeEvents[i].duration) {
        this.activeEvents.splice(i, 1);
      }
    }
  }
}

// ===================== 15. RENDERER =====================
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    this.waterAnim = 0;
    this.lavaAnim = 0;
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
    this.ctx.scale(dpr, dpr);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
  }

  render(game) {
    const ctx = this.ctx;
    const w = this.w, h = this.h;
    const p = game.player;
    const world = game.world;
    const TILE = CFG.TILE_SIZE;

    this.waterAnim += 0.02;
    this.lavaAnim += 0.03;

    const dayTime = game.dayTime;
    const dark = Math.sin(dayTime * Math.PI * 2) * 0.35 + 0.45;
    const skyR = Math.floor(lerp(30, 135, dark));
    const skyG = Math.floor(lerp(40, 180, dark));
    const skyB = Math.floor(lerp(60, 255, dark));

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, `rgb(${skyR},${skyG},${skyB})`);
    grad.addColorStop(1, `rgb(${Math.floor(skyR*0.6)},${Math.floor(skyG*0.6)},${Math.floor(skyB*0.7)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const halfW = w / 2, halfH = h / 2;
    const px = p.x, py = p.y;

    const startTx = Math.floor((px - halfW) / TILE) - 1;
    const startTy = Math.floor((py - halfH) / TILE) - 1;
    const endTx = Math.ceil((px + halfW) / TILE) + 1;
    const endTy = Math.ceil((py + halfH) / TILE) + 1;

    const viewTilesX = Math.ceil(w / TILE) + 4;
    const viewTilesY = Math.ceil(h / TILE) + 4;

    world.ensureChunksAround(Math.floor(p.x / TILE), Math.floor(p.y / TILE), 3);

    for (let tx = startTx; tx < endTx; tx++) {
      for (let ty = startTy; ty < endTy; ty++) {
        const tile = world.getTile(tx, ty);
        if (tile === T.AIR) continue;

        const sx = tx * TILE - px + halfW;
        const sy = ty * TILE - py + halfH;

        if (sx < -TILE || sx > w + TILE || sy < -TILE || sy > h + TILE) continue;

        const td = TILE_DATA[tile];
        let color = td?.color || '#888';

        if (tile === T.WATER) {
          const wave = Math.sin((tx * 0.5 + ty * 0.3) * 2 + this.waterAnim) * 10;
          const base = 0x2277cc;
          const r = ((base >> 16) & 0xff) + wave;
          const g = ((base >> 8) & 0xff) + wave * 0.5;
          const b = (base & 0xff) + wave * 0.3;
          color = `rgb(${clamp(r,0,255)},${clamp(g,0,255)},${clamp(b,0,255)})`;
        } else if (tile === T.LAVA) {
          const wave = Math.sin((tx * 0.7 + ty * 0.5) * 2 + this.lavaAnim) * 20;
          const r = 255;
          const g = Math.floor(clamp(69 + wave, 30, 120));
          const b = Math.floor(clamp(0 + wave * 0.3, 0, 30));
          color = `rgb(${r},${g},${b})`;
        } else if (tile === T.LEAVES) {
          const shade = 0.85 + Math.sin(tx * 4.7 + ty * 3.1) * 0.15;
          const base = 0x2d8a4e;
          const r = Math.floor(((base >> 16) & 0xff) * shade);
          const g = Math.floor(((base >> 8) & 0xff) * shade);
          const b = Math.floor((base & 0xff) * shade);
          color = `rgb(${r},${g},${b})`;
        } else if (tile === T.GRASS) {
          const shade = 0.9 + Math.sin(tx * 3.3 + ty * 5.7) * 0.1;
          const r = Math.floor(0x4a * shade);
          const g = Math.floor(0x7c * shade);
          const b = Math.floor(0x2e * shade);
          color = `rgb(${r},${g},${b})`;
        }

        ctx.fillStyle = color;
        ctx.fillRect(sx, sy, TILE, TILE);

        if (!td?.transparent) {
          ctx.strokeStyle = 'rgba(0,0,0,0.15)';
          ctx.lineWidth = 0.5;
          ctx.strokeRect(sx, sy, TILE, TILE);
        }

        if (tile === T.SAND) {
          ctx.fillStyle = 'rgba(200,180,120,0.15)';
          const dots = Math.sin(tx * 12 + ty * 7) > 0.5 ? 2 : 1;
          for (let d = 0; d < dots; d++) {
            ctx.fillRect(sx + 5 + d * 15, sy + 8 + d * 12, 2, 2);
          }
        }
        if (tile === T.SNOW) {
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillRect(sx + 4, sy + 4, 3, 3);
          ctx.fillRect(sx + 18, sy + 14, 3, 3);
          ctx.fillRect(sx + 28, sy + 6, 2, 2);
        }
        if (tile === T.FLOWER) {
          ctx.fillStyle = '#FF6B9D';
          ctx.beginPath();
          ctx.arc(sx + 16, sy + 16, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFD700';
          ctx.beginPath();
          ctx.arc(sx + 16, sy + 16, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === T.MUSHROOM) {
          ctx.fillStyle = '#D2691E';
          ctx.fillRect(sx + 13, sy + 18, 6, 10);
          ctx.fillStyle = '#FF6347';
          ctx.beginPath();
          ctx.ellipse(sx + 16, sy + 16, 9, 6, 0, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = '#FFD700';
          ctx.beginPath();
          ctx.arc(sx + 12, sy + 14, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(sx + 20, sy + 12, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === T.CACTUS) {
          ctx.fillStyle = '#1a6e3a';
          ctx.fillRect(sx + 6, sy + 6, 20, 26);
          ctx.fillStyle = '#2d8a4e';
          ctx.fillRect(sx + 2, sy + 12, 8, 12);
          ctx.fillRect(sx + 22, sy + 8, 8, 14);
          ctx.fillStyle = '#FFD700';
          ctx.beginPath();
          ctx.arc(sx + 10, sy + 20, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === T.TORCH) {
          ctx.fillStyle = '#FFA500';
          const flicker = Math.sin(this.lavaAnim * 5 + tx + ty) * 2;
          ctx.beginPath();
          ctx.arc(sx + 16, sy + 10 + flicker, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFD700';
          ctx.beginPath();
          ctx.arc(sx + 16, sy + 10 + flicker, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#8B4513';
          ctx.fillRect(sx + 14, sy + 14, 4, 14);
        }
        if (tile === T.CHEST) {
          ctx.fillStyle = '#8B6914';
          ctx.fillRect(sx + 4, sy + 6, 24, 20);
          ctx.fillStyle = '#FFD700';
          ctx.fillRect(sx + 8, sy + 14, 16, 3);
          ctx.fillStyle = '#654321';
          ctx.beginPath();
          ctx.arc(sx + 16, sy + 16, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === T.WHEAT) {
          ctx.fillStyle = '#FFD700';
          for (let i = 0; i < 5; i++) {
            const wx = sx + 5 + i * 5;
            ctx.fillRect(wx, sy + 6, 2, 16);
            ctx.beginPath();
            ctx.arc(wx + 1, sy + 6, 3, Math.PI, 0);
            ctx.fill();
          }
        }
      }
    }

    const darkOverlay = Math.max(0, 0.35 - dark * 0.6);
    if (darkOverlay > 0.01) {
      ctx.fillStyle = `rgba(0,0,20,${darkOverlay})`;
      ctx.fillRect(0, 0, w, h);
    }

    for (const entity of game.entities) {
      const ex = entity.x - px + halfW;
      const ey = entity.y - py + halfH;
      if (ex < -30 || ex > w + 30 || ey < -30 || ey > h + 30) continue;

      const eColors = {
        sheep: '#FFFFFF', cow: '#8B4513', chicken: '#FFD700',
        wolf: '#555555', bear: '#4A3728', zombie: '#2d5a1e', slime: '#39FF14',
      };
      const eSize = {
        sheep: 10, cow: 14, chicken: 7, wolf: 11, bear: 16, zombie: 13, slime: 9,
      };

      ctx.fillStyle = eColors[entity.type] || '#888';
      const size = eSize[entity.type] || 10;

      if (entity.type === 'chicken') {
        ctx.beginPath();
        ctx.arc(ex, ey, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF6600';
        ctx.beginPath();
        ctx.moveTo(ex + 4, ey - 3);
        ctx.lineTo(ex + 10, ey - 8);
        ctx.lineTo(ex + 4, ey - 7);
        ctx.fill();
      } else if (entity.type === 'sheep') {
        ctx.fillStyle = '#E0E0E0';
        ctx.beginPath();
        ctx.arc(ex, ey, size + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(ex, ey - 2, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (entity.type === 'cow') {
        ctx.fillStyle = '#A0522D';
        ctx.beginPath();
        ctx.arc(ex, ey, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF8DC';
        ctx.beginPath();
        ctx.arc(ex - 4, ey - 4, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 4, ey - 4, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (entity.isHostile()) {
        ctx.fillStyle = entity.type === 'zombie' ? '#2d5a1e' : '#555';
        ctx.beginPath();
        ctx.arc(ex, ey, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(ex - 3, ey - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + 3, ey - 2, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(ex, ey, size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(entity.type, ex, ey + size + 10);

      if (entity.isHostile()) {
        ctx.fillStyle = `rgba(255,0,0,${0.3 + Math.sin(this.lavaAnim * 3) * 0.2})`;
        ctx.beginPath();
        ctx.arc(ex, ey, size + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    {
      const ex = halfW;
      const ey = halfH;
      ctx.fillStyle = '#3498db';
      ctx.beginPath();
      ctx.arc(ex, ey, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#2980b9';
      ctx.beginPath();
      ctx.arc(ex + 4, ey - 3, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(ex + 2, ey - 5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 7, ey - 5, 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5DADE2';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('你', ex, ey + 24);
    }

    const tx = Math.floor(p.x / TILE);
    const ty = Math.floor(p.y / TILE);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`坐标: ${tx}, ${ty} | 种子: ${world.seed}`, 10, h - 14);
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.floor(p.x)}, ${Math.floor(p.y)}`, w - 10, h - 14);
  }
}

// ===================== 16. INPUT HANDLER =====================
class InputHandler {
  constructor(game) {
    this.game = game;
    this.keys = {};
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseDown = false;
    this.rightMouseDown = false;
    this.miningProgress = 0;
    this.miningTarget = null;

    document.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
      this.onKeyPress(e.key.toLowerCase(), e);
    });
    document.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    const canvas = game.renderer.canvas;
    canvas.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });

    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this.mouseDown = true;
        this.miningProgress = 0;
        this.startMining(e);
      }
      if (e.button === 2) {
        this.rightMouseDown = true;
        this.placeBlock(e);
      }
    });

    canvas.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.mouseDown = false;
        this.miningProgress = 0;
        this.miningTarget = null;
      }
      if (e.button === 2) this.rightMouseDown = false;
    });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('resize', () => game.renderer.resize());
  }

  getWorldMousePos() {
    const p = this.game.player;
    const r = this.game.renderer;
    const wx = p.x + (this.mouseX - r.w / 2);
    const wy = p.y + (this.mouseY - r.h / 2);
    return { wx, wy };
  }

  getTargetTile() {
    const { wx, wy } = this.getWorldMousePos();
    return {
      tx: Math.floor(wx / CFG.TILE_SIZE),
      ty: Math.floor(wy / CFG.TILE_SIZE),
    };
  }

  startMining(e) {
    const { tx, ty } = this.getTargetTile();
    this.miningTarget = { tx, ty };
    this.miningProgress = 0;
    this.mineTick();
  }

  mineTick() {
    if (!this.miningTarget || !this.mouseDown) return;
    const { tx, ty } = this.miningTarget;
    const world = this.game.world;
    const player = this.game.player;
    const tile = world.getTile(tx, ty);

    if (tile === T.AIR || tile === T.WATER || tile === T.LAVA) {
      this.miningTarget = null;
      return;
    }

    const td = TILE_DATA[tile];
    const hardness = td?.hardness || 1;

    const ptx = Math.floor(player.x / CFG.TILE_SIZE);
    const pty = Math.floor(player.y / CFG.TILE_SIZE);
    const dist = Math.abs(tx - ptx) + Math.abs(ty - pty);
    if (dist > 6) {
      this.miningTarget = null;
      return;
    }

    this.miningProgress += hardness;

    if (this.miningProgress >= 20) {
      this.mineBlock(tx, ty, tile);
      this.miningProgress = 0;
    }

    setTimeout(() => this.mineTick(), 100);
  }

  mineBlock(tx, ty, tile) {
    const world = this.game.world;
    const player = this.game.player;
    const td = TILE_DATA[tile];

    const dropItem = td?.drop !== null && td?.drop !== undefined ? (td.drop === T.AIR ? null : TILE_TO_ITEM[td.drop]) : TILE_TO_ITEM[tile];

    if (dropItem) {
      player.addItem(dropItem, 1);
      this.game.addEventLog(`采集了 ${td?.name || '未知'}`);
    }

    world.setTile(tx, ty, T.AIR);
    player.addExp(2);
    this.game.inventoryManager.refresh();
    this.game.updateStats();
  }

  placeBlock(e) {
    const { tx, ty } = this.getTargetTile();
    const world = this.game.world;
    const player = this.game.player;

    const ptx = Math.floor(player.x / CFG.TILE_SIZE);
    const pty = Math.floor(player.y / CFG.TILE_SIZE);
    if (Math.abs(tx - ptx) + Math.abs(ty - pty) > 8) return;

    const current = world.getTile(tx, ty);
    if (current !== T.AIR && current !== T.WATER) return;

    const selected = player.selectedItem;
    if (!selected) return;

    const item = ITEMS[selected];
    if (!item || item.tile === null) return;

    if (player.removeItem(selected)) {
      world.setTile(tx, ty, item.tile);
      this.game.addEventLog(`放置了 ${item.name}`);
      player.addExp(1);
      this.game.inventoryManager.refresh();
      this.game.updateStats();
    }
  }

  onKeyPress(key, e) {
    const game = this.game;
    const player = game.player;

    if (key === 'e') {
      game.togglePanel('inventory');
      e.preventDefault();
    } else if (key === 'c') {
      game.togglePanel('crafting');
      game.craftingManager.render();
      e.preventDefault();
    } else if (key === 'f') {
      game.interact();
      e.preventDefault();
    } else if (key === 'escape') {
      game.closeAllPanels();
      e.preventDefault();
    }

    if (key >= '1' && key <= '9') {
      const idx = parseInt(key) - 1;
      if (idx < CFG.HOTBAR_SIZE) {
        player.hotbarIndex = idx;
        player.statsDirty = true;
        game.inventoryManager.renderHotbar();
      }
    }
    if (key === '0') {
      player.hotbarIndex = 9;
      player.statsDirty = true;
      game.inventoryManager.renderHotbar();
    }
  }

  isMoving() {
    return this.keys['w'] || this.keys['a'] || this.keys['s'] || this.keys['d'] ||
           this.keys['arrowup'] || this.keys['arrowdown'] || this.keys['arrowleft'] || this.keys['arrowright'];
  }

  updatePlayerMovement() {
    const p = this.game.player;
    if (!p.alive) return;

    let dx = 0, dy = 0;
    if (this.keys['w'] || this.keys['arrowup']) dy = -1;
    if (this.keys['s'] || this.keys['arrowdown']) dy = 1;
    if (this.keys['a'] || this.keys['arrowleft']) dx = -1;
    if (this.keys['d'] || this.keys['arrowright']) dx = 1;

    if (dx === 0 && dy === 0) {
      p.moving = false;
      return;
    }

    p.moving = true;
    const len = Math.sqrt(dx * dx + dy * dy);
    dx /= len;
    dy /= len;

    const speed = (this.keys['shift'] ? CFG.PLAYER_SPEED * CFG.RUN_MULTIPLIER : CFG.PLAYER_SPEED);

    const nx = p.x + dx * speed;
    const ny = p.y + dy * speed;

    const tlx = Math.floor((nx - 8) / CFG.TILE_SIZE);
    const tly = Math.floor((ny - 8) / CFG.TILE_SIZE);
    const brx = Math.floor((nx + 8) / CFG.TILE_SIZE);
    const bry = Math.floor((ny + 8) / CFG.TILE_SIZE);

    let canMoveX = true, canMoveY = true;
    for (let tx = tlx; tx <= brx; tx++) {
      for (let ty = tly; ty <= bry; ty++) {
        if (this.game.world.isSolid(tx, ty)) {
          if (dx !== 0) canMoveX = false;
          if (dy !== 0) canMoveY = false;
        }
      }
    }

    if (canMoveX) p.x += dx * speed;
    if (canMoveY) p.y += dy * speed;

    if (dx > 0) p.facing = 1;
    else if (dx < 0) p.facing = 2;
    if (dy > 0) p.facing = 3;
    else if (dy < 0) p.facing = 0;

    p.statsDirty = true;
  }
}

// ===================== 17. UI SYSTEM =====================
class UIManager {
  constructor(game) {
    this.game = game;
    this.setupEventListeners();
  }

  setupEventListeners() {
    document.querySelectorAll('.panel-close').forEach(el => {
      el.addEventListener('click', () => {
        this.game.closeAllPanels();
      });
    });

    document.querySelectorAll('.menu-btn').forEach(el => {
      el.addEventListener('click', () => {
        const panel = el.dataset.panel;
        this.game.togglePanel(panel);
        if (panel === 'crafting') this.game.craftingManager.render();
        if (panel === 'event-log') this.renderEventLog();
        if (panel === 'supabase-config') this.game.supabase.loadConfigIntoUI();
        if (panel === 'auth') this.game.supabase._updateUI();
      });
    });

    document.querySelectorAll('.btn-save').forEach(el => {
      el.addEventListener('click', () => {
        const action = el.dataset.action;
        this.game.handleSaveAction(action);
      });
    });

    $('btn-supabase-connect').addEventListener('click', () => {
      const url = $('supabase-url').value.trim();
      const key = $('supabase-key').value.trim();
      if (!url || !key) { $('supabase-status').textContent = '❌ 请填写 URL 和 Key'; return; }
      this.game.supabase.connect(url, key);
    });

    $('btn-auth-toggle').addEventListener('click', () => {
      this.game.togglePanel('auth');
      this.game.supabase._updateUI();
    });

    $('btn-auth-submit').addEventListener('click', () => {
      this.handleAuthSubmit();
    });

    $('btn-auth-logout').addEventListener('click', async () => {
      await this.game.supabase.signOut();
      this.game.showNotification('👋 已退出登录');
    });

    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const mode = tab.dataset.mode;
        $('auth-title').textContent = mode === 'login' ? '登录' : '注册';
        $('btn-auth-submit').textContent = mode === 'login' ? '登录' : '注册';
        $('auth-error').classList.add('hidden');
      });
    });

    $('auth-password').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.handleAuthSubmit();
    });
    $('auth-email').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') $('auth-password').focus();
    });

    $('btn-respawn').addEventListener('click', () => {
      this.game.respawn();
    });

    this.loadSupabaseConfigFromStorage();
  }

  loadSupabaseConfigFromStorage() {
    const url = localStorage.getItem('sandbox_supabase_url');
    const key = localStorage.getItem('sandbox_supabase_key');
    if (url) $('supabase-url').value = url;
    if (key) $('supabase-key').value = key;
  }

  async handleAuthSubmit() {
    const mode = document.querySelector('.auth-tab.active')?.dataset.mode || 'login';
    const email = $('auth-email').value.trim();
    const password = $('auth-password').value;
    const errorEl = $('auth-error');
    const submitBtn = $('btn-auth-submit');
    const loadingEl = $('auth-loading');

    errorEl.classList.add('hidden');
    if (!email || !password) {
      errorEl.textContent = '请填写邮箱和密码';
      errorEl.classList.remove('hidden');
      return;
    }
    if (password.length < 6) {
      errorEl.textContent = '密码至少 6 位';
      errorEl.classList.remove('hidden');
      return;
    }

    submitBtn.disabled = true;
    loadingEl.classList.remove('hidden');
    try {
      if (mode === 'register') {
        await this.game.supabase.signUp(email, password);
        this.game.showNotification('📧 注册成功！请查看邮箱确认（或在 Supabase 关闭邮箱确认）');
      } else {
        await this.game.supabase.signIn(email, password);
        this.game.showNotification('✅ 登录成功！');
        this.game.closeAllPanels();
      }
    } catch (e) {
      errorEl.textContent = e.message;
      errorEl.classList.remove('hidden');
    }
    submitBtn.disabled = false;
    loadingEl.classList.add('hidden');
  }

  renderEventLog() {
    const container = $('event-log-content');
    container.innerHTML = '';
    for (const entry of this.game.eventSystem.log) {
      const div = document.createElement('div');
      div.className = 'event-log-entry';
      div.textContent = entry;
      container.appendChild(div);
    }
    if (this.game.eventSystem.log.length === 0) {
      container.innerHTML = '<div style="color:#666;font-size:12px;text-align:center;padding:20px;">暂无事件记录</div>';
    }
    container.scrollTop = container.scrollHeight;
  }
}

// ===================== 18. SAVE / LOAD (LOCAL) =====================
class SaveManager {
  constructor(game) {
    this.game = game;
  }

  saveToLocal() {
    try {
      const data = this.serialize();
      localStorage.setItem('sandworld_save', JSON.stringify(data));
      localStorage.setItem('sandworld_save_time', Date.now().toString());
      $('save-status').textContent = '✅ 本地存档成功！';
      return true;
    } catch (e) {
      $('save-status').textContent = '❌ 本地存档失败: ' + e.message;
      return false;
    }
  }

  loadFromLocal() {
    try {
      const raw = localStorage.getItem('sandworld_save');
      if (!raw) {
        $('save-status').textContent = '❌ 未找到存档';
        return false;
      }
      const data = JSON.parse(raw);
      this.deserialize(data);
      $('save-status').textContent = '✅ 本地读档成功！';
      this.game.inventoryManager.refresh();
      this.game.updateStats();
      return true;
    } catch (e) {
      $('save-status').textContent = '❌ 读档失败: ' + e.message;
      return false;
    }
  }

  serialize() {
    const g = this.game;
    const p = g.player;
    const data = {
      version: 1,
      timestamp: Date.now(),
      worldSeed: g.world.seed,
      day: g.day,
      tick: g.tick,
      player: p.getState(),
      entities: g.entities.map(e => ({
        type: e.type, x: e.x, y: e.y,
        health: e.health, state: e.state,
      })),
      eventLog: g.eventSystem.log,
      totalEvents: g.eventSystem.totalEvents,
    };
    return data;
  }

  deserialize(data) {
    const g = this.game;
    g.world = new World(data.worldSeed);
    g.day = data.day || 1;
    g.tick = data.tick || 0;
    g.player.setState(data.player);
    g.entities = [];
    for (const ed of (data.entities || [])) {
      const e = new Entity(ed.type, ed.x, ed.y, g.world);
      e.health = ed.health;
      e.state = ed.state;
      g.entities.push(e);
    }
    g.eventSystem.log = data.eventLog || [];
    g.eventSystem.totalEvents = data.totalEvents || 0;
  }

  hasLocalSave() {
    return localStorage.getItem('sandworld_save') !== null;
  }
}

// ===================== 19. SUPABASE AUTH & SYNC =====================
class SupabaseManager {
  constructor(game) {
    this.game = game;
    this.client = null;
    this.user = null;
    this.session = null;
    this.ready = false;
    this.syncInterval = null;
    this.realtimeChannel = null;
    this.lastSyncTime = 0;
    this.syncDirty = false;
    this.syncStatus = 'disconnected';
    this._deferredUI = null;
  }

  tryAutoConnect() {
    const url = localStorage.getItem('sandbox_supabase_url');
    const key = localStorage.getItem('sandbox_supabase_key');
    if (url && key) return this.connect(url, key, true);
    return false;
  }

  connect(url, key, silent = false) {
    try {
      this.client = supabase.createClient(url, key, {
        auth: { autoRefreshToken: true, persistSession: true },
      });
      this.ready = true;
      if (!silent) {
        localStorage.setItem('sandbox_supabase_url', url);
        localStorage.setItem('sandbox_supabase_key', key);
      }
      this.client.auth.onAuthStateChange((event, session) => {
        this.session = session;
        this.user = session?.user || null;
        if (event === 'SIGNED_IN') this._onSignedIn();
        else if (event === 'SIGNED_OUT') this._onSignedOut();
        this._updateUI();
      });
      this.client.auth.getSession().then(({ data: { session } }) => {
        if (session) { this.session = session; this.user = session.user; this._onSignedIn(); this._updateUI(); }
        this._resolveDeferredUI();
      });
      if (!silent) $('supabase-status').textContent = '✅ Supabase 连接成功！';
      return true;
    } catch (e) {
      if (!silent) $('supabase-status').textContent = '❌ 连接失败: ' + e.message;
      return false;
    }
  }

  _onSignedIn() {
    this.syncStatus = 'connected';
    this._startAutoSync();
    this._setupRealtime();
    this._syncFromCloud();
    this._updateUI();
    this.game.showNotification('☁️ 云端已连接');
  }

  _onSignedOut() {
    this.syncStatus = 'disconnected';
    this._stopAutoSync();
    this._teardownRealtime();
    this._updateUI();
  }

  async signUp(email, password) {
    if (!this.client) throw new Error('请先连接 Supabase');
    const { data, error } = await this.client.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  }

  async signIn(email, password) {
    if (!this.client) throw new Error('请先连接 Supabase');
    const { data, error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async signOut() {
    await this.client?.auth.signOut();
  }

  async _syncToCloud() {
    if (!this.isAuthenticated || !this.client) return;
    this.syncStatus = 'syncing';
    this._updateUI();
    try {
      const saveData = this.game.saveManager.serialize();
      const { error } = await this.client.from('sandbox_saves').upsert({
        user_id: this.user.id,
        save_data: saveData,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });
      if (error) throw error;
      this.lastSyncTime = Date.now();
      this.syncDirty = false;
      this.syncStatus = 'connected';
    } catch (e) {
      console.error('sync failed:', e);
      this.syncStatus = 'error';
    }
    this._updateUI();
  }

  async _syncFromCloud() {
    if (!this.isAuthenticated || !this.client) return false;
    try {
      const { data, error } = await this.client
        .from('sandbox_saves')
        .select('save_data')
        .eq('user_id', this.user.id)
        .maybeSingle();
      if (error || !data?.save_data) return false;
      this.game.saveManager.deserialize(data.save_data);
      this.game.inventoryManager.refresh();
      this.game.updateStats();
      this.game.showNotification('☁️ 云端存档已加载');
      return true;
    } catch (e) {
      console.error('cloud load failed:', e);
      return false;
    }
  }

  async manualSaveToCloud() {
    if (!this.isAuthenticated) { $('save-status').textContent = '❌ 请先登录账号'; return false; }
    await this._syncToCloud();
    $('save-status').textContent = '✅ 云端存档成功！';
    return true;
  }

  async manualLoadFromCloud() {
    if (!this.isAuthenticated) { $('save-status').textContent = '❌ 请先登录账号'; return false; }
    const ok = await this._syncFromCloud();
    $('save-status').textContent = ok ? '✅ 云端读档成功！' : '❌ 云端未找到存档';
    return ok;
  }

  _startAutoSync() {
    this._stopAutoSync();
    this.syncInterval = setInterval(() => {
      if (this.isAuthenticated && this.syncDirty) this._syncToCloud();
    }, 15000);
  }

  _stopAutoSync() {
    if (this.syncInterval) { clearInterval(this.syncInterval); this.syncInterval = null; }
  }

  markDirty() { this.syncDirty = true; }

  _setupRealtime() {
    if (!this.isAuthenticated || !this.client) return;
    this.realtimeChannel = this.client.channel('sandbox-sync')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'sandbox_saves', filter: `user_id=eq.${this.user.id}` },
        (payload) => {
          if (payload.eventType === 'UPDATE' && Date.now() - this.lastSyncTime > 3000) {
            this.game.showNotification('🔄 云端数据已更新');
            this._syncFromCloud();
          }
        }
      )
      .subscribe();
  }

  _teardownRealtime() {
    if (this.realtimeChannel) { this.client?.removeChannel(this.realtimeChannel); this.realtimeChannel = null; }
  }

  get isAuthenticated() { return !!this.user; }

  loadConfigIntoUI() {
    $('supabase-url').value = localStorage.getItem('sandbox_supabase_url') || '';
    $('supabase-key').value = localStorage.getItem('sandbox_supabase_key') || '';
  }

  _updateUI() {
    const dot = $('sync-dot');
    const email = $('user-email');
    const authBtn = $('btn-auth-toggle');
    const syncText = $('sync-status-text');
    if (dot) dot.className = 'sync-dot ' + (this.isAuthenticated ? this.syncStatus : 'disconnected');
    if (email) email.textContent = this.isAuthenticated ? (this.user?.email || '已登录') : '未登录';
    if (authBtn) authBtn.textContent = this.isAuthenticated ? '账号' : '登录';
    if (syncText) {
      const m = { connected: '已同步', syncing: '同步中...', disconnected: '', error: '异常' };
      syncText.textContent = this.isAuthenticated ? (m[this.syncStatus] || '') : '';
    }
    const authForm = $('auth-form');
    const authInfo = $('auth-user-info');
    const authEmail = $('auth-user-email');
    const authSyncDot = $('auth-sync-dot');
    const authSyncText = $('auth-sync-text');
    if (authForm && authInfo) {
      if (this.isAuthenticated) {
        authForm.classList.add('hidden');
        authInfo.classList.remove('hidden');
        if (authEmail) authEmail.textContent = this.user?.email || '';
        if (authSyncDot) authSyncDot.className = 'sync-dot ' + this.syncStatus;
        if (authSyncText) {
          const m = { connected: '实时同步中', syncing: '同步中...', disconnected: '未连接', error: '同步异常' };
          authSyncText.textContent = m[this.syncStatus] || '';
        }
      } else {
        authForm.classList.remove('hidden');
        authInfo.classList.add('hidden');
      }
    }
  }
}

// ===================== 20. GAME =====================
class Game {
  constructor() {
    this.canvas = $('gameCanvas');
    this.renderer = new Renderer(this.canvas);
    this.world = new World(CFG.WORLD_SEED);
    this.player = new Player(this.world);
    this.entities = [];
    this.eventSystem = new EventSystem(this);
    this.inputHandler = new InputHandler(this);
    this.inventoryManager = new InventoryManager(this);
    this.craftingManager = new CraftingManager(this);
    this.saveManager = new SaveManager(this);
    this.supabase = new SupabaseManager(this);
    this.uiManager = new UIManager(this);

    this.day = 1;
    this.tick = 0;
    this.dayTime = 0.25;
    this.running = true;
    this.lastSaveTime = Date.now();
    this.notificationTimeout = null;
    this.loaded = false;
  }

  async init() {
    this.showLoading('寻找出生点...');
    this.player.findSpawn();

    this.showLoading('生成世界...');
    this.world.ensureChunksAround(
      Math.floor(this.player.x / CFG.TILE_SIZE),
      Math.floor(this.player.y / CFG.TILE_SIZE),
      3
    );

    this.showLoading('初始化生态系统...');
    this.spawnInitialEntities();

    this.showLoading('连接云服务...');
    this.supabase.tryAutoConnect();

    this.showLoading('准备界面...');
    this.inventoryManager.renderHotbar();
    this.updateStats();

    setTimeout(() => {
      $('loading-screen').classList.add('hidden');
      this.loaded = true;
      this.startLoop();
    }, 800);
  }

  spawnInitialEntities() {
    const px = this.player.x, py = this.player.y;
    const types = ['sheep', 'cow', 'chicken', 'sheep', 'chicken'];
    for (const type of types) {
      for (let i = 0; i < 2; i++) {
        const ex = px + (Math.random() - 0.5) * 200;
        const ey = py + (Math.random() - 0.5) * 200;
        this.entities.push(new Entity(type, ex, ey, this.world));
      }
    }
    for (let i = 0; i < 2; i++) {
      const ex = px + (Math.random() - 0.5) * 300;
      const ey = py + (Math.random() - 0.5) * 300;
      this.entities.push(new Entity('wolf', ex, ey, this.world));
    }
  }

  showLoading(text) {
    $('loading-text').textContent = text;
    const fill = $('loading-fill');
    const current = parseFloat(fill.style.width) || 0;
    fill.style.width = Math.min(current + 20, 90) + '%';
  }

  startLoop() {
    setInterval(() => this.tick(), CFG.GAME_SPEED);
    const renderLoop = () => {
      this.render();
      requestAnimationFrame(renderLoop);
    };
    renderLoop();
  }

  tick() {
    if (!this.running) return;

    this.tick++;
    this.dayTime = (this.tick % CFG.DAY_LENGTH) / CFG.DAY_LENGTH;

    if (this.tick % CFG.DAY_LENGTH === 0 && this.tick > 0) {
      this.day++;
      this.addEventLog(`☀️ 第 ${this.day} 天来临`);
    }

    this.inputHandler.updatePlayerMovement();
    this.player.tick();

    for (let i = this.entities.length - 1; i >= 0; i--) {
      const e = this.entities[i];
      e.update(1, this.player);

      if (e.health <= 0) {
        const drops = e.getDrop();
        for (const d of drops) {
          this.player.addItem(d.item, d.count);
        }
        this.entities.splice(i, 1);
        continue;
      }

      if (e.isHostile() && !e.isPassive()) {
        const dx = this.player.x - e.x;
        const dy = this.player.y - e.y;
        if (Math.hypot(dx, dy) < 24) {
          this.player.damage(0.3);
        }
      }
    }

    if (this.entities.length < 5) {
      const types = ['sheep', 'chicken', 'cow'];
      const type = types[Math.floor(Math.random() * types.length)];
      const ex = this.player.x + (Math.random() - 0.5) * 250;
      const ey = this.player.y + (Math.random() - 0.5) * 250;
      this.entities.push(new Entity(type, ex, ey, this.world));
    }

    this.eventSystem.tick();
    this.eventSystem.update();

    if (this.tick % 10 === 0 && this.player.statsDirty) {
      this.updateStats();
      this.player.statsDirty = false;
      this.supabase.markDirty();
    }

    if (this.tick % 5 === 0) {
      this.inventoryManager.renderHotbar();
    }

    if (!this.player.alive && !$('death-screen').classList.contains('hidden') === false) {
      $('death-info').textContent = this.player.deathInfo || '你未能幸存';
      $('death-screen').classList.remove('hidden');
    }

    if (Date.now() - this.lastSaveTime > CFG.SAVE_INTERVAL) {
      this.saveManager.saveToLocal();
      this.lastSaveTime = Date.now();
    }
  }

  render() {
    if (this.loaded) {
      this.renderer.render(this);
    }
  }

  updateStats() {
    const p = this.player;
    const fmt = v => Math.floor(clamp(v, 0, CFG.MAX_STAT));

    $('stat-health').querySelector('.stat-fill').style.width = (p.health / CFG.MAX_STAT * 100) + '%';
    $('stat-health').querySelector('.stat-val').textContent = fmt(p.health);
    $('stat-hunger').querySelector('.stat-fill').style.width = (p.hunger / CFG.MAX_STAT * 100) + '%';
    $('stat-hunger').querySelector('.stat-val').textContent = fmt(p.hunger);
    $('stat-thirst').querySelector('.stat-fill').style.width = (p.thirst / CFG.MAX_STAT * 100) + '%';
    $('stat-thirst').querySelector('.stat-val').textContent = fmt(p.thirst);
    $('stat-energy').querySelector('.stat-fill').style.width = (p.energy / CFG.MAX_STAT * 100) + '%';
    $('stat-energy').querySelector('.stat-val').textContent = fmt(p.energy);
    $('level-val').textContent = p.level;
    $('day-count').textContent = this.day;

    const healthFill = $('stat-health').querySelector('.stat-fill');
    if (p.health < 25) healthFill.style.background = 'linear-gradient(90deg, #e74c3c, #ff4444)';
    else if (p.health < 50) healthFill.style.background = 'linear-gradient(90deg, #e67e22, #f39c12)';
    else healthFill.style.background = 'linear-gradient(90deg, #e74c3c, #ff6b6b)';
  }

  showNotification(text) {
    const el = $('event-notification');
    el.textContent = text;
    el.classList.add('show');
    if (this.notificationTimeout) clearTimeout(this.notificationTimeout);
    this.notificationTimeout = setTimeout(() => {
      el.classList.remove('show');
    }, 3000);
  }

  addEventLog(text) {
    this.eventSystem.log.push(`[第${this.day}天] ${text}`);
  }

  togglePanel(panelId) {
    const panel = $(`panel-${panelId}`);
    if (!panel) return;

    const isHidden = panel.classList.contains('hidden');
    this.closeAllPanels();
    if (isHidden) {
      panel.classList.remove('hidden');
      if (panelId === 'inventory') this.inventoryManager.renderInventory();
      if (panelId === 'crafting') this.craftingManager.render();
      if (panelId === 'event-log') this.uiManager.renderEventLog();
    }
  }

  closeAllPanels() {
    document.querySelectorAll('.game-panel').forEach(p => p.classList.add('hidden'));
  }

  interact() {
    const tx = Math.floor(this.player.x / CFG.TILE_SIZE);
    const ty = Math.floor(this.player.y / CFG.TILE_SIZE) + 1;

    const tile = this.world.getTile(tx, ty);
    if (tile === T.WATER) {
      this.player.drink(15);
      this.addEventLog('在河边喝水，口渴值恢复');
      this.inventoryManager.refresh();
    } else if (tile === T.CHEST) {
      const rarities = ['wood', 'stone', 'food', 'coal', 'gem', 'gold_ore'];
      const reward = rarities[Math.floor(Math.random() * rarities.length)];
      const count = 1 + Math.floor(Math.random() * 3);
      this.player.addItem(reward, count);
      this.addEventLog(`打开箱子获得 ${count} 个 ${ITEMS[reward]?.name || reward}`);
      this.inventoryManager.refresh();
    } else if (tile === T.WHEAT) {
      this.player.addItem('wheat', 2);
      this.world.setTile(tx, ty, T.FARMLAND);
      this.addEventLog('收割了小麦');
      this.inventoryManager.refresh();
    } else {
      this.showNotification('此处没有可交互的目标');
    }
  }

  handleSaveAction(action) {
    const status = $('save-status');
    switch (action) {
      case 'save-local':
        this.saveManager.saveToLocal();
        break;
      case 'load-local':
        this.saveManager.loadFromLocal();
        break;
      case 'save-cloud':
        this.supabase.manualSaveToCloud();
        break;
      case 'load-cloud':
        this.supabase.manualLoadFromCloud();
        break;
      case 'new-game':
        if (confirm('确定开始新游戏？当前进度将丢失（除非已存档）')) {
          this.restart();
        }
        break;
    }
  }

  restart() {
    CFG.WORLD_SEED = Math.floor(Math.random() * 2147483647);
    this.world = new World(CFG.WORLD_SEED);
    this.player = new Player(this.world);
    this.entities = [];
    this.eventSystem = new EventSystem(this);
    this.eventSystem.log = [];
    this.eventSystem.totalEvents = 0;
    this.day = 1;
    this.tick = 0;
    this.dayTime = 0.25;

    this.player.findSpawn();
    this.world.ensureChunksAround(
      Math.floor(this.player.x / CFG.TILE_SIZE),
      Math.floor(this.player.y / CFG.TILE_SIZE),
      3
    );
    this.spawnInitialEntities();
    this.inventoryManager.refresh();
    this.updateStats();
    this.closeAllPanels();
    $('death-screen').classList.add('hidden');
    this.showNotification('🔄 新世界已生成！');
  }

  respawn() {
    this.player.alive = true;
    this.player.health = CFG.MAX_STAT * 0.5;
    this.player.hunger = CFG.MAX_STAT * 0.5;
    this.player.thirst = CFG.MAX_STAT * 0.5;
    this.player.energy = CFG.MAX_STAT * 0.5;
    this.player.x = this.player.spawnX;
    this.player.y = this.player.spawnY;
    $('death-screen').classList.add('hidden');
    this.updateStats();
    this.showNotification('💫 你已重生');
  }
}

// ===================== 21. SELF-ITERATION FRAMEWORK =====================
const ITERATION_FRAMEWORK = {
  version: '1.0.0',
  generated: new Date().toISOString(),

  meta: {
    totalTiles: Object.keys(TILE_DATA).length,
    totalItems: Object.keys(ITEMS).length,
    totalRecipes: RECIPES.length,
    totalEvents: EVENT_TEMPLATES.length,
  },

  extensionPoints: {
    tiles: {
      location: 'TILE_DATA object in game.js',
      howToAdd: 'Add new entry to TILE object, then add color/name/hardness to TILE_DATA',
      example: '[T.NEW_TILE]: { name: \'名称\', color: \'#HEX\', solid: true, transparent: false, hardness: 3, drop: T.NEW_TILE }',
    },
    items: {
      location: 'ITEMS object in game.js',
      howToAdd: 'Add new entry with name, icon, and associated tile ID',
    },
    recipes: {
      location: 'RECIPES array in game.js',
      howToAdd: 'Add { result, count, ingredients: { item: count }, category }',
    },
    events: {
      location: 'EVENT_TEMPLATES array in game.js',
      howToAdd: 'Add { id, name, desc, rarity, effect } then add case in EventSystem.trigger()',
    },
    entities: {
      location: 'Entity class in game.js',
      howToAdd: 'Add type to maxHealth(), baseSpeed(), isHostile(), getDrop() methods',
    },
    biomes: {
      location: 'WorldGen.biome() and WorldGen.tileFor() in game.js',
      howToAdd: 'Add new biome string and tile mapping in tileFor() method',
    },
  },

  getAnalysis(state) {
    return {
      timestamp: Date.now(),
      playerLevel: state?.player?.level || 1,
      playerItems: state?.player ? Object.keys(ITEMS).filter(k => state.player.countItem(k) > 0).length : 0,
      daysSurvived: state?.day || 1,
      eventsExperienced: state?.eventSystem?.totalEvents || 0,
      tilesDiscovered: (() => {
        if (!state?.world?.chunks) return 0;
        return state.world.chunks.size;
      })(),
    };
  },

  generateSuggestionPrompt(analysis) {
    return `
SandWorld 游戏迭代指令模板
============================
当前版本: ${this.version}
分析数据:
- 玩家等级: ${analysis.playerLevel}
- 已收集物品种类: ${analysis.playerItems}
- 存活天数: ${analysis.daysSurvived}
- 经历事件数: ${analysis.eventsExperienced}
- 已探索区块: ${analysis.tilesDiscovered}

请根据以下方向对游戏进行迭代:
1. 新增 X 种方块/物品 (当前共 ${this.meta.totalTiles} 种方块，${this.meta.totalItems} 种物品)
2. 新增 X 种合成配方 (当前共 ${this.meta.totalRecipes} 种)
3. 新增 X 种随机事件 (当前共 ${this.meta.totalEvents} 种)
4. 新增 X 种生物/实体
5. 优化交互体验

具体要求:
- 保持纯 HTML+CSS+JS 无依赖
- 扩展 TILE_DATA / ITEMS / RECIPES / EVENT_TEMPLATES
- 遵循现有代码结构和命名规范
- 确保新增内容与现有系统兼容
- 代码中游戏平衡性调整建议

所有扩展点在 game.js 中以注释标记，可直接定位插入。
`.trim();
  },

  suggestImprovements() {
    const suggestions = [];
    const meta = this.meta;

    if (meta.totalTiles < 40) suggestions.push('增加更多方块类型：如宝石块、黑曜石、书架等');
    if (meta.totalItems < 35) suggestions.push('增加更多物品：如药水、附魔书、工具升级等');
    if (meta.totalRecipes < 30) suggestions.push('增加更多合成配方：如武器、防具、装饰品等');
    if (meta.totalEvents < 25) suggestions.push('增加更多随机事件：如日食、月圆、贸易商等');
    if (meta.totalEntities < 10) suggestions.push('增加更多生物：如鱼、鸟、龙、商人等');

    suggestions.push('优化方向建议:');
    suggestions.push('- 增加音效和背景音乐');
    suggestions.push('- 增加多人联机功能');
    suggestions.push('- 增加更复杂的AI行为树');
    suggestions.push('- 增加地形编辑工具（笔刷、填充等）');
    suggestions.push('- 增加成就/目标系统（可选）');
    suggestions.push('- 优化移动端触控支持');
    suggestions.push('- 增加世界地图/小地图功能');

    return suggestions;
  },
};

// ===================== 22. INITIALIZATION =====================
let GAME = null;

window.addEventListener('DOMContentLoaded', async () => {
  GAME = new Game();
  window.GAME = GAME;
  await GAME.init();
});
