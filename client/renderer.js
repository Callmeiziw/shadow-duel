// client/renderer.js

export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Hardcoded map size from config (should ideally be passed from server)
        this.mapWidth = 1200;
        this.mapHeight = 800;

        this.obstacles = [
            { x: 580, y: 300, w: 40, h: 200 },
            { x: 200, y: 200, w: 100, h: 100 },
            { x: 900, y: 500, w: 100, h: 100 },
        ];
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    draw(state) {
        if (!state) return;

        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Camera transform (center on player or just fit map?)
        // Let's center the map on screen for now
        ctx.save();
        const offsetX = (this.canvas.width - this.mapWidth) / 2;
        const offsetY = (this.canvas.height - this.mapHeight) / 2;
        ctx.translate(offsetX, offsetY);

        // Draw Map Background
        ctx.fillStyle = '#222';
        ctx.fillRect(0, 0, this.mapWidth, this.mapHeight);

        // Draw Grid
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        const gridSize = 50;
        for (let x = 0; x <= this.mapWidth; x += gridSize) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.mapHeight); ctx.stroke();
        }
        for (let y = 0; y <= this.mapHeight; y += gridSize) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.mapWidth, y); ctx.stroke();
        }

        // Draw Obstacles
        ctx.fillStyle = '#444';
        for (const obs of this.obstacles) {
            ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
            ctx.strokeStyle = '#666';
            ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
        }

        // Draw Pickups
        for (const p of state.pickups || []) {
            ctx.save();
            if (p.type === 'shield') {
                ctx.fillStyle = '#00bfff';
                ctx.beginPath();
                ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#fff';
                ctx.stroke();
            } else {
                ctx.fillStyle = '#ffcc00';
                ctx.fillRect(p.x - 10, p.y - 10, 20, 20);
                ctx.fillStyle = '#000';
                ctx.font = '10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name[0], p.x, p.y + 4);
            }
            ctx.restore();
        }

        // Draw Projectiles
        ctx.fillStyle = '#fff';
        for (const p of state.projectiles) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw Opponent
        if (state.opponent && !state.opponent.isDead) {
            ctx.save();
            ctx.fillStyle = state.opponent.color || '#e94560'; // Use player color
            ctx.beginPath();
            ctx.arc(state.opponent.x, state.opponent.y, 20, 0, Math.PI * 2);
            ctx.fill();

            // Label
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(state.opponent.nickname || "ENEMY", state.opponent.x, state.opponent.y - 30);
            ctx.restore();
        }

        // Draw Me
        if (state.me && !state.me.isDead) {
            ctx.fillStyle = state.me.color || '#0f3460'; // Use player color
            ctx.beginPath();
            ctx.arc(state.me.x, state.me.y, 20, 0, Math.PI * 2);
            ctx.fill();

            // Indicator
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Label
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(state.me.nickname || "YOU", state.me.x, state.me.y - 30);
        }

        ctx.restore();
    }
}
