// server/projectile.js
import { CONFIG } from './config.js';

export class Projectile {
    constructor(ownerId, x, y, angle) {
        this.ownerId = ownerId;
        this.x = x;
        this.y = y;
        this.startX = x;
        this.startY = y;
        this.angle = angle;
        this.speed = CONFIG.PROJECTILE_SPEED;
        this.range = 1000; // Default
        this.damage = CONFIG.PROJECTILE_DAMAGE;
        this.active = true;
    }

    update(dt) {
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;

        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Range check
        const dx = this.x - this.startX;
        const dy = this.y - this.startY;
        if (dx * dx + dy * dy > this.range * this.range) {
            this.active = false;
        }

        // Wall collisions
        if (this.x < 0 || this.x > CONFIG.MAP_WIDTH || this.y < 0 || this.y > CONFIG.MAP_HEIGHT) {
            this.active = false;
        }

        // Obstacle collisions
        for (const obs of CONFIG.OBSTACLES) {
            if (
                this.x > obs.x && this.x < obs.x + obs.w &&
                this.y > obs.y && this.y < obs.y + obs.h
            ) {
                this.active = false;
            }
        }
    }

    checkCollision(player) {
        if (!this.active || player.isDead || player.id === this.ownerId) return false;

        const dx = this.x - player.x;
        const dy = this.y - player.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        return dist < (CONFIG.PLAYER_RADIUS + CONFIG.PROJECTILE_RADIUS);
    }
}
