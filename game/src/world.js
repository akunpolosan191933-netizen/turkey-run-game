import { CONFIG } from './config.js';

export function createWorld() {
    return {
        obstacles: [],
        pickups: [],
        distance: 0,
        speed: CONFIG.baseSpeed,
        stageName: "Farmyard",
        spawnTimerObstacle: 0,
        spawnTimerCollectible: 0
    };
}

export function spawnStep(world, dt) {
    const dist = world.distance;
    if (dist < 500) {
        world.stageName = "Farmyard";
    } else if (dist < 1000) {
        world.stageName = "Barn";
    } else {
        world.stageName = "Kitchen";
    }

    let targetSpeed = CONFIG.baseSpeed + dist * CONFIG.speedRampRate;
    if (targetSpeed > CONFIG.maxSpeed) targetSpeed = CONFIG.maxSpeed;
    world.speed = targetSpeed;

    world.spawnTimerObstacle += dt * 60;
    world.spawnTimerCollectible += dt * 60;

    let obsInterval = CONFIG.spawnRates.obstacle;
    let colInterval = CONFIG.spawnRates.collectible;

    if (world.stageName === "Barn") {
        obsInterval = 100;
        colInterval = 80;
    } else if (world.stageName === "Kitchen") {
        obsInterval = 80;
        colInterval = 70;
    }

    const lastObstacle = world.obstacles[world.obstacles.length - 1];
    const canSpawnObstacle = !lastObstacle || (CONFIG.canvasWidth - lastObstacle.x > 350);

    if (world.spawnTimerObstacle >= obsInterval && canSpawnObstacle) {
        world.spawnTimerObstacle = 0;
        
        let possibleTypes = ["hayBale", "fence", "mudPuddle"];
        if (world.stageName === "Barn") {
            possibleTypes = ["fence", "mudPuddle", "oven", "knife"];
        } else if (world.stageName === "Kitchen") {
            possibleTypes = ["oven", "knife", "mudPuddle"];
        }

        const type = possibleTypes[Math.floor(Math.random() * possibleTypes.length)];
        
        let obstacle = {
            type: type,
            x: CONFIG.canvasWidth + 50,
            y: CONFIG.groundY - 60,
            width: 60,
            height: 60,
            passed: false
        };

        if (type === "hayBale") {
            obstacle.width = 60;
            obstacle.height = 60;
            obstacle.y = CONFIG.groundY - 60;
        } else if (type === "fence") {
            obstacle.width = 50;
            obstacle.height = 80;
            obstacle.y = CONFIG.groundY - 80;
        } else if (type === "mudPuddle") {
            obstacle.width = 80;
            obstacle.height = 30;
            obstacle.y = CONFIG.groundY - 20;
        } else if (type === "oven") {
            obstacle.width = 70;
            obstacle.height = 90;
            obstacle.y = CONFIG.groundY - 90;
        } else if (type === "knife") {
            obstacle.width = 50;
            obstacle.height = 20;
            obstacle.y = CONFIG.groundY - 140;
            obstacle.vx = -world.speed * 1.5;
            obstacle.vy = -3;
            obstacle.rotation = 0;
        }

        world.obstacles.push(obstacle);
    }

    const lastCollectible = world.pickups[world.pickups.length - 1];
    const canSpawnCollectible = !lastCollectible || (CONFIG.canvasWidth - lastCollectible.x > 200);

    if (world.spawnTimerCollectible >= colInterval && canSpawnCollectible) {
        world.spawnTimerCollectible = 0;

        let colTypes = ["corn", "pie"];
        if (world.stageName === "Barn") {
            colTypes = ["corn", "pie", "feather"];
        } else if (world.stageName === "Kitchen") {
            colTypes = ["pie", "feather"];
        }

        const cType = colTypes[Math.floor(Math.random() * colTypes.length)];
        let pickup = {
            type: cType,
            x: CONFIG.canvasWidth + 50,
            y: CONFIG.groundY - 120 - Math.random() * 80,
            width: 40,
            height: 40,
            collected: false
        };

        world.pickups.push(pickup);
    }
}

export function updateWorld(world, dt) {
    const moveAmount = world.speed * dt * 60;
    world.distance += world.speed * dt * 10;

    for (let i = world.obstacles.length - 1; i >= 0; i--) {
        const obs = world.obstacles[i];
        obs.x -= moveAmount;

        if (obs.type === "knife") {
            obs.x += (obs.vx || -2) * dt * 60;
            obs.y += (obs.vy || 0) * dt * 60;
            obs.vy += 0.15 * dt * 60;
            obs.rotation += 0.1 * dt * 60;
        }

        if (obs.x < -150) {
            world.obstacles.splice(i, 1);
        }
    }

    for (let i = world.pickups.length - 1; i >= 0; i--) {
        const p = world.pickups[i];
        p.x -= moveAmount;

        if (p.x < -100 || p.collected) {
            world.pickups.splice(i, 1);
        }
    }
}
