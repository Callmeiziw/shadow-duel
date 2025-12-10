import { CONFIG } from './config.js';

export class Pickup {
    constructor(id, x, y, type, name) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.type = type; // 'weapon' or 'shield'
        this.name = name; // 'AK47', 'Shield', etc.
        this.active = true;
        this.radius = CONFIG.PICKUP_SIZE;
    }

    checkCollision(player) {
        if (!this.active || player.isDead) return false;

        const dx = this.x - player.x;
        const dy = this.y - player.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        return dist < (CONFIG.PLAYER_RADIUS + this.radius);
    }
}
