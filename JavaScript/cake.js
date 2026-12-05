
/* =========================================
   BIRTHDAY SURPRISE
   PHASE 03 — CAKE & PANDA
   INTERACTION CONTROLLER
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // ELEMENTS
    // =====================================

    const body = document.body;

    const canvas = document.getElementById("cakeParticles");
    const ctx = canvas ? canvas.getContext("2d") : null;

    const blowButton = document.getElementById("blowCandles");
    const blowInstruction = document.getElementById("blowInstruction");

    const afterWish = document.getElementById("afterWish");
    const pandaCaption = document.getElementById("pandaCaption");

    const panda = document.getElementById("panda");
    const pandaHead = document.querySelector(".panda-head");

    const candles = document.querySelectorAll(".candle");

    if (!blowButton || !afterWish || !canvas || !ctx) {
        console.error("Cake experience: Required HTML elements are missing.");
        return;
    }

    // =====================================
    // STATE
    // =====================================

    let celebrationStarted = false;
    let particles = [];

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // =====================================
    // CANVAS SIZE
    // =====================================

    let canvasWidth = window.innerWidth;
    let canvasHeight = window.innerHeight;

    function resizeCanvas() {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;

        canvas.width = canvasWidth * pixelRatio;
        canvas.height = canvasHeight * pixelRatio;

        canvas.style.width = canvasWidth + "px";
        canvas.style.height = canvasHeight + "px";

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    // =====================================
    // PARTICLE SYSTEM
    // =====================================

    const particleColors = [
        "#f2b9cc",
        "#ffe3ed",
        "#e9c18a",
        "#fff5f8",
        "#d98eaf"
    ];

    class Particle {
        constructor(x, y, type = "sparkle") {

            this.x = x;
            this.y = y;

            this.type = type;

            this.color = particleColors[
                Math.floor(Math.random() * particleColors.length)
            ];

            if (type === "smoke") {

                this.size = Math.random() * 8 + 5;

                this.velocityX = (Math.random() - 0.5) * 1.3;
                this.velocityY = -(Math.random() * 1.8 + 0.7);

                this.life = 100;
                this.opacity = 0.32;

            } else {

                this.size = Math.random() * 3.5 + 1.5;

                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 4 + 1;

                this.velocityX = Math.cos(angle) * speed;
                this.velocityY = Math.sin(angle) * speed;

                this.life = 100;
                this.opacity = 1;
            }

            this.decay = Math.random() * 0.8 + 0.5;
        }

        update() {

            this.x += this.velocityX;
            this.y += this.velocityY;

            if (this.type === "smoke") {

                this.velocityX *= 0.99;
                this.velocityY *= 0.99;

                this.size += 0.045;
                this.opacity *= 0.985;

            } else {

                this.velocityX *= 0.985;
                this.velocityY *= 0.985;

                this.velocityY += 0.018;

                this.opacity -= this.decay / 100;
            }

            this.life -= this.decay;

        }

        draw() {

            ctx.save();

            ctx.globalAlpha = Math.max(0, this.opacity);

            if (this.type === "smoke") {

                ctx.fillStyle = "rgba(245, 220, 235, 0.45)";
                ctx.shadowBlur = 18;
                ctx.shadowColor = "#f2b9cc";

            } else {

                ctx.fillStyle = this.color;
                ctx.shadowBlur = 12;
                ctx.shadowColor = this.color;
            }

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

    function createBurst(x, y, amount = 70, type = "sparkle") {

        if (reducedMotion) return;

        for (let i = 0; i < amount; i++) {

            particles.push(new Particle(x, y, type));

        }

        if (particles.length > 600) {
            particles.splice(0, particles.length - 600);
        }
    }

    function animateParticles() {

        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        particles = particles.filter(particle => particle.life > 0);

        particles.forEach(particle => {

            particle.update();
            particle.draw();

        });

        requestAnimationFrame(animateParticles);
    }

    animateParticles();

    // =====================================
    // INITIAL ATMOSPHERE
    // =====================================

    function createAtmosphere() {

        if (reducedMotion) return;

        const count = 35;

        for (let i = 0; i < count; i++) {

            const x = Math.random() * canvasWidth;
            const y = Math.random() * canvasHeight;

            const particle = new Particle(x, y);

            particle.velocityX *= 0.15;
            particle.velocityY = -Math.random() * 0.3;

            particle.size = Math.random() * 2 + 1;
            particle.opacity = Math.random() * 0.5;

            particles.push(particle);

        }
    }

    createAtmosphere();

    // =====================================
    // POSITION HELPERS
    // =====================================

    function getElementCenter(element) {

        const rect = element.getBoundingClientRect();

        return {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };

    }

    // =====================================
    // SMOKE EFFECT
    // =====================================

    function createCandleSmoke() {

        candles.forEach(candle => {

            const flame = candle.querySelector(".flame");

            if (!flame) return;

            const position = getElementCenter(flame);

            createBurst(
                position.x,
                position.y,
                13,
                "smoke"
            );

            createBurst(
                position.x,
                position.y,
                12,
                "sparkle"
            );

        });

    }

    // =====================================
    // PANDA REACTION
    // =====================================

    function pandaCelebration() {

        if (pandaCaption) {
            pandaCaption.textContent = "You did it! Happy Birthday! ♡";
        }

        if (pandaHead) {
            pandaHead.classList.add("panda-happy");
        }

        if (panda) {

            const position = getElementCenter(panda);

            createBurst(
                position.x,
                position.y,
                65,
                "sparkle"
            );

        }

    }

    // =====================================
    // BLOW CANDLES
    // =====================================

    function blowCandles() {

        if (celebrationStarted) return;

        celebrationStarted = true;

        body.classList.add("blown");

        blowButton.disabled = true;

        if (blowInstruction) {
            blowInstruction.textContent = "What a beautiful wish! ♡";
        }

        if (pandaCaption) {
            pandaCaption.textContent = "Here comes a little birthday magic...";
        }

        // Stop voice recognition.
        stopVoiceRecognition();

        // Give the panda time to blow.
        setTimeout(() => {

            createCandleSmoke();

        }, 450);

        // Reveal the wish.
        setTimeout(() => {

            afterWish.classList.add("show");

            if (pandaCaption) {
                pandaCaption.textContent = "You deserve all the happiness! ♡";
            }

            pandaCelebration();

        }, 1300);

        // Additional magical celebration.
        setTimeout(() => {

            createBurst(
                canvasWidth / 2,
                canvasHeight / 2,
                100,
                "sparkle"
            );

        }, 1700);

    }

    blowButton.addEventListener("click", blowCandles);

    // =====================================
    // VOICE RECOGNITION
    // =====================================

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    let recognition = null;
    let isListening = false;

    // Add a dedicated microphone button.
    const voiceButton = document.createElement("button");

    voiceButton.type = "button";
    voiceButton.id = "voiceBlowButton";
    voiceButton.className = "voice-blow-button";

    voiceButton.textContent = "🎙 ACTIVATE VOICE COMMAND";

    blowButton.insertAdjacentElement("afterend", voiceButton);

    const voiceStatus = document.createElement("p");

    voiceStatus.className = "voice-status";
    voiceStatus.setAttribute("aria-live", "polite");

    voiceButton.insertAdjacentElement("afterend", voiceStatus);

    function updateVoiceStatus(message) {
        voiceStatus.textContent = message;
    }

    function stopVoiceRecognition() {

        if (recognition && isListening) {

            isListening = false;

            try {
                recognition.stop();
            } catch (error) {
                console.warn("Voice recognition could not stop:", error);
            }

        }

        voiceButton.textContent = "🎙 VOICE COMMAND";

    }

    function startVoiceRecognition() {

        if (celebrationStarted) return;

        if (!SpeechRecognition) {

            updateVoiceStatus(
                "Voice recognition is not supported in this browser. Please use the button above."
            );

            return;
        }

        if (isListening) return;

        recognition = new SpeechRecognition();

        recognition.lang = "en-US";
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;

        recognition.onstart = () => {

            isListening = true;

            voiceButton.textContent = "🎙 LISTENING...";

            updateVoiceStatus(
                'Say "Blow the candles" when you are ready.'
            );

        };

        recognition.onresult = (event) => {

            const results = event.results;

            for (let i = 0; i < results.length; i++) {

                const transcript = results[i][0].transcript
                    .toLowerCase()
                    .replace(/[.,!?]/g, "")
                    .trim();

                console.log("Recognized speech:", transcript);

                if (
                    transcript.includes("blow the candles") ||
                    transcript.includes("blow out the candles")
                ) {

                    blowCandles();
                    return;

                }

            }

            updateVoiceStatus(
                'Command not recognized. Try saying "Blow the candles".'
            );

        };

        recognition.onerror = (event) => {

            isListening = false;

            voiceButton.textContent = "🎙 TRY VOICE AGAIN";

            if (event.error === "not-allowed") {

                updateVoiceStatus(
                    "Microphone permission denied. Please allow microphone access in your browser settings."
                );

            } else if (event.error === "no-speech") {

                updateVoiceStatus(
                    "No speech detected. Try again or use the manual button."
                );

            } else {

                updateVoiceStatus(
                    "Voice recognition encountered a problem. The manual button is still available."
                );

            }

        };

        recognition.onend = () => {

            isListening = false;

            if (!celebrationStarted) {
                voiceButton.textContent = "🎙 TRY VOICE AGAIN";
            }

        };

        try {

            recognition.start();

        } catch (error) {

            isListening = false;

            voiceButton.textContent = "🎙 TRY VOICE AGAIN";

            updateVoiceStatus(
                "Unable to start the microphone. Please try again."
            );

            console.error("Speech recognition error:", error);

        }

    }

    voiceButton.addEventListener(
        "click",
        startVoiceRecognition
    );

    // =====================================
    // CLEANUP
    // =====================================

    window.addEventListener("pagehide", () => {

        stopVoiceRecognition();

    });

    console.log("Birthday cake experience initialized successfully.");

});
