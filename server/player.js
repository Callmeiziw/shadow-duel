// server/player.js
import { CONFIG } from './config.js';

export class Player {
    constructor(id, x, y, nickname = "Player", color = "#0f3460") {
        this.id = id;
        this.x = x;
        this.y = y;
        this.nickname = nickname;
        this.color = color;
        this.hp = CONFIG.PLAYER_HP;
        this.shield = 0;
        this.score = 0;
        this.isDead = false;
        this.respawnTimer = 0;

        // Inventory
        this.inventory = ['Fists', null, null];
        this.activeSlot = 0;
        this.shootCooldown = 0;

        // Movement
        this.vx = 0;
        this.vy = 0;
        this.dashCooldown = 0;
        this.dashTime = 0; // Time remaining in dash

        // Input state
        this.input = {
            up: false, down: false, left: false, right: false,
            dash: false, shoot: false, mouseX: 0, mouseY: 0,
            slot1: false, slot2: false, slot3: false
        };

        // History removed for real-time gameplay
    }

    getActiveWeapon() {
        const weaponName = this.inventory[this.activeSlot];
        return CONFIG.WEAPONS[weaponName] || CONFIG.WEAPONS.Fists;
    }

    switchSlot(slotIndex) {
        if (slotIndex >= 0 && slotIndex < 3 && this.inventory[slotIndex]) {
            this.activeSlot = slotIndex;
        }
    }

    pickupItem(type, name) {
        if (type === 'weapon') {
            // Try to find empty slot
            const emptySlot = this.inventory.indexOf(null);
            if (emptySlot !== -1) {
                this.inventory[emptySlot] = name;
                this.activeSlot = emptySlot; // Auto switch to new weapon
            } else {
                // Replace current
                this.inventory[this.activeSlot] = name;
            }
        } else if (type === 'shield') {
            this.shield = Math.min(this.shield + CONFIG.SHIELD_AMOUNT, 100);
        }
    }

    update(dt) {
        if (this.isDead) {
            this.respawnTimer -= dt * 1000;
            if (this.respawnTimer <= 0) {
                this.respawn();
            }
            return;
        }

        // Handle Weapon Switch
        if (this.input.slot1) this.switchSlot(0);
        if (this.input.slot2) this.switchSlot(1);
        if (this.input.slot3) this.switchSlot(2);

        // Handle Dash
        if (this.dashCooldown > 0) this.dashCooldown -= dt * 1000;

        let speed = CONFIG.PLAYER_SPEED;

        if (this.input.dash && this.dashCooldown <= 0) {
            this.dashTime = CONFIG.DASH_DURATION;
            this.dashCooldown = CONFIG.DASH_COOLDOWN;
        }

        if (this.dashTime > 0) {
            speed = CONFIG.DASH_SPEED;
            this.dashTime -= dt * 1000;
        }

        // Calculate velocity based on input
        this.vx = 0;
        this.vy = 0;
        if (this.input.up) this.vy -= 1;
        if (this.input.down) this.vy += 1;
        if (this.input.left) this.vx -= 1;
        if (this.input.right) this.vx += 1;

        // Normalize diagonal movement
        if (this.vx !== 0 || this.vy !== 0) {
            const len = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            this.vx = (this.vx / len) * speed;
            this.vy = (this.vy / len) * speed;
        }

        // Apply movement
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Map boundaries
        this.x = Math.max(CONFIG.PLAYER_RADIUS, Math.min(CONFIG.MAP_WIDTH - CONFIG.PLAYER_RADIUS, this.x));
        this.y = Math.max(CONFIG.PLAYER_RADIUS, Math.min(CONFIG.MAP_HEIGHT - CONFIG.PLAYER_RADIUS, this.y));

        // Obstacle collisions
        for (const obs of CONFIG.OBSTACLES) {
            this.resolveRectCollision(obs);
        }
    }

    resolveRectCollision(rect) {
        // Simple AABB vs Circle resolution
        const closestX = Math.max(rect.x, Math.min(this.x, rect.x + rect.w));
        const closestY = Math.max(rect.y, Math.min(this.y, rect.y + rect.h));

        const dx = this.x - closestX;
        const dy = this.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < CONFIG.PLAYER_RADIUS * CONFIG.PLAYER_RADIUS) {
            const dist = Math.sqrt(distSq);
            if (dist === 0) return; // Prevent division by zero
            const overlap = CONFIG.PLAYER_RADIUS - dist;
            const nx = dx / dist;
            const ny = dy / dist;
            this.x += nx * overlap;
            this.y += ny * overlap;
        }
    }

    takeDamage(amount) {
        if (this.isDead) return;

        // Shield absorption
        if (this.shield > 0) {
            if (this.shield >= amount) {
                this.shield -= amount;
                amount = 0;
            } else {
                amount -= this.shield;
                this.shield = 0;
            }
        }

        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.isDead = true;
            this.respawnTimer = CONFIG.RESPAWN_TIME;
            this.shield = 0; // Reset shield on death
            // Reset inventory? Maybe keep it for fun, or reset to fists.
            // Let's reset to fists for balance
            this.inventory = ['Fists', null, null];
            this.activeSlot = 0;
        }
    }

    respawn() {
        this.isDead = false;
        this.hp = CONFIG.PLAYER_HP;
        // Random spawn position away from edges
        this.x = 100 + Math.random() * (CONFIG.MAP_WIDTH - 200);
        this.y = 100 + Math.random() * (CONFIG.MAP_HEIGHT - 200);
        this.history = []; // Clear history on respawn to avoid ghost teleporting weirdly
    }
}
