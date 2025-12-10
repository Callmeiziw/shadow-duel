// server/index.js
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { MatchManager } from './matchManager.js';
import { CONFIG } from './config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const server = createServer((req, res) => {
    // Basic static file serving
    let filePath = path.join(__dirname, '../client', req.url === '/' ? 'index.html' : req.url);
    const extname = path.extname(filePath);
    let contentType = 'text/html';

    switch (extname) {
        case '.js':
            contentType = 'text/javascript';
            break;
        case '.css':
            contentType = 'text/css';
            break;
        case '.json':
            contentType = 'application/json';
            break;
        case '.png':
            contentType = 'image/png';
            break;
        case '.jpg':
            contentType = 'image/jpg';
            break;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code == 'ENOENT') {
                res.writeHead(404);
                res.end('404 Not Found');
            } else {
                res.writeHead(500);
                res.end('Sorry, check with the site admin for error: ' + error.code + ' ..\n');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});
const wss = new WebSocketServer({ server });
const matchManager = new MatchManager();

let playerIdCounter = 1;

wss.on('connection', (ws) => {
    const playerId = `player_${playerIdCounter++}`;
    console.log(`Player connected: ${playerId}`);

    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);

            switch (data.type) {
                case 'join_queue':
                    matchManager.addPlayer(playerId, (msg) => {
                        if (ws.readyState === ws.OPEN) {
                            ws.send(JSON.stringify(msg));
                        }
                    }, data.payload);
                    break;

                case 'input':
                    matchManager.handleInput(playerId, data.payload);
                    break;
            }
        } catch (e) {
            console.error('Error parsing message:', e);
        }
    });

    ws.on('close', () => {
        console.log(`Player disconnected: ${playerId}`);
        matchManager.removePlayer(playerId);
    });
});

server.listen(CONFIG.PORT, () => {
    console.log(`Shadow Duel Server running on port ${CONFIG.PORT}`);
});
