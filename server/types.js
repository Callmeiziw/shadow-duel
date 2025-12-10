// server/types.js

/**
 * @typedef {Object} Vector
 * @property {number} x
 * @property {number} y
 */

/**
 * @typedef {Object} InputState
 * @property {boolean} up
 * @property {boolean} down
 * @property {boolean} left
 * @property {boolean} right
 * @property {boolean} dash
 * @property {boolean} shoot
 * @property {number} mouseX
 * @property {number} mouseY
 */

/**
 * @typedef {Object} WeaponType
 * @property {string} name
 * @property {number} damage
 * @property {number} range
 * @property {number} cooldown
 * @property {number} speed
 */

/**
 * @typedef {Object} PlayerState
 * @property {string} id
 * @property {string} nickname
 * @property {string} color
 * @property {number} x
 * @property {number} y
 * @property {number} hp
 * @property {number} shield
 * @property {number} score
 * @property {boolean} isDead
 * @property {Array<string>} inventory
 * @property {number} activeSlot
 */

/**
 * @typedef {Object} GameState
 * @property {PlayerState} me
 * @property {PlayerState} opponent
 * @property {PlayerState} opponentGhost
 * @property {Array<Object>} projectiles
 * @property {Array<Object>} pickups
 * @property {number} timeLeft
 */
