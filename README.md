# Shadow Duel

A 1v1 multiplayer web game where you fight the "ghost" of your opponent from 3 seconds ago, but hits register in real-time.

## Features
- **Ghost Mechanic**: You see your opponent's position delayed by 3 seconds.
- **Real-time Combat**: Projectiles hit the *real* position of the opponent.
- **WebSocket Server**: Node.js based game server.
- **Canvas Client**: Lightweight HTML5 frontend.

## Installation

1.  Install dependencies:
    ```bash
    npm install
    ```

## Running the Game

1.  Start the server:
    ```bash
    npm start
    ```
    The server will start on port 3000.

2.  Open the game in your browser:
    - Go to `http://localhost:3000` (You need to serve the `client/` folder or open `client/index.html` directly if CORS allows, but better to serve it).
    
    *Note: Since this is a raw WebSocket implementation, you can just open `client/index.html` in your browser directly if you don't have a static file server, BUT modern browsers might block modules or CORS. It is recommended to use a simple static server.*

    **Easy way to serve client:**
    If you have python installed:
    ```bash
    cd client
    python3 -m http.server 8080
    ```
    Then go to `http://localhost:8080`.

## Configuration

You can adjust game settings in `server/config.js`:
- `GHOST_DELAY`: The delay in milliseconds (default: 3000).
- `PLAYER_SPEED`: Movement speed.
- `PROJECTILE_SPEED`: Bullet speed.
- `MATCH_DURATION`: Time in seconds.

## How to Play
- **Movement**: WASD or Arrow Keys.
- **Dash**: Spacebar.
- **Shoot**: Mouse Click.
- **Goal**: Hit the opponent where they *are*, not where they *were*. Predict their movement!
