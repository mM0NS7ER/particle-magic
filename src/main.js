import * as THREE from 'three';
import { initHandTracking, handState } from './handTracker.js';
import { getHeart, getFlower, getSaturn, getTorusKnot, getSphere, getGalaxy, getCube, COUNT } from './shapes.js';

// --- Configuration ---
const config = {
    particleColor: '#ff0055',
    particleSize: 0.05,
    shape: 'heart',
    lerpSpeed: 0.05
};

// --- Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ 
    canvas: document.getElementById('output-canvas'), 
    alpha: true,
    antialias: true 
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement); // Ensure it's in body if id not found, but we have it.
// Note: id 'output-canvas' is set to display:none in html, we need to show it.
document.getElementById('output-canvas').style.display = 'block';

// --- Particles ---
const geometry = new THREE.BufferGeometry();
const initialPos = getHeart(COUNT);
const positions = new Float32Array(COUNT * 3);
const targetPositions = new Float32Array(COUNT * 3);

// Initialize
for(let i=0; i<COUNT*3; i++) {
    positions[i] = (Math.random() - 0.5) * 10; // Start dispersed
    targetPositions[i] = initialPos[i];
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const material = new THREE.PointsMaterial({
    color: config.particleColor,
    size: config.particleSize,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

// --- Shape Management ---
const shapes = {
    heart: getHeart(COUNT),
    flower: getFlower(COUNT),
    saturn: getSaturn(COUNT),
    knot: getTorusKnot(COUNT),
    galaxy: getGalaxy(COUNT),
    cube: getCube(COUNT),
    fireworks: null // Special handling
};

function setShape(name) {
    config.shape = name;
    let newPos;
    
    if (name === 'fireworks') {
        // Start from center then we will explode in update loop
        newPos = new Float32Array(COUNT * 3); // all 0
        // Actually let's just set target to a sphere, but we'll use high noise
        newPos = getSphere(COUNT, 0.1);
    } else {
        newPos = shapes[name] || shapes.heart;
    }

    // Update target
    for(let i=0; i<COUNT*3; i++) {
        targetPositions[i] = newPos[i];
    }
}

// --- UI Events ---
document.querySelectorAll('.shape-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.shape-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        setShape(e.target.dataset.shape);
    });
});

const colorPicker = document.getElementById('color-picker');
colorPicker.addEventListener('input', (e) => {
    config.particleColor = e.target.value;
    material.color.set(config.particleColor);
});

document.getElementById('fullscreen-btn').addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
});

// --- Resize ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Hand Tracking Init ---
const videoElement = document.getElementById('input-video');
initHandTracking(videoElement).then(() => {
    document.getElementById('loading').style.opacity = 0;
});

// --- Animation Loop ---
const clock = new THREE.Clock();
let time = 0;

function animate() {
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    time += delta;

    // 1. Interaction Logic
    // Scale based on hand size (distance from wrist to middle tip)
    // Typical size: 0.15 (far) to 0.5 (close)
    let targetScale = 1.0;
    if (handState.hasHands) {
        // Normalize size roughly: (size - 0.1) / 0.4 => 0 to 1
        // Then map to 0.5 to 2.5
        const normalizedSize = Math.max(0, (handState.handSize - 0.15) / 0.3);
        targetScale = 0.5 + (normalizedSize * 2.0); 
    }
    
    // Smooth scale
    particles.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    
    // Rotation
    // Auto rotate + hand influence?
    particles.rotation.y += 0.002;
    if (handState.hasHands) {
        // Tilt based on hand center position
        const targetRotX = handState.position.y * 0.5;
        const targetRotY = handState.position.x * 0.5;
        
        particles.rotation.x += (targetRotX - particles.rotation.x) * 0.05;
        particles.rotation.z += (-targetRotY * 0.5 - particles.rotation.z) * 0.05;
    }

    // 2. Particle Movement
    const positionsAttr = geometry.attributes.position;
    const currentPos = positionsAttr.array;
    
    // Pinch controls randomness/dispersion
    let noiseAmp = 0;
    if (handState.hasHands) {
        // If pinch is high (1), we want tight (0 noise).
        // If pinch is low (0), we want loose (high noise)?
        // User requirement: "Control dispersion".
        // Let's say Open Hand (pinch 0) = Dispersed/Exploded.
        // Closed Hand (pinch 1) = Formed.
        
        // If pinch is 1 (closed), noise is 0.
        // If pinch is 0 (open), noise is high.
        noiseAmp = (1.0 - handState.pinch) * 1.5; 
    }
    
    // Fireworks special mode
    if (config.shape === 'fireworks') {
        noiseAmp = 2.0 + Math.sin(time * 2) * 1.0; // Pulse
        // Color cycle for fireworks
        const h = (time * 0.2) % 1;
        material.color.setHSL(h, 1, 0.5);
    }

    for(let i=0; i<COUNT; i++) {
        const ix = i * 3;
        const iy = i * 3 + 1;
        const iz = i * 3 + 2;

        let tx = targetPositions[ix];
        let ty = targetPositions[iy];
        let tz = targetPositions[iz];

        // Add noise based on dispersion
        if (noiseAmp > 0.01) {
            tx += (Math.random() - 0.5) * noiseAmp;
            ty += (Math.random() - 0.5) * noiseAmp;
            tz += (Math.random() - 0.5) * noiseAmp;
        }

        // Lerp current to target
        currentPos[ix] += (tx - currentPos[ix]) * config.lerpSpeed;
        currentPos[iy] += (ty - currentPos[iy]) * config.lerpSpeed;
        currentPos[iz] += (tz - currentPos[iz]) * config.lerpSpeed;
    }

    positionsAttr.needsUpdate = true;

    renderer.render(scene, camera);
}

animate();
