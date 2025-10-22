# 🌊 Liquid Ball Real-Time Simulation

A beautiful, interactive web project where multiple browser tabs share a real-time simulation of liquid-like balls. Each ball responds to physics, merges with nearby balls, and synchronizes seamlessly across all open tabs using WebSocket technology.

## ✨ Features

- **Real-time Multi-Tab Sync**: Open multiple tabs and watch balls interact across all instances
- **Liquid Physics**: Smooth, wobbling animations that mimic liquid behavior
- **Interactive Dragging**: Grab and move your ball with mouse or touch
- **Visual Effects**: Beautiful gradients, glows, and connection lines when balls are nearby
- **Merge Animations**: Balls create visual connections when close to each other
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation

1. **Create project directory**
```bash
mkdir liquid-ball-simulation
cd liquid-ball-simulation
```

2. **Create the following files**:

**File structure:**
```
liquid-ball-simulation/
├── server.js           (WebSocket server)
├── package.json        (Dependencies)
├── public/
│   └── index.html      (Frontend)
└── README.md          (This file)
```

3. **Copy the code**:
   - Copy the `server.js` code into `server.js`
   - Copy the `package.json` code into `package.json`
   - Create a `public` folder and copy `index.html` into it

4. **Install dependencies**
```bash
npm install
```

5. **Start the server**
```bash
npm start
```

6. **Open your browser**
   - Navigate to `http://localhost:3000`
   - Open multiple tabs with the same URL
   - Watch the magic happen! ✨

## 🎮 How to Use

1. **Move Your Ball**: Click and drag your ball around the canvas
2. **Open Multiple Tabs**: Open the same URL in multiple browser tabs to see synchronization
3. **Watch Interactions**: When balls get close, they'll create visual connections
4. **See Real-Time Updates**: All ball movements sync instantly across all tabs

## 🛠️ Technical Details

### Technologies Used

- **Frontend**: 
  - HTML5 Canvas for rendering
  - Vanilla JavaScript for physics and interactions
  - CSS3 for UI styling

- **Backend**:
  - Node.js + Express for server
  - Socket.io for WebSocket real-time communication

### Physics Implementation

- **Spring Physics**: Balls use spring-based movement for smooth transitions
- **Particle System**: Each ball has 12 particles creating the liquid wobble effect
- **Velocity Damping**: Realistic deceleration using friction
- **Metaball Rendering**: Quadratic curves create organic, blob-like shapes

### WebSocket Events

- `connect`: Client establishes connection
- `init`: Server sends initial ball data
- `allBalls`: Server sends all existing balls
- `ballUpdate`: Broadcasts ball position changes
- `ballRemoved`: Notifies when a ball disconnects
- `move`: Client sends position updates

## 🎨 Customization

### Change Ball Colors

Edit the `getRandomColor()` function in `server.js`:

```javascript
const colors = [
    '#YOUR_COLOR_1', 
    '#YOUR_COLOR_2',
    // Add more colors...
];
```

### Adjust Physics

In `index.html`, modify the LiquidBall class:

```javascript
// Change spring strength (line ~145)
const force = dist * 0.1; // Increase for faster movement

// Change damping (line ~150)
this.vx *= 0.85; // Decrease for more momentum

// Change ball size (line ~120)
this.radius = 40; // Adjust radius
```

### Modify Connection Distance

```javascript
// Change merge detection distance (line ~233)
if (dist < 100) // Increase for longer-range connections
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in server.js
const PORT = process.env.PORT || 3001; // Use 3001 instead
```

### Connection Issues
- Ensure the WebSocket URL in `index.html` matches your server:
```javascript
const socket = io('http://localhost:3000');
```

### Balls Not Syncing
- Check browser console for errors
- Verify server is running
- Make sure Socket.io is properly loaded

## 📝 Development

For development with auto-restart:

```bash
npm run dev
```

This uses nodemon to automatically restart the server when files change.

## 🔧 Advanced Features to Add

- **Physics Library Integration**: Add matter.js for more complex physics
- **Collision Sounds**: Play sounds when balls interact
- **Particle Effects**: Add sparkles or splashes on collision
- **Ball Splitting**: Allow balls to split into smaller ones
- **Gravity**: Add gravitational attraction between balls
- **Custom Shapes**: Allow users to choose different shapes
- **Persistent State**: Save ball positions to a database

## 📄 License

MIT License - Feel free to use and modify!

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Add new features
- Improve physics
- Enhance visual effects
- Fix bugs

---

**Enjoy your liquid ball simulation!** 🌊✨

For questions or issues, check the browser console and server logs for debugging information.