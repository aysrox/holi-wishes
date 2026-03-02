// --- DOM Elements ---
const creatorUI = document.getElementById('creator-ui');
const victimUI = document.getElementById('victim-ui');
const senderNameInput = document.getElementById('sender-name');
const generateBtn = document.getElementById('generate-btn');
const linkContainer = document.getElementById('link-container');
const generatedLinkInput = document.getElementById('generated-link');
const copyBtn = document.getElementById('copy-btn');
const greetingText = document.getElementById('greeting-text');
const joinMeetBtn = document.getElementById('join-meet-btn');
const statusText = document.getElementById('status-text');
const webcam = document.getElementById('webcam');
const cameraPlaceholder = document.getElementById('camera-placeholder');

// --- AI Trap Configuration ---
let trapArmed = false;
let faceDetector = null; 
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas.getContext('2d');
let arActive = false;
let splatters = []; // Holds the initial water balloons
const shareControls = document.getElementById('share-controls');
const snapBtn = document.getElementById('snap-btn');

// --- Load the AI Model ---
async function initializeAI() {
    try {
        console.log("Loading MediaPipe Face Mesh...");
        const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
        const detectorConfig = {
            runtime: 'tfjs', 
            refineLandmarks: false
        };
        faceDetector = await faceLandmarksDetection.createDetector(model, detectorConfig);
        console.log("✅ AI Model loaded and ready!");
    } catch (e) {
        console.error("❌ Failed to load AI model:", e);
        statusText.innerText = "Error loading security protocols. Please refresh.";
    }
}

// --- Initialization & Routing ---
function initApp() {
    const urlParams = new URLSearchParams(window.location.search);
    const encodedName = urlParams.get('f');

    if (encodedName) {
        try {
            const decodedName = atob(encodedName);
            const cleanName = decodedName.replace(/</g, "&lt;").replace(/>/g, "&gt;"); 
            greetingText.innerHTML = `<span class="text-pink-400 font-bold">${cleanName}</span> wants to convey a special Holi message.`;
        } catch (e) {
            greetingText.innerText = "Someone wants to convey a special Holi message.";
        }
        victimUI.classList.remove('hidden');
        initializeAI(); // Boot up TensorFlow in the background!
    } else {
        creatorUI.classList.remove('hidden');
    }
}

// --- Creator Logic ---
generateBtn.addEventListener('click', () => {
    const name = senderNameInput.value.trim();
    if (!name) return alert('Please enter a name!');
    const encodedName = btoa(name);
    generatedLinkInput.value = `${window.location.origin}${window.location.pathname}?f=${encodedName}`;
    linkContainer.classList.remove('hidden');
});

copyBtn.addEventListener('click', () => {
    generatedLinkInput.select();
    document.execCommand('copy');
    copyBtn.innerText = 'Copied!';
    setTimeout(() => copyBtn.innerText = 'Copy', 2000);
});

// --- Victim Logic: The Camera Hook ---
joinMeetBtn.addEventListener('click', async () => {
    joinMeetBtn.classList.add('hidden');
    statusText.classList.remove('hidden');
    
    if (!faceDetector) {
        statusText.innerText = "Warming up security protocols (loading AI)... please wait.";
        setTimeout(() => joinMeetBtn.click(), 1000); 
        return;
    }

    statusText.innerText = "Requesting camera permissions...";

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        webcam.srcObject = stream;
        
        webcam.addEventListener('playing', () => {
            webcam.width = webcam.videoWidth || 640;
            webcam.height = webcam.videoHeight || 480;
            webcam.classList.remove('hidden');
            cameraPlaceholder.classList.add('hidden');
            
            statusText.innerText = "Decrypting message... Please look at the camera.";
            statusText.classList.replace('text-yellow-400', 'text-orange-400');
            
            trapArmed = true;
            requestAnimationFrame(scanForFace);
        });
        
        webcam.play();
    } catch (err) {
        statusText.innerText = "Camera access denied. Cannot join the meet.";
        statusText.classList.replace('text-yellow-400', 'text-red-500');
    }
});

// --- The AI Face Scanning Loop ---
async function scanForFace() {
    if (!trapArmed || !faceDetector) return;

    try {
        const faces = await faceDetector.estimateFaces(webcam);

        if (faces.length === 0) {
            statusText.innerText = "⚠️ No face detected. Please position yourself in the frame.";
            if (statusText.classList.contains('text-green-400')) {
                statusText.classList.replace('text-green-400', 'text-orange-400');
            }
            requestAnimationFrame(scanForFace);
        } else {
            // FACE FOUND! 
            statusText.innerText = "Face recognized. Connection established!";
            statusText.classList.replace('text-orange-400', 'text-green-400');
            trapArmed = false; 
            
            console.log("🎯 Face locked! Firing in 1 second...");
            
            // Pass the exact face coordinates to our trap
            setTimeout(() => springTheTrap(faces[0]), 1000); 
        }
    } catch (e) {
        console.error("Face scan error:", e);
        requestAnimationFrame(scanForFace);
    }
}

// --- The Splatter Execution ---
function springTheTrap(initialFaceData) {
    console.log("💥 BOOM! Firing water balloons and locking AR.");
    
    // 1. Match Canvas dimensions to the actual video
    fxCanvas.width = webcam.videoWidth;
    fxCanvas.height = webcam.videoHeight;

    // 2. Play a Splash Sound
    const splashSound = new Audio('./splash.mp3');
    splashSound.play().catch(e => console.log("Audio autoplay blocked", e));

    // 3. Generate random water balloon splatters
    const colors = ['rgba(255, 20, 147', 'rgba(0, 255, 0', 'rgba(255, 255, 0', 'rgba(138, 43, 226', 'rgba(255, 69, 0'];
    for(let i = 0; i < 8; i++) {
        splatters.push({
            x: Math.random() * fxCanvas.width,
            y: Math.random() * fxCanvas.height,
            color: colors[Math.floor(Math.random() * colors.length)],
            radius: 40 + Math.random() * 60,
            opacity: 1.0
        });
    }

    // 4. Update the UI for the big reveal
    statusText.classList.add('hidden');
    greetingText.innerHTML += "<br><span class='text-3xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-yellow-400 to-green-500 font-bold block mt-4'>Bura Na Mano, Holi Hai! 🎨🔫</span>";

    // ---> THE FIX: UNHIDE THE SHARE BUTTON <---
    if (shareControls) {
        shareControls.classList.remove('hidden');
    }

    // 5. Start the real-time AR Face Tracking loop
    arActive = true;
    requestAnimationFrame(trackFaceAndDraw);
}

// --- The Real-Time AR Engine ---
async function trackFaceAndDraw() {
    if (!arActive) return;

    // Clear the canvas for the new frame
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

    // --- DRAW LAYER 1: The Fading Water Balloons ---
    splatters.forEach(s => {
        if (s.opacity > 0) {
            const gradient = fxCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius);
            gradient.addColorStop(0, `${s.color}, ${s.opacity})`);
            gradient.addColorStop(1, `${s.color}, 0)`);
            
            fxCtx.beginPath();
            fxCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            fxCtx.fillStyle = gradient;
            fxCtx.fill();
            
            s.opacity -= 0.005; // Slowly wash away
        }
    });

    // --- DRAW LAYER 2: The Real-Time Gulal ---
    try {
        // Run the AI model on the current video frame
        const faces = await faceDetector.estimateFaces(webcam);
        
        if (faces.length > 0) {
            const kp = faces[0].keypoints;
            
            // MediaPipe maps specific index numbers to specific facial features:
            // Left Cheek (approx index 205), Right Cheek (approx index 425), Forehead (approx index 151)
            drawGulalPatch(kp[205], 'rgba(255, 20, 147');  // Deep Pink
            drawGulalPatch(kp[425], 'rgba(0, 255, 0');    // Neon Green
            drawGulalPatch(kp[151], 'rgba(255, 255, 0');  // Bright Yellow
        }
    } catch (e) {
        console.error("AR rendering error:", e);
    }

    // Loop infinitely
    requestAnimationFrame(trackFaceAndDraw);
}

snapBtn.addEventListener('click', () => {
    // 1. Create a temporary off-screen canvas to merge everything
    const mergeCanvas = document.createElement('canvas');
    const mCtx = mergeCanvas.getContext('2d');
    
    // Set to the actual high-res video dimensions
    mergeCanvas.width = webcam.videoWidth;
    mergeCanvas.height = webcam.videoHeight;

    // 2. We need to mirror the context because we mirrored the CSS!
    mCtx.translate(mergeCanvas.width, 0);
    mCtx.scale(-1, 1);

    // 3. Draw the current video frame
    mCtx.drawImage(webcam, 0, 0, mergeCanvas.width, mergeCanvas.height);
    
    // 4. Draw the AR effects on top
    mCtx.drawImage(fxCanvas, 0, 0, mergeCanvas.width, mergeCanvas.height);

    // 5. Add a watermark
    mCtx.scale(-1, 1); // un-mirror for text
    mCtx.translate(-mergeCanvas.width, 0);
    mCtx.font = "bold 30px Arial";
    mCtx.fillStyle = "white";
    mCtx.fillText("Happy Holi! 🎨", 20, mergeCanvas.height - 20);

    // 6. Trigger Download
    const dataUrl = mergeCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'my-holi-prank.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
});

// Helper function to draw dry powder patches
function drawGulalPatch(point, rgbColor) {
    if (!point) return;
    
    const radius = 35; // Size of the powder patch
    
    // Use radial gradients to make it look like dry powder fading into the skin
    const gradient = fxCtx.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius);
    gradient.addColorStop(0, `${rgbColor}, 0.8)`); // Dense center
    gradient.addColorStop(0.5, `${rgbColor}, 0.5)`);
    gradient.addColorStop(1, `${rgbColor}, 0)`);   // Faded edges

    fxCtx.beginPath();
    fxCtx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
    fxCtx.fillStyle = gradient;
    fxCtx.fill();
}

// Boot the app
initApp();