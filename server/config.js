// server/config.js

export const CONFIG = {
  // Server settings
  PORT: process.env.PORT || 3000,
  TICK_RATE: 30, // Ticks per second

  // Game settings
  MATCH_DURATION: 180, // Seconds (3 minutes)
  SCORE_TO_WIN: 3,

  RESPAWN_TIME: 3000, // Milliseconds

  // Map settings
  MAP_WIDTH: 1200,
  MAP_HEIGHT: 800,
  OBSTACLES: [
    { x: 580, y: 300, w: 40, h: 200 }, // Center wall
    { x: 200, y: 200, w: 100, h: 100 }, // Left block
    { x: 900, y: 500, w: 100, h: 100 }, // Right block
  ],

  // Weapons
  WEAPONS: {
    Fists: { name: 'Fists', damage: 5, range: 50, cooldown: 500, speed: 0, type: 'melee' },
    Pistol: { name: 'Pistol', damage: 15, range: 600, cooldown: 400, speed: 800, type: 'ranged' },
    AK47: { name: 'AK47', damage: 10, range: 700, cooldown: 100, speed: 900, type: 'ranged' },
    Sniper: { name: 'Sniper', damage: 80, range: 1200, cooldown: 1500, speed: 2000, type: 'ranged' }
  },

  // Pickups
  PICKUP_SPAWN_RATE: 5000, // ms
  MAX_PICKUPS: 5,
  SHIELD_AMOUNT: 50,
  PICKUP_SIZE: 20,

  // Player settings
  PLAYER_RADIUS: 20,
  PLAYER_SPEED: 300, // Pixels per second
  PLAYER_HP: 100,
  DASH_SPEED: 800, // Pixels per second
  DASH_DURATION: 200, // Milliseconds
  DASH_COOLDOWN: 2000, // Milliseconds

  // Projectile settings
  PROJECTILE_SPEED: 600, // Pixels per second
  PROJECTILE_RADIUS: 5,
  PROJECTILE_DAMAGE: 20,
  PROJECTILE_LIFETIME: 2000, // Milliseconds
};
