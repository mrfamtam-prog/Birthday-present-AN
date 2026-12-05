
/* =========================================
   BIRTHDAY SURPRISE
   PHASE 01 — CINEMATIC ENTRANCE
   Voice Optional • Manual Entry • Particles
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const body = document.body;

    const canvas = document.getElementById("particleCanvas");
    const ctx = canvas?.getContext("2d");

    const entrance = document.getElementById("entrance");
    const birthdayMessage = document.getElementById("birthdayMessage");

    const manualEntry = document.getElementById("manualEntry");
    const manualButton = document.getElementById("manualExploreButton");

    const liveStatus = document.getElementById("liveStatus");

    if (!canvas || !ctx || !entrance || !birthdayMessage || !manualButton) {
        console.error("Birthday entrance: Required elements are missing.");
        return;
    }

    /* =====================================
       SETTINGS
    ===================================== */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;

    let particles = [];
    let petals = [];

    let celebrationStarted = false;
    let microphoneAttempted = false;
    let recognition = null;
    let listening = false;

    const colors = [
        "#f6c4d7",
        "#e9a8c2",
        "#f9e4ec",
        "#e9c18a",
        "#ffffff"
    ];

    /* =====================================
       ENTRANCE STYLING
       Keeps the manual button visible
    ===================================== */

    const entranceStyle = document.createElement("style");

    entranceStyle.textContent = `
        #entrance {
            position: relative;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .manual-entry {
            position: absolute;
            z-index: 5;
            inset: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 30px 20px;
            text-align: center;
            transition:
                opacity 1s ease,
                visibility 1s ease,
                transform 1s ease;
        }

        .manual-entry.hidden {
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transform: translateY(-18px);
        }

        .manual-entry-sparkle {
            color: #e9c18a;
            font-size: 24px;
            margin-bottom: 24px;
            animation: entrySparkle 3s ease-in-out infinite;
        }

        .manual-entry-eyebrow {
            color: #d6b58f;
            font-family: 'DM Sans', sans-serif;
            font-size: 10px;
            font-weight: 500;
            letter-spacing: 5px;
            margin-bottom: 20px;
        }

        .manual-entry-title {
            color: #f8e4ed;
            font-family: 'Cormorant Garamond', serif;
            font-size: clamp(48px, 8vw, 82px);
            font-weight: 400;
            line-height: 1;
            margin: 0 0 16px;
        }

        .manual-entry-description {
            color: #c8b4c0;
            font-family: 'DM Sans', sans-serif;
            font-size: 14px;
            line-height: 1.8;
            margin: 0 0 34px;
        }

        .manual-entry-button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 20px;
            min-height: 54px;
            padding: 0 30px;
            border: 1px solid rgba(233,193,138,.65);
            border-radius: 50px;
            background: linear-gradient(135deg, #e9c18a, #d9a8bd);
            color: #21131d;
            font-family: 'DM Sans', sans-serif;
            font-size: 10px;
            font-weight: 600;
            letter-spacing: 2px;
            cursor: pointer;
            box-shadow: 0 0 28px rgba(217,168,189,.15);
            transition:
                transform .3s ease,
                box-shadow .3s ease;
        }

        .manual-entry-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 0 38px rgba(217,168,189,.3);
        }

        .manual-entry-button:focus-visible {
            outline: 2px solid #fff0f6;
            outline-offset: 5px;
        }

        .manual-entry-arrow {
            font-size: 17px;
        }

        .manual-entry-footer {
            color: #947d8d;
            font-family: 'DM Sans', sans-serif;
            font-size: 11px;
            letter-spacing: 1px;
            margin-top: 28px;
        }

        #birthdayMessage {
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transition:
                opacity 1.5s ease,
                visibility 1.5s ease;
        }

        body.celebrating #birthdayMessage {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
        }

        body.celebrating .manual-entry {
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transform: translateY(-18px);
        }

        #particleCanvas {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 2;
        }

        .birthday-message {
            position: relative;
            z-index: 4;
        }

        @keyframes entrySparkle {
            0%, 100% {
                opacity: .55;
                transform: scale(.9) rotate(0deg);
            }
            50% {
                opacity: 1;
                transform: scale(1.2) rotate(35deg);
            }
        }

        @media (max-width: 600px) {
            .manual-entry-eyebrow {
                font-size: 9px;
                letter-spacing: 3px;
            }

            .manual-entry-description {
                max-width: 280px;
            }

            .manual-entry-button {
                padding: 0 23px;
                font-size: 9px;
                letter-spacing: 1.5px;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .manual-entry-sparkle {
                animation: none;
            }

            .manual-entry,
            #birthdayMessage {
                transition: none;
            }
        }
    `;

    document.head.appendChild(entranceStyle);

    /* =====================================
       CANVAS
    ===================================== */

    function resizeCanvas() {

        const ratio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = width * ratio;
        canvas.height = height * ratio;

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    /* =====================================
       PARTICLE CLASS
    ===================================== */

    class Particle {

        constructor(x, y, type = "sparkle") {

            this.x = x;
            this.y = y;
            this.type = type;

            this.life = 100;
            this.opacity = 1;

            this.color = colors[
                Math.floor(Math.random() * colors.length)
            ];

            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3.5 + .5;

            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;

            this.size = Math.random() * 3 + 1;

            this.decay = Math.random() * .7 + .35;
        }

        update() {

            this.x += this.vx;
            this.y += this.vy;

            this.vx *= .985;
            this.vy *= .985;

            this.vy += .008;

            this.life -= this.decay;
            this.opacity = Math.max(0, this.life / 100);
        }

        draw() {

            ctx.save();

            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;

            ctx.shadowBlur = 12;
            ctx.shadowColor = this.color;

            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                this.size,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.restore();
        }
    }

    /* =====================================
       PARTICLE BURST
    ===================================== */

    function burst(x, y, amount = 45) {

        if (reducedMotion) return;

        for (let i = 0; i < amount; i++) {

            particles.push(
                new Particle(x, y)
            );
        }

        if (particles.length > 800) {
            particles.splice(0, particles.length - 800);
        }
    }

    /* =====================================
       FLOATING PETALS
    ===================================== */

    function createPetals() {

        if (reducedMotion) return;

        for (let i = 0; i < 22; i++) {

            petals.push({

                x: Math.random() * width,
                y: Math.random() * height,

                size: Math.random() * 5 + 3,

                speed: Math.random() * .5 + .2,

                drift: Math.random() * .6 - .3,

                rotation: Math.random() * 360,

                rotationSpeed: Math.random() * 1.2 - .6,

                opacity: Math.random() * .35 + .15
            });
        }
    }

    function drawPetals() {

        petals.forEach(petal => {

            petal.y += petal.speed;
            petal.x += petal.drift;

            petal.rotation += petal.rotationSpeed;

            if (petal.y > height + 20) {
                petal.y = -20;
                petal.x = Math.random() * width;
            }

            if (petal.x < -20) petal.x = width + 20;
            if (petal.x > width + 20) petal.x = -20;

            ctx.save();

            ctx.translate(petal.x, petal.y);
            ctx.rotate(petal.rotation * Math.PI / 180);

            ctx.globalAlpha = petal.opacity;
            ctx.fillStyle = "#e9a8c2";

            ctx.beginPath();

            ctx.ellipse(
                0,
                0,
                petal.size * .65,
                petal.size,
                0,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.restore();
        });
    }

    /* =====================================
       RENDER LOOP
    ===================================== */

    function render(time = 0) {

        ctx.clearRect(0, 0, width, height);

        particles = particles.filter(
            particle => particle.life > 0
        );

        particles.forEach(particle => {

            particle.update();
            particle.draw();
        });

        drawPetals();

        requestAnimationFrame(render);
    }

    createPetals();
    render();

    /* =====================================
       CELEBRATION
    ===================================== */

    function startCelebration() {

        if (celebrationStarted) return;

        celebrationStarted = true;

        stopRecognition();

        body.classList.add("celebrating");

        if (manualEntry) {
            manualEntry.classList.add("hidden");
        }

        if (liveStatus) {
            liveStatus.textContent =
                "Your birthday surprise has begun.";
        }

        if (reducedMotion) return;

        // First cinematic burst
        burst(width / 2, height / 2, 110);

        // Additional gentle bursts
        setTimeout(() => {
            burst(width * .25, height * .4, 35);
        }, 450);

        setTimeout(() => {
            burst(width * .75, height * .4, 35);
        }, 850);

        setTimeout(() => {
            burst(width / 2, height * .7, 45);
        }, 1250);
    }

    /* =====================================
       MANUAL ENTRY
       Never requests microphone permission
    ===================================== */

    manualButton.addEventListener("click", event => {

        event.stopPropagation();

        startCelebration();
    });

    /* =====================================
       VOICE RECOGNITION
    ===================================== */

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    function stopRecognition() {

        if (recognition && listening) {

            listening = false;

            try {
                recognition.stop();
            } catch (error) {
                // Recognition may already have stopped.
            }
        }
    }

    function startVoiceRecognition() {

        if (
            celebrationStarted ||
            microphoneAttempted
        ) {
            return;
        }

        microphoneAttempted = true;

        if (!SpeechRecognition) {

            if (liveStatus) {
                liveStatus.textContent =
                    "Voice recognition is not supported. Use the See Your Surprises button.";
            }

            return;
        }

        recognition = new SpeechRecognition();

        recognition.lang = "en-US";
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;

        recognition.onstart = () => {

            listening = true;

            if (liveStatus) {
                liveStatus.textContent =
                    'Listening. Say "Happy Birthday".';
            }
        };

        recognition.onresult = event => {

            const transcript = event.results[0][0]
                .transcript
                .toLowerCase()
                .replace(/[.,!?]/g, "")
                .trim();

            console.log("Voice command:", transcript);

            if (
                transcript.includes("happy birthday") ||
                transcript.includes("happy bday")
            ) {

                startCelebration();

            } else if (liveStatus) {

                liveStatus.textContent =
                    'Please say "Happy Birthday", or use See Your Surprises.';
            }
        };

        recognition.onerror = event => {

            listening = false;

            console.warn(
                "Voice recognition error:",
                event.error
            );

            if (liveStatus) {

                if (event.error === "not-allowed") {

                    liveStatus.textContent =
                        "Microphone permission was not granted. You can still explore using the button.";

                } else {

                    liveStatus.textContent =
                        "Voice recognition is unavailable. You can still explore using the button.";
                }
            }
        };

        recognition.onend = () => {

            listening = false;
        };

        try {

            recognition.start();

        } catch (error) {

            listening = false;

            console.error(
                "Could not start voice recognition:",
                error
            );
        }
    }

    /* =====================================
       CLICK ANYWHERE FOR OPTIONAL VOICE
       Except manual entry button
    ===================================== */

    document.addEventListener("click", event => {

        if (celebrationStarted) return;

        if (
            event.target.closest("#manualExploreButton")
        ) {
            return;
        }

        if (
            event.target.closest("a") ||
            event.target.closest("button")
        ) {
            return;
        }

        startVoiceRecognition();
    });

    /* =====================================
       CLEANUP
    ===================================== */

    window.addEventListener("pagehide", () => {

        stopRecognition();
    });

    console.log(
        "Birthday entrance ready — voice optional, manual entry available."
    );

});
