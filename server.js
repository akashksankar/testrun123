// server.js

// Node.js server using Express, socket.io for WebSocket, and Matter.js for physics simulation.

// Import required modules.
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const Matter = require('matter-js');
const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies;
const Body = Matter.Body;

// Serve static files from the 'public' directory.
app.use(express.static('public'));

// Create Matter.js engine and world (no gravity for floating balls).
const engine = Engine.create();
engine.gravity.y = 0;

// Add static walls to bound the world (800x600).
const wallOptions = { isStatic: true };
World.add(engine.world, [
    Bodies.rectangle(400, -50, 800, 100, wallOptions),  // Top
    Bodies.rectangle(400, 650, 800, 100, wallOptions),  // Bottom
    Bodies.rectangle(-50, 300, 100, 600, wallOptions),  // Left
    Bodies.rectangle(850, 300, 100, 600, wallOptions)   // Right
]);

// Map to store balls by socket ID.
const balls = {};

// Handle WebSocket connections.
io.on('connection', (socket) => {
    // Create a new ball for this client at a random position.
    const ball = Bodies.circle(Math.random() * 700 + 50, Math.random() * 500 + 50, 50, { restitution: 0.8 });  // Bouncy collisions.
    World.add(engine.world, ball);
    balls[socket.id] = ball;
    ball.id = socket.id;
    ball.isDragging = false;

    // Send the client its ID.
    socket.emit('yourId', socket.id);

    // Handle start of drag: Set ball to static to prevent physics updates during drag.
    socket.on('startDrag', () => {
        ball.isDragging = true;
        Body.setStatic(ball, true);
    });

    // Handle drag movement: Update position directly (WebSocket used to sync position changes).
    socket.on('drag', (pos) => {
        if (ball.isDragging) {
            Body.setPosition(ball, pos);
        }
    });

    // Handle end of drag: Restore physics and apply velocity for throw effect.
    socket.on('endDrag', (vel) => {
        ball.isDragging = false;
        Body.setStatic(ball, false);
        Body.setVelocity(ball, vel);
    });

    // Remove ball on disconnect.
    socket.on('disconnect', () => {
        World.remove(engine.world, ball);
        delete balls[socket.id];
    });
});

// Simulation loop: Update physics at 60 FPS and broadcast state to all clients.
// WebSocket is used here to sync the positions of all balls in real-time across tabs.
setInterval(() => {
    Engine.update(engine, 1000 / 60);

    // Prepare state object with positions and angles.
    const state = {};
    for (let id in balls) {
        const b = balls[id];
        state[id] = {
            x: b.position.x,
            y: b.position.y,
            angle: b.angle,
            radius: 50
        };
    }

    // Broadcast to all connected clients.
    io.emit('state', state);
}, 1000 / 60);

// Start the server on port 3000.
http.listen(3000, () => {
    console.log('Server listening on http://localhost:3000');
});