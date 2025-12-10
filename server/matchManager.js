// server/matchManager.js
import { Player } from './player.js';
import { Projectile } from './projectile.js';
import { Pickup } from './pickup.js';
import { CONFIG } from './config.js';

class Match {
    constructor(p1, p2, onEnd) {
        this.players = [
            new Player(p1.id, 100, CONFIG.MAP_HEIGHT / 2, p1.nickname, p1.color),
            new Player(p2.id, CONFIG.MAP_WIDTH - 100, CONFIG.MAP_HEIGHT / 2, p2.nickname, p2.color)
        ];
        this.projectiles = [];
        this.pickups = [];
        this.pickupIdCounter = 0;
        this.lastPickupSpawn = Date.now();
        this.onEnd = onEnd;
        this.timeLeft = CONFIG.MATCH_DURATION;
        this.active = true;
        this.lastTick = Date.now();

        // Start loop
        this.interval = setInterval(() => this.tick(), 1000 / CONFIG.TICK_RATE);
    }

    handleInput(playerId, input) {
        const player = this.players.find(p => p.id === playerId);
        if (player) {
            player.input = input;

            // Weapon Switching handled in player.update() or here? 
            // Player.update is called every tick. Input is updated here.
            // Let's let Player.update handle state changes based on input.
            // But shooting creates projectiles which are in Match.

            if (input.shoot && !player.isDead) {
                const weapon = player.getActiveWeapon();

                if (Date.now() > player.shootCooldown) {
                    if (weapon.type === 'melee') {
                        // Melee logic (short range instant hit?)
                        // For simplicity, melee can be a short range invisible projectile or just distance check
                        // Let's make it a short lived projectile for consistency or just a direct check
                        // Direct check is better for melee
                        this.handleMeleeAttack(player, weapon);
                    } else {
                        // Ranged
                        const dx = input.mouseX - player.x;
                        const dy = input.mouseY - player.y;
                        const angle = Math.atan2(dy, dx);

                        const proj = new Projectile(player.id, player.x, player.y, angle);
                        proj.speed = weapon.speed;
                        proj.damage = weapon.damage;
                        // Range? Projectile needs max distance or lifetime.
                        // Let's add range to projectile
                        proj.range = weapon.range;
                        proj.startX = player.x;
                        proj.startY = player.y;

                        this.projectiles.push(proj);
                    }
                    player.shootCooldown = Date.now() + weapon.cooldown;
                }
            }
        }
    }

    handleMeleeAttack(player, weapon) {
        // Simple circle check in front of player?
        // Or just check distance to opponent
        const opponent = this.players.find(p => p.id !== player.id);
        if (!opponent || opponent.isDead) return;

        const dx = opponent.x - player.x;
        const dy = opponent.y - player.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= weapon.range + CONFIG.PLAYER_RADIUS * 2) {
            // Check angle? For now 360 hit for melee is fine or dot product
            opponent.takeDamage(weapon.damage);
            // Send hit effect
            if (player.send) player.send({ type: 'hit', payload: { x: opponent.x, y: opponent.y } });
            if (opponent.send) opponent.send({ type: 'hit', payload: { x: opponent.x, y: opponent.y } });
        }
    }

    tick() {
        if (!this.active) return;

        const now = Date.now();
        const dt = (now - this.lastTick) / 1000;
        this.lastTick = now;

        this.timeLeft -= dt;
        if (this.timeLeft <= 0) {
            this.endMatch('draw'); // Or time limit reached
            return;
        }

        // Spawn Pickups
        if (now - this.lastPickupSpawn > CONFIG.PICKUP_SPAWN_RATE && this.pickups.length < CONFIG.MAX_PICKUPS) {
            this.spawnPickup();
            this.lastPickupSpawn = now;
        }

        // Update entities
        this.players.forEach(p => p.update(dt));
        this.projectiles.forEach(p => p.update(dt));

        // Remove inactive projectiles
        this.projectiles = this.projectiles.filter(p => p.active);
        this.pickups = this.pickups.filter(p => p.active);

        // Collisions
        this.checkCollisions();

        // Check win condition
        const winner = this.players.find(p => p.score >= CONFIG.SCORE_TO_WIN);
        if (winner) {
            this.endMatch(winner.id);
            return;
        }

        // Send updates
        this.broadcastState();
    }

    spawnPickup() {
        const x = 50 + Math.random() * (CONFIG.MAP_WIDTH - 100);
        const y = 50 + Math.random() * (CONFIG.MAP_HEIGHT - 100);

        // Random type
        const rand = Math.random();
        let type, name;

        if (rand < 0.3) {
            type = 'shield';
            name = 'Shield';
        } else {
            type = 'weapon';
            const weapons = Object.keys(CONFIG.WEAPONS).filter(w => w !== 'Fists');
            name = weapons[Math.floor(Math.random() * weapons.length)];
        }

        this.pickups.push(new Pickup(this.pickupIdCounter++, x, y, type, name));
    }

    checkCollisions() {
        // Projectiles
        for (const p of this.projectiles) {
            for (const player of this.players) {
                if (p.checkCollision(player)) {
                    p.active = false;
                    player.takeDamage(p.damage);

                    // Send hit event
                    const shooter = this.players.find(pl => pl.id === p.ownerId);
                    if (shooter && shooter.send) {
                        shooter.send({ type: 'hit', payload: { x: p.x, y: p.y, damage: p.damage } });
                    }
                    if (player.send) {
                        player.send({ type: 'hit', payload: { x: p.x, y: p.y, damage: p.damage } });
                    }

                    if (player.isDead && player.respawnTimer === CONFIG.RESPAWN_TIME) {
                        // Just died
                        const killer = this.players.find(pl => pl.id === p.ownerId);
                        if (killer) killer.score++;
                    }
                }
            }
        }

        // Pickups
        for (const pickup of this.pickups) {
            for (const player of this.players) {
                if (pickup.checkCollision(player)) {
                    pickup.active = false;
                    player.pickupItem(pickup.type, pickup.name);
                }
            }
        }
    }

    broadcastState() {
        // We need to send a specific state to each player
        // Player A sees: Self (Real), Opponent (Ghost)

        this.players.forEach(player => {
            const opponent = this.players.find(p => p.id !== player.id);

            const state = {
                type: 'state_update',
                payload: {
                    me: {
                        x: player.x, y: player.y, hp: player.hp, score: player.score, isDead: player.isDead,
                        dashCooldown: player.dashCooldown,
                        nickname: player.nickname, color: player.color,
                        shield: player.shield, inventory: player.inventory, activeSlot: player.activeSlot
                    },
                    opponent: {
                        x: opponent.x, y: opponent.y,
                        hp: opponent.hp,
                        score: opponent.score,
                        isDead: opponent.isDead,
                        nickname: opponent.nickname, color: opponent.color,
                        shield: opponent.shield
                    },
                    projectiles: this.projectiles.map(p => ({ x: p.x, y: p.y, active: p.active })),
                    pickups: this.pickups.map(p => ({ x: p.x, y: p.y, type: p.type, name: p.name })),
                    timeLeft: Math.ceil(this.timeLeft)
                }
            };

            // We need a way to send this. 
            // We'll pass a 'send' callback or attach socket to player.
            // Let's assume player object has a 'send' method attached by MatchManager.
            if (player.send) player.send(state);
        });
    }

    endMatch(winnerId) {
        this.active = false;
        clearInterval(this.interval);
        this.players.forEach(p => {
            if (p.send) {
                p.send({
                    type: 'game_over',
                    payload: {
                        winnerId: winnerId === 'draw' ? null : winnerId,
                        isDraw: winnerId === 'draw',
                        scores: this.players.map(pl => ({ id: pl.id, score: pl.score, nickname: pl.nickname }))
                    }
                });
            }
        });
        this.onEnd(this);
    }
}

export class MatchManager {
    constructor() {
        this.queue = []; // Array of { id, send }
        this.matches = [];
    }

    addPlayer(id, sendFunction, details = {}) {
        // Add to queue
        this.queue.push({
            id,
            send: sendFunction,
            nickname: details.nickname || `Player ${id}`,
            color: details.color || '#0f3460'
        });

        // Check if we can make a match
        if (this.queue.length >= 2) {
            const p1 = this.queue.shift();
            const p2 = this.queue.shift();
            this.createMatch(p1, p2);
        } else {
            sendFunction({ type: 'queue_joined', payload: { message: 'Waiting for opponent...' } });
        }
    }

    removePlayer(id) {
        // Remove from queue
        this.queue = this.queue.filter(p => p.id !== id);

        // If in match, end match?
        const match = this.matches.find(m => m.players.some(p => p.id === id));
        if (match) {
            // End match due to disconnect
            match.endMatch(match.players.find(p => p.id !== id).id); // Other player wins
        }
    }

    handleInput(id, input) {
        const match = this.matches.find(m => m.players.some(p => p.id === id));
        if (match) {
            match.handleInput(id, input);
        }
    }

    createMatch(p1, p2) {
        console.log(`Creating match between ${p1.nickname} and ${p2.nickname}`);
        const match = new Match(p1, p2, (m) => {
            this.matches = this.matches.filter(match => match !== m);
        });

        // Attach send functions to players in the match
        const mp1 = match.players.find(p => p.id === p1.id);
        const mp2 = match.players.find(p => p.id === p2.id);
        mp1.send = p1.send;
        mp2.send = p2.send;

        this.matches.push(match);

        // Notify players
        p1.send({ type: 'match_found', payload: { opponentId: p2.id } });
        p2.send({ type: 'match_found', payload: { opponentId: p1.id } });
    }
}
