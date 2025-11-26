import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export const handState = {
    hasHands: false,
    handSize: 0.3, // Used for scale (0.1 far/small to 0.5 close/large)
    pinch: 0.0, // 0 (open) to 1 (closed/pinched)
    position: { x: 0, y: 0 } // Normalized screen position center
};

export async function initHandTracking(videoElement) {
    const hands = new Hands({locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }});

    hands.setOptions({
        maxNumHands: 1, // Changed to single hand
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
    });

    hands.onResults(onResults);

    const camera = new Camera(videoElement, {
        onFrame: async () => {
            await hands.send({image: videoElement});
        },
        width: 640,
        height: 480
    });

    try {
        await camera.start();
        // Update UI
        const statusEl = document.getElementById('hand-status');
        if(statusEl) statusEl.innerText = "Camera active, show one hand...";
    } catch (error) {
        console.error("Failed to acquire camera feed:", error);
        const statusEl = document.getElementById('hand-status');
        if(statusEl) {
            statusEl.innerText = "Error: Camera access denied. Please allow camera permissions.";
            statusEl.style.color = "#ff4444";
        }
        alert("Camera access was denied. Please allow camera access in your browser settings to use hand controls.");
    }
}

function onResults(results) {
    const landmarks = results.multiHandLandmarks;
    
    if (landmarks && landmarks.length > 0) {
        const hand = landmarks[0]; // Use first hand
        handState.hasHands = true;
        document.getElementById('hand-status').classList.add('active');
        document.getElementById('hand-status').innerText = "Hand detected";

        // 1. Pinch Detection
        // Thumb tip (4) to Index tip (8)
        const thumb = hand[4];
        const index = hand[8];
        const pinchDist = Math.hypot(thumb.x - index.x, thumb.y - index.y);
        
        // Normalize pinch: Open ~0.2, Closed ~0.02
        handState.pinch = Math.max(0, Math.min(1, (0.2 - pinchDist) / 0.15)); 
        
        // 2. Position (Center)
        // Use Wrist (0) or Average of 0, 5, 9, 13, 17 (Palm center approximation)
        // Wrist is stable.
        const wrist = hand[0];
        handState.position.x = (wrist.x - 0.5) * 2; // -1 to 1
        handState.position.y = -(wrist.y - 0.5) * 2; // -1 to 1 (inverted Y)

        // 3. Hand Size (for Scale)
        // Distance from Wrist (0) to Middle Finger Tip (12)
        const middleTip = hand[12];
        const size = Math.hypot(wrist.x - middleTip.x, wrist.y - middleTip.y);
        
        // Typically size is 0.2 (far) to 0.6 (close/huge)
        handState.handSize = size;

    } else {
        handState.hasHands = false;
        document.getElementById('hand-status').classList.remove('active');
        document.getElementById('hand-status').innerText = "No hand detected";
        
        // Reset defaults smoothly? Or keep last?
        // Let's reset pinch to 0 (dispersed/open) so it looks cool when hand leaves
        handState.pinch = 0.0;
        // Keep last size or reset? Reset to default scale
        handState.handSize = 0.3; 
    }
}
