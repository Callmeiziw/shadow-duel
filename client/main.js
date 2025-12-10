// client/main.js
import { Renderer } from './renderer.js';
import { InputHandler } from './input.js';
import { ParticleSystem } from './particles.js';

const screens = {
    login: document.getElementById('login-screen'),
    waiting: document.getElementById('waiting-screen'),
    game: document.getElementById('game-screen'),
    end: document.getElementById('end-screen')
};

const ui = {
    p1Hp: document.getElementById('p1-hp'),
    p1Score: document.getElementById('p1-score'),
    p2Hp: document.getElementById('p2-hp'),
    p2Score: document.getElementById('p2-score'),
    timer: document.getElementById('timer'),
    endTitle: document.getElementById('end-title'),
    endScores: document.getElementById('end-scores'),
    message: document.getElementById('game-message')
};

let ws;
let renderer;
let inputHandler;
let particleSystem;
let gameActive = false;
let myId = null; // We don't strictly need this if server sends "me" object

function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    screens[name].classList.remove('hidden');
}

function connect() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    let wsUrl = window.location.host ? `${protocol}//${window.location.host}` : 'ws://localhost:3000';

    // If hosted on Netlify (or other static host), we need to point to the Render backend
    if (window.location.hostname.includes('netlify.app')) {
        // REPLACE THIS WITH YOUR RENDER URL AFTER DEPLOYING SERVER
        wsUrl = 'wss://shadow-duel.onrender.com';
        console.log('Connecting to production server:', wsUrl);
    }

    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
        console.log('Connected to server');
        const nickname = document.getElementById('nickname').value || 'Player';
        const color = document.getElementById('color').value || '#0f3460';
        ws.send(JSON.stringify({
            type: 'join_queue',
            payload: { nickname, color }
        }));
        showScreen('waiting');
    };

    ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        handleMessage(msg);
    };

    ws.onclose = () => {
        console.log('Disconnected');
        alert('Disconnected from server');
        showScreen('login');
        gameActive = false;
    };
}

function handleMessage(msg) {
    switch (msg.type) {
        case 'match_found':
            console.log('Match found!');
            startGame();
            break;
        case 'state_update':
            if (gameActive) {
                updateGame(msg.payload);
            }
            break;
        case 'hit':
            if (particleSystem) {
                particleSystem.createExplosion(msg.payload.x, msg.payload.y);
            }
            break;
        case 'game_over':
            endGame(msg.payload);
            break;
    }
}

function startGame() {
    gameActive = true;
    showScreen('game');

    if (!renderer) {
        const canvas = document.getElementById('game-canvas');
        renderer = new Renderer(canvas);
        inputHandler = new InputHandler();
        particleSystem = new ParticleSystem();
    }

    // Start input loop
    requestAnimationFrame(gameLoop);
}

function updateGame(state) {
    // Update UI
    if (state.me) {
        ui.p1Hp.style.width = `${state.me.hp}%`;
        ui.p1Score.textContent = state.me.score;
        // Shield
        const p1Shield = document.getElementById('p1-shield');
        if (p1Shield) p1Shield.style.width = `${state.me.shield || 0}%`;

        // Inventory
        updateInventory(state.me.inventory, state.me.activeSlot);
    }
    if (state.opponent) {
        ui.p2Hp.style.width = `${state.opponent.hp}%`;
        ui.p2Score.textContent = state.opponent.score;
        // Shield
        const p2Shield = document.getElementById('p2-shield');
        if (p2Shield) p2Shield.style.width = `${state.opponent.shield || 0}%`;
    }
    ui.timer.textContent = formatTime(state.timeLeft);

    // Render
    renderer.draw(state);

    // Draw particles on top
    if (particleSystem) {
        const ctx = renderer.ctx;
        if (ctx) {
            const offsetX = (renderer.canvas.width - renderer.mapWidth) / 2;
            const offsetY = (renderer.canvas.height - renderer.mapHeight) / 2;

            ctx.save();
            ctx.translate(offsetX, offsetY);
            particleSystem.update(1 / 30); // Approximate dt
            particleSystem.draw(ctx);
            ctx.restore();
        }
    }

    // Send Input
    if (ws && ws.readyState === WebSocket.OPEN) {
        const offsetX = (renderer.canvas.width - renderer.mapWidth) / 2;
        const offsetY = (renderer.canvas.height - renderer.mapHeight) / 2;

        const rawInput = inputHandler.getState();
        const inputPayload = {
            ...rawInput,
            mouseX: rawInput.mouseX - offsetX,
            mouseY: rawInput.mouseY - offsetY
        };

        ws.send(JSON.stringify({
            type: 'input',
            payload: inputPayload
        }));
    }
}

function updateInventory(inventory, activeSlot) {
    // inventory is array of strings/objects? Let's assume strings for now: ['Fists', 'Pistol', null]
    // activeSlot is index 0-2
    if (!inventory) return;

    for (let i = 0; i < 3; i++) {
        const slotEl = document.getElementById(`slot-${i + 1}`);
        const item = inventory[i];

        slotEl.textContent = item ? item.substring(0, 2) : (i + 1); // Show first 2 chars or number
        // Better: use icons later. For now text.

        if (i === activeSlot) {
            slotEl.classList.add('active');
        } else {
            slotEl.classList.remove('active');
        }
    }
}

function gameLoop() {
    if (!gameActive) return;
    requestAnimationFrame(gameLoop);
}

function endGame(payload) {
    gameActive = false;
    showScreen('end');

    if (payload.isDraw) {
        ui.endTitle.textContent = "DRAW";
    } else {
        ui.endTitle.textContent = "GAME OVER";
    }

    const scores = payload.scores.map(s => `${s.nickname || 'Player ' + s.id}: ${s.score}`).join('\n');
    ui.endScores.innerText = scores;
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

// Event Listeners
document.getElementById('play-btn').addEventListener('click', connect);
document.getElementById('replay-btn').addEventListener('click', () => {
    // Reconnect or just rejoin queue
    if (ws && ws.readyState === WebSocket.OPEN) {
        const nickname = document.getElementById('nickname').value || 'Player';
        const color = document.getElementById('color').value || '#0f3460';
        ws.send(JSON.stringify({
            type: 'join_queue',
            payload: { nickname, color }
        }));
        showScreen('waiting');
    } else {
        connect();
    }
});
