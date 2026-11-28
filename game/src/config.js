export const CONFIG = {
    canvasWidth: 1280,
    canvasHeight: 720,
    groundY: 580,
    gravity: 0.8,
    jumpVelocity: -15.5,
    duckJumpVelocity: -12.0,
    baseSpeed: 6.0,
    maxSpeed: 14.0,
    speedRampRate: 0.0005, // speed increase per meter
    maxLives: 3,
    winDistance: 1500, // meters
    stages: [
        { name: "Farmyard", minDistance: 0, maxDistance: 500, bgColor: "#d48343", groundColor: "#8b5a2b" },
        { name: "Barn", minDistance: 500, maxDistance: 1000, bgColor: "#964514", groundColor: "#733d1a" },
        { name: "Kitchen", minDistance: 1000, maxDistance: 1500, bgColor: "#a0522d", groundColor: "#5c4033" }
    ],
    points: {
        corn: 50,
        pie: 100,
        feather: 250
    },
    spawnRates: {
        obstacle: 120, // frames interval base
        collectible: 90
    }
};
