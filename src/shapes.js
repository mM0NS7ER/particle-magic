import * as THREE from 'three';

export const COUNT = 15000;
const V3 = new THREE.Vector3();

export function getSphere(count = COUNT, radius = 2) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const r = radius * Math.cbrt(Math.random());
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);

        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
    }
    return positions;
}

export function getHeart(count = COUNT) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        // Heart formula
        let t = Math.random() * Math.PI * 2;
        // Distribute points more inside
        let r = Math.sqrt(Math.random()); 
        
        // Basic 2D heart shape extruded or filled
        // x = 16sin^3(t)
        // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
        // z = random thickness
        
        // Let's do a 3D volume heart approximation
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const z = (Math.random() - 0.5) * 10; 

        // Scale down
        const scale = 0.15 * r; // r scales it towards center to fill volume

        positions[i * 3] = x * scale;
        positions[i * 3 + 1] = y * scale;
        positions[i * 3 + 2] = z * scale;
    }
    return positions;
}

export function getFlower(count = COUNT) {
    // Grandi's Rose (Rhodonea curve) generalized
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        // Distribute points in a flower volume
        const theta = Math.random() * Math.PI * 2; // Angle around
        const phi = Math.random() * Math.PI; // Vertical angle
        
        // k = petals. k=2 -> 4 petals. k=3 -> 3 petals. k=6 -> 12 petals
        const k = 3; 
        
        // Rose radius equation: r = cos(k * theta)
        // We want multiple layers, so we vary k or add offset
        
        // Let's use a more complex parametric rose
        const u = Math.random() * 2 * Math.PI;
        const v = Math.random() * Math.PI;
        
        // A nice rose-like surface:
        // x = cos(u) * sin(v) * cos(k * v)
        // This is a bit abstract. Let's stick to a polar rose extruded.
        
        const petalCount = 5;
        const rCurve = Math.sin(petalCount * u); 
        
        // Base radius + petal variance
        const r = 1.0 + 1.5 * Math.abs(rCurve); 
        
        // Height variation based on distance from center (cup shape)
        // Center is lower, edges higher
        const dist = Math.random(); // Fill logic
        const rFinal = r * dist;
        
        const x = rFinal * Math.cos(u);
        const z = rFinal * Math.sin(u);
        // Cup shape: y = rFinal^2 * 0.5
        const y = (rFinal * rFinal * 0.3) - 1.0;

        // Add thickness/layers
        const layer = Math.floor(Math.random() * 3);
        const scale = 1.0 - (layer * 0.2);
        
        positions[i * 3] = x * scale;
        positions[i * 3 + 1] = y * scale;
        positions[i * 3 + 2] = z * scale;
    }
    return positions;
}

export function getSaturn(count = COUNT) {
    const positions = new Float32Array(count * 3);
    const planetCount = Math.floor(count * 0.4);
    const ringCount = count - planetCount;

    // Planet
    for (let i = 0; i < planetCount; i++) {
        const r = 1.5 * Math.cbrt(Math.random());
        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(2 * Math.random() - 1);

        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
    }

    // Rings
    for (let i = planetCount; i < count; i++) {
        const innerR = 2.0;
        const outerR = 3.5;
        const r = innerR + Math.random() * (outerR - innerR);
        const theta = Math.random() * 2 * Math.PI;
        
        positions[i * 3] = r * Math.cos(theta);
        positions[i * 3 + 1] = (Math.random() - 0.5) * 0.1; // Thin
        positions[i * 3 + 2] = r * Math.sin(theta);
        
        // Tilt the ring
        const x = positions[i * 3];
        const y = positions[i * 3 + 1];
        const z = positions[i * 3 + 2];
        
        // Rotate around X axis
        const angle = Math.PI / 6;
        positions[i * 3] = x;
        positions[i * 3 + 1] = y * Math.cos(angle) - z * Math.sin(angle);
        positions[i * 3 + 2] = y * Math.sin(angle) + z * Math.cos(angle);
    }

    return positions;
}

export function getTorusKnot(count = COUNT) {
    const positions = new Float32Array(count * 3);
    const p = 3;
    const q = 7;
    for (let i = 0; i < count; i++) {
        const phi = (i / count) * Math.PI * 2 * 100 + Math.random(); // Distribute along curve
        
        const r = 2 + Math.cos(q * phi / p);
        const x = r * Math.cos(phi);
        const y = r * Math.sin(phi);
        const z = -Math.sin(q * phi / p) * 2;
        
        // Add thickness
        const spread = 0.25;
        
        positions[i * 3] = x + (Math.random() - 0.5) * spread;
        positions[i * 3 + 1] = y + (Math.random() - 0.5) * spread;
        positions[i * 3 + 2] = z + (Math.random() - 0.5) * spread;
    }
    return positions;
}

export function getGalaxy(count = COUNT) {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const armCount = 3;
        const armIndex = i % armCount;
        
        const maxR = 4;
        const r = Math.random() * maxR; // Dist from center
        const spiralAngle = (r / maxR) * Math.PI * 4; // Twist
        const armAngle = (armIndex / armCount) * Math.PI * 2;
        
        const finalAngle = spiralAngle + armAngle + (Math.random() * 0.5); // Scatter
        
        const spread = 0.5 * ((maxR - r) / maxR); // More spread at center? Or edge? Let's spread uniformly
        
        const x = r * Math.cos(finalAngle);
        const y = (Math.random() - 0.5) * 0.5; // Thin disk
        const z = r * Math.sin(finalAngle);

        positions[i * 3] = x + (Math.random() - 0.5) * 0.3;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z + (Math.random() - 0.5) * 0.3;
    }
    return positions;
}

export function getCube(count = COUNT) {
    const positions = new Float32Array(count * 3);
    const size = 2.5;
    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * size * 2;
        positions[i * 3 + 1] = (Math.random() - 0.5) * size * 2;
        positions[i * 3 + 2] = (Math.random() - 0.5) * size * 2;
    }
    return positions;
}

