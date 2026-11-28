export function drawBackground(ctx, stageName, distance, width, height) {
    // Parallax background layers based on stage and distance
    const offset = distance * 0.5;
    
    // Sky gradient based on stage
    let topSky = "#2b1308";
    let bottomSky = "#d48343";
    if (stageName === "Barn") {
        topSky = "#3b1a0c";
        bottomSky = "#b55214";
    } else if (stageName === "Kitchen") {
        topSky = "#3d1c02";
        bottomSky = "#bc6c25";
    }

    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, topSky);
    skyGrad.addColorStop(1, bottomSky);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Sun / Dusk glow
    ctx.save();
    ctx.fillStyle = "rgba(255, 200, 100, 0.25)";
    ctx.beginPath();
    ctx.arc(width - 250, 180, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant Hills (Parallax factor 0.2)
    ctx.save();
    ctx.fillStyle = stageName === "Farmyard" ? "#59270b" : (stageName === "Barn" ? "#3b1604" : "#4a220c");
    ctx.beginPath();
    let hillOffset = (offset * 0.2) % width;
    ctx.moveTo(-hillOffset, 580);
    for (let x = -hillOffset; x < width + width; x += 300) {
        ctx.quadraticCurveTo(x + 150, 420, x + 300, 580);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Midground structures / Fence / Barn walls (Parallax factor 0.6)
    ctx.save();
    let midOffset = (offset * 0.6) % width;
    if (stageName === "Farmyard") {
        // Wooden fence posts in background
        ctx.strokeStyle = "#402209";
        ctx.lineWidth = 12;
        for (let x = -midOffset; x < width + width; x += 180) {
            ctx.beginPath();
            ctx.moveTo(x, 480);
            ctx.lineTo(x, 580);
            ctx.stroke();
            // Rails
            ctx.fillRect(x, 500, 180, 8);
            ctx.fillRect(x, 540, 180, 8);
        }
    } else if (stageName === "Barn") {
        // Wooden barn planks background (lighter warm brown)
        ctx.fillStyle = "#b0713a";
        for (let x = -midOffset; x < width + width; x += 100) {
            ctx.fillRect(x, 300, 80, 280);
            ctx.fillStyle = "#7c451d";
            ctx.fillRect(x + 75, 300, 5, 280);
            ctx.fillStyle = "#b0713a";
        }

        // Warm light patch from a window
        ctx.save();
        ctx.fillStyle = "rgba(255, 245, 200, 0.38)";
        ctx.beginPath();
        let winX = (width * 0.4 - offset * 0.6) % width;
        if (winX < -200) winX += width * 2;
        ctx.moveTo(winX, 300);
        ctx.lineTo(winX + 120, 300);
        ctx.lineTo(winX + 220, 580);
        ctx.lineTo(winX - 20, 580);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Hay piles on the floor
        ctx.fillStyle = "#e2bc84";
        for (let hx = -midOffset + 50; hx < width + width; hx += 350) {
            ctx.beginPath();
            ctx.ellipse(hx, 575, 45, 20, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#bc6c25";
            ctx.beginPath();
            ctx.ellipse(hx - 10, 578, 30, 12, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (stageName === "Kitchen") {
        // Kitchen tiled walls & copper pots background
        ctx.strokeStyle = "#52260e";
        ctx.lineWidth = 2;
        for (let x = -midOffset; x < width + width; x += 120) {
            ctx.strokeRect(x, 300, 120, 280);
            // hanging copper pot
            ctx.fillStyle = "#b87333";
            ctx.beginPath();
            ctx.arc(x + 60, 380, 25, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#7a481c";
            ctx.fillRect(x + 55, 340, 10, 15);
        }
    }
    ctx.restore();

    // Ground
    ctx.save();
    let groundColor = stageName === "Farmyard" ? "#6b3e11" : (stageName === "Barn" ? "#5c3317" : "#381c0a");
    ctx.fillStyle = groundColor;
    ctx.fillRect(0, 580, width, height - 580);

    // Ground details / texture lines
    ctx.strokeStyle = stageName === "Farmyard" ? "#4e2b0b" : "#2a1003";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 584);
    ctx.lineTo(width, 584);
    ctx.stroke();
    ctx.restore();
}

export function drawTurkey(ctx, x, y, frame, ducking) {
    ctx.save();
    ctx.translate(x, y);

    if (ducking) {
        // Ducker turkey (low profile)
        // Body (flattened ellipse)
        ctx.fillStyle = "#8b4513";
        ctx.beginPath();
        ctx.ellipse(30, 20, 35, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        // Feathery tail
        ctx.fillStyle = "#5c2c06";
        ctx.beginPath();
        ctx.moveTo(-5, 10);
        ctx.lineTo(-20, -5);
        ctx.lineTo(-5, 30);
        ctx.closePath();
        ctx.fill();

        // Head & Beak stretched forward
        ctx.fillStyle = "#a0522d";
        ctx.beginPath();
        ctx.arc(60, 12, 16, 0, Math.PI * 2);
        ctx.fill();

        // Wattle & Beak
        ctx.fillStyle = "#d90429";
        ctx.fillRect(70, 14, 12, 6);
        ctx.fillStyle = "#ffb703";
        ctx.beginPath();
        ctx.moveTo(76, 12);
        ctx.lineTo(92, 16);
        ctx.lineTo(76, 20);
        ctx.closePath();
        ctx.fill();

        // Eye
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.arc(64, 8, 3, 0, Math.PI * 2);
        ctx.fill();

    } else {
        // Normal / Running turkey
        const bounce = Math.sin(frame * 0.3) * 4;

        // Tail feathers (fan shape)
        ctx.fillStyle = "#5c2c06";
        ctx.beginPath();
        ctx.moveTo(10, 20 + bounce);
        ctx.lineTo(-15, -10 + bounce);
        ctx.lineTo(-25, 15 + bounce);
        ctx.lineTo(-15, 45 + bounce);
        ctx.closePath();
        ctx.fill();

        // Body
        ctx.fillStyle = "#8b4513";
        ctx.beginPath();
        ctx.ellipse(35, 30 + bounce, 30, 24, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Neck & Head
        ctx.strokeStyle = "#a0522d";
        ctx.lineWidth = 12;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(50, 25 + bounce);
        ctx.quadraticCurveTo(60, 5 + bounce, 55, -10 + bounce);
        ctx.stroke();

        // Head
        ctx.fillStyle = "#a0522d";
        ctx.beginPath();
        ctx.arc(55, -12 + bounce, 14, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = "#ffb703";
        ctx.beginPath();
        ctx.moveTo(65, -15 + bounce);
        ctx.lineTo(80, -12 + bounce);
        ctx.lineTo(65, -9 + bounce);
        ctx.closePath();
        ctx.fill();

        // Wattle
        ctx.fillStyle = "#d90429";
        ctx.beginPath();
        ctx.arc(62, -5 + bounce, 6, 0, Math.PI * 2);
        ctx.fill();

        // Eye
        ctx.fillStyle = "#000";
        ctx.beginPath();
        ctx.arc(58, -15 + bounce, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Legs (animated running)
        ctx.strokeStyle = "#ffb703";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        const legSwing = Math.sin(frame * 0.4) * 12;
        
        // Left leg
        ctx.beginPath();
        ctx.moveTo(25, 50 + bounce);
        ctx.lineTo(25 + legSwing, 75);
        ctx.stroke();

        // Right leg
        ctx.beginPath();
        ctx.moveTo(45, 50 + bounce);
        ctx.lineTo(45 - legSwing, 75);
        ctx.stroke();
    }

    ctx.restore();
}

export function drawFarmer(ctx, x, y, frame) {
    ctx.save();
    ctx.translate(x, y);

    const bob = Math.sin(frame * 0.25) * 3;

    // Body (Overalls / Plaid shirt)
    ctx.fillStyle = "#1d3557";
    ctx.fillRect(15, 25 + bob, 35, 45);

    // Shirt sleeves / arms holding pitchfork
    ctx.fillStyle = "#e63946";
    ctx.fillRect(35, 30 + bob, 30, 14);

    // Head
    ctx.fillStyle = "#f4a261";
    ctx.beginPath();
    ctx.arc(32, 10 + bob, 16, 0, Math.PI * 2);
    ctx.fill();

    // Straw hat
    ctx.fillStyle = "#e9c46a";
    ctx.fillRect(12, -4 + bob, 40, 8);
    ctx.beginPath();
    ctx.arc(32, -4 + bob, 18, Math.PI, 0, false);
    ctx.fill();

    // Pitchfork extending right
    ctx.strokeStyle = "#8b4513";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(50, 35 + bob);
    ctx.lineTo(130, 35 + bob);
    ctx.stroke();

    // Pitchfork tines
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(130, 20 + bob);
    ctx.lineTo(130, 50 + bob);
    ctx.moveTo(130, 25 + bob);
    ctx.lineTo(145, 20 + bob);
    ctx.moveTo(130, 35 + bob);
    ctx.lineTo(150, 35 + bob);
    ctx.moveTo(130, 45 + bob);
    ctx.lineTo(145, 50 + bob);
    ctx.stroke();

    // Legs
    ctx.strokeStyle = "#1d3557";
    ctx.lineWidth = 8;
    const legMove = Math.sin(frame * 0.25) * 10;
    ctx.beginPath();
    ctx.moveTo(25, 70 + bob);
    ctx.lineTo(20 + legMove, 105);
    ctx.moveTo(40, 70 + bob);
    ctx.lineTo(45 - legMove, 105);
    ctx.stroke();

    ctx.restore();
}

export function drawHayBale(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Main bale body
    ctx.fillStyle = "#d4a373";
    ctx.fillRect(0, 10, 60, 50);

    // Rounded ends / texture
    ctx.fillStyle = "#bc6c25";
    ctx.fillRect(5, 5, 50, 10);
    ctx.fillRect(5, 55, 50, 10);

    // Twine / bands
    ctx.strokeStyle = "#8b5a2b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.rect(15, 5, 8, 60);
    ctx.rect(38, 5, 8, 60);
    ctx.stroke();

    ctx.restore();
}

export function drawFence(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Posts
    ctx.fillStyle = "#8b4513";
    ctx.fillRect(0, 0, 16, 80);
    ctx.fillRect(45, 10, 16, 70);

    // Horizontal rails
    ctx.fillStyle = "#a0522d";
    ctx.fillRect(-10, 20, 75, 10);
    ctx.fillRect(-10, 50, 75, 10);

    ctx.restore();
}

export function drawMud(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "#4a2511";
    ctx.beginPath();
    ctx.ellipse(40, 20, 45, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#633216";
    ctx.beginPath();
    ctx.ellipse(35, 18, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

export function drawOven(ctx, x, y, frame) {
    ctx.save();
    ctx.translate(x, y);

    // Oven body (metal grey / dark iron)
    ctx.fillStyle = "#333333";
    ctx.fillRect(0, 0, 70, 90);

    // Oven door (glass glowing orange/red)
    ctx.fillStyle = "#e07a5f";
    ctx.fillRect(10, 25, 50, 50);

    // Glow lines
    ctx.fillStyle = "#f4a261";
    const flicker = Math.sin(frame * 0.3) * 5;
    ctx.fillRect(15, 35 + flicker, 40, 6);

    // Handle
    ctx.strokeStyle = "#cccccc";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 20);
    ctx.lineTo(50, 20);
    ctx.stroke();

    // Steam wisps rising
    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let s = 0; s < 3; s++) {
        const sx = 20 + s * 15;
        const sy = -10 - (s * 8) + Math.sin(frame * 0.2 + s) * 5;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.quadraticCurveTo(sx + 10, -15, sx - 5, -30);
        ctx.stroke();
    }

    ctx.restore();
}

export function drawKnife(ctx, x, y, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);

    // Blade
    ctx.fillStyle = "#e5e5e5";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(40, -6);
    ctx.lineTo(60, 0);
    ctx.lineTo(40, 6);
    ctx.closePath();
    ctx.fill();

    // Handle
    ctx.fillStyle = "#5c2c06";
    ctx.fillRect(-20, -5, 20, 10);

    ctx.restore();
}

export function drawCorn(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Cob
    ctx.fillStyle = "#ffb703";
    ctx.beginPath();
    ctx.ellipse(15, 15, 16, 24, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Husk leaves
    ctx.fillStyle = "#2d6a4f";
    ctx.beginPath();
    ctx.moveTo(15, 35);
    ctx.lineTo(-5, 45);
    ctx.lineTo(10, 25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(15, 35);
    ctx.lineTo(35, 42);
    ctx.lineTo(20, 25);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

export function drawPie(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Pie Crust (Plate & Edge)
    ctx.fillStyle = "#e9c46a";
    ctx.beginPath();
    ctx.ellipse(25, 20, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pumpkin filling
    ctx.fillStyle = "#d48343";
    ctx.beginPath();
    ctx.ellipse(25, 18, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Whipped cream dollop
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(25, 14, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

export function drawFeather(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Golden feather
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.quadraticCurveTo(20, 10, 15, 0);
    ctx.quadraticCurveTo(0, 10, 0, 30);
    ctx.closePath();
    ctx.fill();

    // Quill stem
    ctx.strokeStyle = "#f4a261";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.lineTo(12, 5);
    ctx.stroke();

    ctx.restore();
}
