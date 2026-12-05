
/* =========================================
   BIRTHDAY SURPRISE
   PHASE 03 — CAKE & PANDA
   CINEMATIC BLOWING EXPERIENCE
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

    const candles = Array.from(document.querySelectorAll(".candle"));

    if (!blowButton || !afterWish || !canvas || !ctx || !candles.length) {
        console.error("Cake experience: Required HTML elements are missing.");
        return;
    }

    // =====================================
    // STATE
    // =====================================

    let celebrationStarted = false;
    let particles = [];
    let windAnimation = null;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // =====================================
    // ANIMATION STYLES
    // =====================================

    const animationStyles = document.createElement("style");

    animationStyles.textContent = `
        #panda.panda-preparing {
            animation: pandaPrepare 0.65s ease-in-out forwards;
            transform-origin: center bottom;
        }

        #panda.panda-blowing {
            animation: pandaBlow 1.15s ease-in-out forwards;
            transform-origin: center bottom;
        }

        #panda.panda-celebrating {
            animation: pandaCelebrate 0.75s ease-in-out 2;
            transform-origin: center bottom;
        }

        .panda-head.panda-preparing {
            animation: pandaHeadPrepare 0.65s ease-in-out forwards;
            transform-origin: center bottom;
        }

        .panda-head.panda-blowing {
            animation: pandaHeadBlow 1.15s ease-in-out forwards;
            transform-origin: center bottom;
        }

        .candle .flame {
            transform-origin: center bottom;
            transition:
                opacity 0.25s ease,
                transform 0.25s ease;
        }

        .candle .flame.flame-bending {
            transform: rotate(-28deg) scaleX(0.75);
            filter: brightness(1.4);
        }

        .candle .flame.flame-extinguished {
            opacity: 0 !important;
            transform: translateY(5px) scale(0.1) !important;
        }

        @keyframes pandaPrepare {
            0% { transform: translateY(0) scale(1); }
            55% { transform: translateY(-5px) scale(1.015); }
            100% { transform: translateY(0) scale(1); }
        }

        @keyframes pandaBlow {
            0% { transform: translateX(0) scale(1); }
            25% { transform: translateX(5px) scale(1.02); }
            55% { transform: translateX(12px) scale(1.035); }
            100% { transform: translateX(0) scale(1); }
        }

        @keyframes pandaCelebrate {
            0%, 100% { transform: translateY(0) rotate(0); }
            50% { transform: translateY(-12px) rotate(-3deg); }
        }

        @keyframes pandaHeadPrepare {
            0%, 100% { transform: rotate(0); }
            50% { transform: rotate(5deg) translateY(2px); }
        }

        @keyframes pandaHeadBlow {
            0% { transform: rotate(0) translateX(0); }
            35% { transform: rotate(-9deg) translateX(8px); }
            70% { transform: rotate(-5deg) translateX(5px); }
            100% { transform: rotate(0) translateX(0); }
        }
    `;

    document.head.appendChild(animationStyles);

    // =====================================
    // CANVAS CONFIGURATION
    // =====================================

    let canvasWidth = window.innerWidth;
    let canvasHeight = window.innerHeight;

    function resizeCanvas() {

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;

        canvas.width = canvasWidth * pixelRatio;
        canvas.height = canvasHeight * pixelRatio;

        canvas.style.width = canvasWidth + "px";
        canvas.style.height = canvasHeight + "px";

        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    // The canvas must be above the cake to display the moving air.
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "4";

    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);

    // =====================================
    // PARTICLE COLORS
    // =====================================

    const particleColors = [
        "#f2b9cc",
        "#ffe3ed",
        "#e9c18a",
        "#fff5f8",
        "#d98eaf"
    ];

    // =====================================
    // PARTICLE CLASS
    // =====================================

    class Particle {

        constructor(x, y, type = "sparkle") {

            this.x = x;
            this.y = y;
            this.type = type;

            this.color = particleColors[
                Math.floor(Math.random() * particleColors.length)
            ];

            if (type === "smoke") {

                this.size = Math.random() * 5 + 4;

                this.velocityX = (Math.random() - 0.5) * 1.2;
                this.velocityY = -(Math.random() * 1.5 + 0.7);

                this.life = 100;
                this.opacity = 0.38;

            } else {

                this.size = Math.random() * 3 + 1.5;

                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 3.5 + 0.8;

                this.velocityX = Math.cos(angle) * speed;
                this.velocityY = Math.sin(angle) * speed;

                this.life = 100;
                this.opacity = 1;
            }

            this.decay = Math.random() * 0.7 + 0.45;
        }

        update() {

            this.x += this.velocityX;
            this.y += this.velocityY;

            if (this.type === "smoke") {

                this.velocityX += Math.sin(this.life * 0.08) * 0.012;
                this.velocityY *= 0.99;

                this.size += 0.035;
                this.opacity *= 0.985;

            } else {

                this.velocityX *= 0.985;
                this.velocityY *= 0.985;

                this.velocityY += 0.015;

                this.opacity -= this.decay / 100;
            }

            this.life -= this.decay;
        }

        draw() {

            ctx.save();

            ctx.globalAlpha = Math.max(0, this.opacity);

            if (this.type === "smoke") {

                ctx.fillStyle = "rgba(245, 220, 235, 0.42)";
                ctx.shadowBlur = 15;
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

    // =====================================
    // PARTICLE HELPERS
    // =====================================

    function createBurst(x, y, amount = 50, type = "sparkle") {

        if (reducedMotion) return;

        for (let i = 0; i < amount; i++) {
            particles.push(new Particle(x, y, type));
        }

        if (particles.length > 700) {
            particles.splice(0, particles.length - 700);
        }
    }

    function createSmoke(x, y) {

        if (reducedMotion) return;

        createBurst(x, y, 16, "smoke");
    }

    // =====================================
    // ATMOSPHERE
    // =====================================

    function createAtmosphere() {

        if (reducedMotion) return;

        for (let i = 0; i < 35; i++) {

            const particle = new Particle(
                Math.random() * canvasWidth,
                Math.random() * canvasHeight
            );

            particle.velocityX *= 0.12;
            particle.velocityY = -Math.random() * 0.25;
            particle.size = Math.random() * 2 + 0.7;
            particle.opacity = Math.random() * 0.4;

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

    function getPandaMouthPosition() {

        const mouth = document.querySelector(
            ".panda-mouth, .panda-nose, .panda-face .nose"
        );

        if (mouth) {
            return getElementCenter(mouth);
        }

        if (pandaHead) {

            const rect = pandaHead.getBoundingClientRect();

            return {
                x: rect.left + rect.width * 0.78,
                y: rect.top + rect.height * 0.68
            };
        }

        if (panda) {

            const rect = panda.getBoundingClientRect();

            return {
                x: rect.left + rect.width * 0.8,
                y: rect.top + rect.height * 0.35
            };
        }

        return {
            x: canvasWidth * 0.25,
            y: canvasHeight * 0.5
        };
    }

    function getFlamePosition(candle) {

        const flame = candle.querySelector(".flame");

        if (!flame) return null;

        return getElementCenter(flame);
    }

    // =====================================
    // WIND ANIMATION
    // =====================================

    function drawWindRibbon(start, end, progress, offset, time) {

        if (progress <= 0) return;

        const currentX = start.x + (end.x - start.x) * progress;
        const currentY = start.y + (end.y - start.y) * progress;

        const wave = Math.sin(time * 0.012 + offset) * 15;

        const controlX =
            start.x + (currentX - start.x) * 0.52;

        const controlY =
            start.y + (currentY - start.y) * 0.48 + wave;

        ctx.save();

        ctx.globalAlpha = (1 - progress * 0.55) * 0.65;

        ctx.beginPath();

        ctx.moveTo(start.x, start.y);

        ctx.quadraticCurveTo(
            controlX,
            controlY,
            currentX,
            currentY
        );

        const gradient = ctx.createLinearGradient(
            start.x,
            start.y,
            currentX,
            currentY
        );

        gradient.addColorStop(0, "rgba(255,255,255,0.05)");
        gradient.addColorStop(0.45, "rgba(255,235,245,0.8)");
        gradient.addColorStop(1, "rgba(255,255,255,0.9)");

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 5 + Math.sin(time * 0.01 + offset) * 1.5;
        ctx.lineCap = "round";

        ctx.shadowBlur = 18;
        ctx.shadowColor = "#ffd9e8";

        ctx.stroke();

        // A thinner highlight creates a soft airflow appearance.
        ctx.beginPath();

        ctx.moveTo(start.x, start.y - 4);

        ctx.quadraticCurveTo(
            controlX,
            controlY - 7,
            currentX,
            currentY - 4
        );

        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
    }

    function drawWind(start, targets, elapsed, time) {

        targets.forEach((target, index) => {

            const delay = index * 170;
            const duration = 520;

            const rawProgress = (elapsed - delay) / duration;

            if (rawProgress <= 0 || rawProgress >= 1) return;

            const progress = 1 - Math.pow(1 - rawProgress, 2);

            drawWindRibbon(
                start,
                target,
                progress,
                index * 1.7,
                time
            );

            // Small glowing air particles travel with the wind.
            if (!reducedMotion && Math.random() > 0.48) {

                const x = start.x + (target.x - start.x) * progress;
                const y = start.y + (target.y - start.y) * progress;

                particles.push(
                    new Particle(x, y, "sparkle")
                );

                if (particles.length > 700) {
                    particles.shift();
                }
            }
        });
    }

    // =====================================
    // CANDLE EXTINGUISHING
    // =====================================

    function extinguishCandle(candle) {

        const flame = candle.querySelector(".flame");

        if (!flame || flame.classList.contains("flame-extinguished")) {
            return;
        }

        const position = getFlamePosition(candle);

        flame.classList.remove("flame-bending");
        flame.classList.add("flame-extinguished");

        if (position) {

            createSmoke(position.x, position.y);

            createBurst(
                position.x,
                position.y,
                8,
                "sparkle"
            );
        }
    }

    function bendCandleFlame(candle) {

        const flame = candle.querySelector(".flame");

        if (!flame || flame.classList.contains("flame-extinguished")) {
            return;
        }

        flame.classList.add("flame-bending");
    }

    // =====================================
    // PANDA ANIMATIONS
    // =====================================

    function setPandaState(state) {

        if (panda) {

            panda.classList.remove(
                "panda-preparing",
                "panda-blowing",
                "panda-celebrating"
            );

            if (state) {
                panda.classList.add("panda-" + state);
            }
        }

        if (pandaHead) {

            pandaHead.classList.remove(
                "panda-preparing",
                "panda-blowing"
            );

            if (state === "preparing" || state === "blowing") {
                pandaHead.classList.add("panda-" + state);
            }

            if (state === "celebrating") {
                pandaHead.classList.add("panda-happy");
            }
        }
    }

    // =====================================
    // CELEBRATION
    // =====================================

    function pandaCelebration() {

        setPandaState("celebrating");

        if (pandaCaption) {
            pandaCaption.textContent = "You did it! Happy Birthday! ♡";
        }

        if (panda) {

            const position = getElementCenter(panda);

            createBurst(
                position.x,
                position.y,
                75,
                "sparkle"
            );
        }
    }

    // =====================================
    // MAIN BLOW SEQUENCE
    // =====================================

    function blowCandles() {

        if (celebrationStarted) return;

        celebrationStarted = true;

        blowButton.disabled = true;

        body.classList.add("blown");

        stopVoiceRecognition();

        if (voiceButton) {
            voiceButton.disabled = true;
        }

        if (blowInstruction) {
            blowInstruction.textContent = "Watch the birthday magic... ♡";
        }

        if (pandaCaption) {
            pandaCaption.textContent = "Take a deep breath...";
        }

        // Sort candles from left to right.
        const sortedCandles = [...candles].sort((a, b) => {
            return (
                getElementCenter(a).x -
                getElementCenter(b).x
            );
        });

        // ---------------------------------
        // STEP 1: PANDA PREPARES
        // ---------------------------------

        setPandaState("preparing");

        setTimeout(() => {

            if (pandaCaption) {
                pandaCaption.textContent = "Here comes a little birthday breeze...";
            }

            // ---------------------------------
            // STEP 2: PANDA BLOWS
            // ---------------------------------

            setPandaState("blowing");

            const start = getPandaMouthPosition();

            const targets = sortedCandles
                .map(candle => getFlamePosition(candle))
                .filter(Boolean);

            if (reducedMotion) {

                sortedCandles.forEach((candle, index) => {
                    setTimeout(() => extinguishCandle(candle), index * 150);
                });

                setTimeout(finishCelebration, 900);

                return;
            }

            // ---------------------------------
            // STEP 3: WIND TRAVELS TO CANDLES
            // ---------------------------------

            const startTime = performance.now();

            const totalDuration =
                520 + Math.max(0, sortedCandles.length - 1) * 170;

            let extinguished = new Set();

            function animateWind(time) {

                if (!celebrationStarted) return;

                const elapsed = time - startTime;

                ctx.clearRect(
                    0,
                    0,
                    canvasWidth,
                    canvasHeight
                );

                drawWind(
                    start,
                    targets,
                    elapsed,
                    time
                );

                // Each candle reacts as the wind reaches it.
                sortedCandles.forEach((candle, index) => {

                    const bendTime = index * 170 + 260;
                    const extinguishTime = index * 170 + 490;

                    if (
                        elapsed >= bendTime &&
                        !extinguished.has("b" + index)
                    ) {

                        bendCandleFlame(candle);

                        extinguished.add("b" + index);
                    }

                    if (
                        elapsed >= extinguishTime &&
                        !extinguished.has("e" + index)
                    ) {

                        extinguishCandle(candle);

                        extinguished.add("e" + index);
                    }
                });

                if (elapsed < totalDuration + 120) {

                    windAnimation = requestAnimationFrame(animateWind);

                } else {

                    windAnimation = null;

                    finishCelebration();
                }
            }

            windAnimation = requestAnimationFrame(animateWind);

        }, 650);
    }

    // =====================================
    // FINISH CELEBRATION
    // =====================================

    function finishCelebration() {

        if (blowInstruction) {
            blowInstruction.textContent = "What a beautiful birthday! ♡";
        }

        if (pandaCaption) {
            pandaCaption.textContent = "You deserve all the happiness! ♡";
        }

        // Reveal the final birthday wish.
        afterWish.classList.add("show");

        pandaCelebration();

        // Final magical burst.
        createBurst(
            canvasWidth / 2,
            canvasHeight * 0.45,
            120,
            "sparkle"
        );

        // A second celebration burst.
        setTimeout(() => {

            createBurst(
                canvasWidth * 0.3,
                canvasHeight * 0.4,
                45,
                "sparkle"
            );

            createBurst(
                canvasWidth * 0.7,
                canvasHeight * 0.4,
                45,
                "sparkle"
            );

        }, 350);
    }

    blowButton.addEventListener("click", blowCandles);

    // =====================================
    // PARTICLE RENDER LOOP
    // =====================================

    function animateParticles() {

        // The wind animation draws its own frame.
        // This loop handles the floating particles.
        particles = particles.filter(particle => particle.life > 0);

        particles.forEach(particle => {
            particle.update();
        });

        if (!windAnimation) {

            ctx.clearRect(
                0,
                0,
                canvasWidth,
                canvasHeight
            );

        }

        particles.forEach(particle => {
            particle.draw();
        });

        requestAnimationFrame(animateParticles);
    }

    animateParticles();

    // =====================================
    // VOICE RECOGNITION
    // =====================================

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    let recognition = null;
    let isListening = false;

    // Create voice command button.
    const voiceButton = document.createElement("button");

    voiceButton.type = "button";
    voiceButton.id = "voiceBlowButton";
    voiceButton.className = "voice-blow-button";
    voiceButton.textContent = "🎙 ACTIVATE VOICE COMMAND";

    blowButton.insertAdjacentElement(
        "afterend",
        voiceButton
    );

    const voiceStatus = document.createElement("p");

    voiceStatus.className = "voice-status";
    voiceStatus.setAttribute("aria-live", "polite");

    voiceButton.insertAdjacentElement(
        "afterend",
        voiceStatus
    );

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

        if (voiceButton) {
            voiceButton.textContent = "🎙 VOICE COMMAND";
        }
    }

    function startVoiceRecognition() {

        if (celebrationStarted) return;

        if (!SpeechRecognition) {

            updateVoiceStatus(
                "Voice recognition is not supported in this browser. Please use the manual button."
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

        if (windAnimation) {
            cancelAnimationFrame(windAnimation);
        }
    });

    console.log(
        "Birthday cake experience initialized successfully."
    );

});
