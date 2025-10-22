// public/client.js

// Client-side JavaScript for rendering the simulation and handling user input.

// Connect to the WebSocket server using socket.io.
const socket = io();

// Get the canvas element and its 2D context.
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Define the fixed world dimensions (shared simulation space).
const worldWidth = 800;
const worldHeight = 600;

// Variables to store the client's ball ID, the current state of all balls, and drag status.
let yourId = null;
let state = {};
let isDragging = false;
let dragStartTime = Date.now();
let lastPos = { x: 0, y: 0 };
let velocitySamples = [];

// Receive the client's unique ID from the server.
socket.on('yourId', (id) => {
    yourId = id;
});

// Receive the updated state of all balls from the server.
socket.on('state', (s) => {
    state = s;
});

// Resize the canvas to fit the window.
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// Calculate the scale factor for rendering the world in the canvas.
function getScale() {
    return Math.min(canvas.width / worldWidth, canvas.height / worldHeight);
}

// Convert screen coordinates (mouse/touch) to world coordinates.
function screenToWorld(screenX, screenY) {
    const scale = getScale();
    const offsetX = (canvas.width - worldWidth * scale) / 2;
    const offsetY = (canvas.height - worldHeight * scale) / 2;
    return {
        x: (screenX - offsetX) / scale,
        y: (screenY - offsetY) / scale
    };
}

// Check if a point is inside a ball's radius.
function isPointInBall(point, ball) {
    const dx = point.x - ball.x;
    const dy = point.y - ball.y;
    return dx * dx + dy * dy < ball.radius * ball.radius;
}

// Get mouse position from event.
function getPosFromEvent(e) {
    return { x: e.clientX, y: e.clientY };
}

// Handle start of drag (mouse or touch).
function startDrag(e) {
    const screenPos = getPosFromEvent(e);
    const worldPos = screenToWorld(screenPos.x, screenPos.y);
    const ball = state[yourId];
    if (ball && isPointInBall(worldPos, ball)) {
        isDragging = true;
        socket.emit('startDrag');
        dragStartTime = Date.now();
        lastPos = worldPos;
        velocitySamples = [];
    }
}

// Handle drag movement (mouse or touch).
function moveDrag(e) {
    if (isDragging) {
        const screenPos = getPosFromEvent(e);
        const worldPos = screenToWorld(screenPos.x, screenPos.y);
        socket.emit('drag', worldPos);

        // Sample velocity for momentum on release.
        const now = Date.now();
        const dt = (now - dragStartTime) / 1000;
        if (dt > 0) {
            const vx = (worldPos.x - lastPos.x) / dt;
            const vy = (worldPos.y - lastPos.y) / dt;
            velocitySamples.push({ vx, vy });
            if (velocitySamples.length > 5) velocitySamples.shift();
        }
        lastPos = worldPos;
        dragStartTime = now;
    }
}

// Handle end of drag (mouse or touch).
function endDrag() {
    if (isDragging) {
        isDragging = false;
        // Calculate average velocity from samples for throw effect.
        let vx = 0, vy = 0;
        if (velocitySamples.length > 0) {
            velocitySamples.forEach((v) => {
                vx += v.vx;
                vy += v.vy;
            });
            vx /= velocitySamples.length;
            vy /= velocitySamples.length;
        }
        socket.emit('endDrag', { x: vx, y: vy });
    }
}

// Attach event listeners for mouse.
canvas.addEventListener('mousedown', (e) => startDrag(e));
canvas.addEventListener('mousemove', (e) => moveDrag(e));
canvas.addEventListener('mouseup', endDrag);
canvas.addEventListener('mouseout', endDrag);

// Attach event listeners for touch (prevent default to avoid scrolling).
canvas.addEventListener('touchstart', (e) => {
    startDrag(e.touches[0]);
    e.preventDefault();
});
canvas.addEventListener('touchmove', (e) => {
    moveDrag(e.touches[0]);
    e.preventDefault();
});
canvas.addEventListener('touchend', endDrag);

// Render loop using requestAnimationFrame for smooth animation.
function render() {
    requestAnimationFrame(render);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const scale = getScale();
    const offsetX = (canvas.width - worldWidth * scale) / 2;
    const offsetY = (canvas.height - worldHeight * scale) / 2;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Draw visual connections between close balls (for interaction).
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0, 255, 0, 0.5)';
    const ids = Object.keys(state);
    for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
            const b1 = state[ids[i]];
            const b2 = state[ids[j]];
            const dx = b1.x - b2.x;
            const dy = b1.y - b2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {  // Connect if within 150 units.
                ctx.beginPath();
                ctx.moveTo(b1.x, b1.y);
                ctx.lineTo(b2.x, b2.y);
                ctx.stroke();
            }
        }
    }

    // Draw all balls.
    for (let id in state) {
        const b = state[id];
        drawLiquidBall(ctx, b.x, b.y, b.radius, id === yourId);
    }

    ctx.restore();
}
render();

// Function to draw a single ball with a liquid-like wobble effect.
// The liquid effect is implemented by perturbing the circle's outline with sine waves for a jelly/liquid animation.
function drawLiquidBall(ctx, x, y, r, isOwn) {
    const points = 20;  // Number of points for the polygon approximation.
    const time = Date.now() / 1000;  // Time for animation.
    ctx.beginPath();
    for (let i = 0; i < points; i++) {
        const theta = (i / points) * Math.PI * 2;
        // Offset each point with a sine function for wobble (amplitude 5, frequency adjusted).
        const offset = Math.sin(time * 5 + theta * 5) * 5;
        const px = x + Math.cos(theta) * (r + offset);
        const py = y + Math.sin(theta) * (r + offset);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = isOwn ? 'rgba(0, 0, 255, 0.7)' : 'rgba(255, 0, 0, 0.7)';  // Blue for own, red for others.
    ctx.fill();
}