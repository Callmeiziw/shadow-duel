// client/input.js

export class InputHandler {
    constructor() {
        this.state = {
            up: false,
            down: false,
            left: false,
            right: false,
            dash: false,
            shoot: false,
            mouseX: 0,
            mouseY: 0,
            slot1: false,
            slot2: false,
            slot3: false
        };

        this.initListeners();
    }

    initListeners() {
        window.addEventListener('keydown', (e) => this.handleKey(e, true));
        window.addEventListener('keyup', (e) => this.handleKey(e, false));
        window.addEventListener('mousemove', (e) => this.handleMouse(e));
        window.addEventListener('mousedown', () => { this.state.shoot = true; });
        window.addEventListener('mouseup', () => { this.state.shoot = false; });
    }

    handleKey(e, isPressed) {
        switch (e.code) {
            case 'KeyW': case 'ArrowUp': this.state.up = isPressed; break;
            case 'KeyS': case 'ArrowDown': this.state.down = isPressed; break;
            case 'KeyA': case 'ArrowLeft': this.state.left = isPressed; break;
            case 'KeyD': case 'ArrowRight': this.state.right = isPressed; break;
            case 'Space': this.state.dash = isPressed; break;
            case 'Digit1': this.state.slot1 = isPressed; break;
            case 'Digit2': this.state.slot2 = isPressed; break;
            case 'Digit3': this.state.slot3 = isPressed; break;
        }
    }

    handleMouse(e) {
        // We need mouse position relative to canvas, but for now assuming full screen or handling in main
        // Let's store raw client coordinates and let main/renderer adjust if needed, 
        // or better, pass the canvas element to constructor.
        // For simplicity, we'll assume the canvas is full screen or we just use clientX/Y and adjust later.
        // Actually, let's just use clientX/Y and assume the canvas matches window or close to it.
        this.state.mouseX = e.clientX;
        this.state.mouseY = e.clientY;
    }

    getState() {
        return { ...this.state };
    }
}
