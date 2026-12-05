
/* =========================================
   BIRTHDAY SURPRISE
   PHASE 01 + PHASE 02
   VOICE ACTIVATION + CINEMATIC PARTICLES
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const canvas = document.getElementById("particleCanvas");
    const birthdayMessage = document.getElementById("birthdayMessage");
    const liveStatus = document.getElementById("liveStatus");

    if (!canvas || !birthdayMessage) {
        console.error("Birthday experience elements are missing.");
        return;
    }

    const ctx = canvas.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;

    let particles = [];
    let celebrating = false;
    let activated = false;
    let recognition = null;
    let restartTimer = null;
    let fallbackButton = null;

    const COLORS = [
        "#f2b9cc",
        "#ffe3ed",
        "#e9c18a",
        "#f7d9b5",
        "#ffffff",
        "#d989ad",
        "#c77a9c"
    ];

    /* =====================================
       CANVAS SETUP
    ===================================== */

    function resizeCanvas() {

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resizeCanvas);

    resizeCanvas();

    /* =====================================
       PARTICLE CLASS
    ===================================== */

    class Particle {

        constructor(x, y, angle, speed, delay = 0) {

            this.x = x;
            this.y = y;

            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;

            this.size = Math.random() * 2.8 + 0.6;

            this.color = COLORS[
                Math.floor(Math.random() * COLORS.length)
            ];

            this.life = 0;
            this.maxLife = Math.random() * 110 + 100;

            this.gravity = Math.random() * 0.012 + 0.004;
            this.friction = 0.986;

            this.alpha = 1;
            this.delay = delay;

            this.twinkle = Math.random() * 0.08;
            this.phase = Math.random() * Math.PI * 2;
        }

        update() {

            if (this.delay > 0) {
                this.delay--;
                return;
            }

            this.life++;

            this.vx *= this.friction;
            this.vy *= this.friction;

            this.vy += this.gravity;

            this.x += this.vx;
            this.y += this.vy;

            this.alpha = Math.max(
                0,
                1 - this.life / this.maxLife
            );
        }

        draw() {

            if (this.delay > 0 || this.alpha <= 0) return;

            const pulse =
                0.75 +
                Math.sin(
                    this.life * this.twinkle + this.phase
                ) * 0.25;

            ctx.save();

            ctx.globalAlpha = this.alpha * pulse;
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

        isDead() {
            return this.life >= this.maxLife;
        }
    }

    /* =====================================
       PARTICLE BURST
    ===================================== */

    function createParticleBurst(x, y, amount, radius = 1) {

        for (let i = 0; i < amount; i++) {

            const angle =
                (Math.PI * 2 * i) / amount +
                (Math.random() - 0.5) * 0.3;

            const speed =
                (Math.random() * 5 + 1.5) * radius;

            const delay = Math.random() * 18;

            particles.push(
                new Particle(
                    x,
                    y,
                    angle,
                    speed,
                    delay
                )
            );
        }
    }

    /* =====================================
       CINEMATIC CELEBRATION
    ===================================== */

    function startParticleCelebration() {

        const centerX = width / 2;
        const centerY = height / 2;

        createParticleBurst(
            centerX,
            centerY,
            260,
            1.8
        );

        setTimeout(() => {

            createParticleBurst(
                centerX - width * 0.22,
                centerY + 20,
                130,
                1.2
            );

            createParticleBurst(
                centerX + width * 0.22,
                centerY - 20,
                130,
                1.2
            );

        }, 350);

        setTimeout(() => {

            createParticleBurst(
                centerX,
                centerY - height * 0.22,
                180,
                1.5
            );

        }, 700);

        setTimeout(() => {

            createParticleBurst(
                centerX,
                centerY,
                300,
                1.1
            );

        }, 1200);
    }

    /* =====================================
       AMBIENT PARTICLES
    ===================================== */

    function createAmbientParticles() {

        if (!celebrating) return;

        if (Math.random() < 0.22) {

            const x = Math.random() * width;
            const y = height + 5;

            const particle = new Particle(
                x,
                y,
                -Math.PI / 2 + (Math.random() - 0.5),
                Math.random() * 1.2 + 0.3
            );

            particle.maxLife = 180;
            particle.size = Math.random() * 2 + 0.5;

            particles.push(particle);
        }
    }

    /* =====================================
       FLOATING PETALS
    ===================================== */

    class Petal {

        constructor() {

            this.x = Math.random() * width;
            this.y = height + Math.random() * 100;

            this.size = Math.random() * 7 + 4;

            this.speedY = Math.random() * 0.8 + 0.35;
            this.speedX = Math.random() * 0.6 - 0.3;

            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = Math.random() * 0.015 - 0.0075;

            this.alpha = Math.random() * 0.35 + 0.25;

            this.sway = Math.random() * 2;
            this.phase = Math.random() * Math.PI * 2;
        }

        update() {

            this.y -= this.speedY;

            this.x +=
                this.speedX +
                Math.sin(this.phase) * this.sway * 0.1;

            this.phase += 0.015;
            this.rotation += this.rotationSpeed;

            if (this.y < -20) {
                this.reset();
            }
        }

        draw() {

            ctx.save();

            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);

            ctx.globalAlpha = this.alpha;

            ctx.fillStyle = Math.random() > 0.5
                ? "#e9a5bf"
                : "#f2c6d7";

            ctx.beginPath();

            ctx.ellipse(
                0,
                0,
                this.size * 0.55,
                this.size,
                0,
                0,
                Math.PI * 2
            );

            ctx.fill();

            ctx.restore();
        }

        reset() {

            this.x = Math.random() * width;
            this.y = height + 30;
        }
    }

    const petals = [];

    for (let i = 0; i < 24; i++) {
        petals.push(new Petal());
    }

    /* =====================================
       ANIMATION LOOP
    ===================================== */

    function animateParticles() {

        ctx.clearRect(0, 0, width, height);

        createAmbientParticles();

        for (let i = particles.length - 1; i >= 0; i--) {

            const particle = particles[i];

            particle.update();
            particle.draw();

            if (particle.isDead()) {
                particles.splice(i, 1);
            }
        }

        if (celebrating) {

            for (const petal of petals) {
                petal.update();
                petal.draw();
            }
        }

        requestAnimationFrame(animateParticles);
    }

    animateParticles();

    /* =====================================
       REMOVE FALLBACK BUTTON
    ===================================== */

    function removeFallbackButton() {

        if (fallbackButton) {

            fallbackButton.remove();
            fallbackButton = null;
        }
    }

    /* =====================================
       FALLBACK BUTTON
    ===================================== */

    function showFallbackButton(message) {

        if (celebrating || fallbackButton) return;

        fallbackButton = document.createElement("button");

        fallbackButton.type = "button";
        fallbackButton.textContent = "START CELEBRATION";

        Object.assign(fallbackButton.style, {

            position: "fixed",
            bottom: "35px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: "100",

            padding: "14px 25px",

            border: "1px solid rgba(233,193,138,0.8)",
            borderRadius: "40px",

            background: "rgba(35,15,29,0.9)",
            color: "#ffe3ed",

            fontFamily: "DM Sans, sans-serif",
            fontSize: "11px",
            letterSpacing: "2px",

            cursor: "pointer",

            boxShadow: "0 0 25px rgba(233,193,138,0.12)",
            backdropFilter: "blur(12px)"
        });

        fallbackButton.addEventListener(
            "click",
            startCelebration
        );

        document.body.appendChild(fallbackButton);

        if (liveStatus) {
            liveStatus.textContent = message;
        }
    }

    /* =====================================
       CELEBRATION TRIGGER
    ===================================== */

    function startCelebration() {

        if (celebrating) return;

        celebrating = true;

        document.body.classList.add("celebrating");

        if (liveStatus) {
            liveStatus.textContent =
                "Happy Birthday! The celebration has started.";
        }

        removeFallbackButton();

        if (recognition) {

            try {
                recognition.stop();
            } catch (error) {
                // Recognition may already be stopped.
            }
        }

        if (restartTimer) {
            clearTimeout(restartTimer);
        }

        startParticleCelebration();
    }

    /* =====================================
       VOICE RECOGNITION
    ===================================== */

    function setupVoiceRecognition() {

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {

            showFallbackButton(
                "Voice recognition is not supported. Use the button to continue."
            );

            return;
        }

        recognition = new SpeechRecognition();

        recognition.lang = "en-US";
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;

        recognition.onresult = function (event) {

            for (
                let i = event.resultIndex;
                i < event.results.length;
                i++
            ) {

                if (!event.results[i].isFinal) continue;

                const transcript = event.results[i][0]
                    .transcript
                    .toLowerCase()
                    .replace(/[.,!?]/g, " ")
                    .trim();

                console.log("Voice detected:", transcript);

                if (/\bhappy birthday\b/.test(transcript)) {

                    startCelebration();
                    return;
                }
            }
        };

        recognition.onerror = function (event) {

            console.warn(
                "Speech recognition error:",
                event.error
            );

            if (
                event.error === "not-allowed" ||
                event.error === "service-not-allowed" ||
                event.error === "audio-capture" ||
                event.error === "network"
            ) {

                showFallbackButton(
                    "Microphone unavailable. Use the button to continue."
                );
            }
        };

        recognition.onend = function () {

            if (!activated || celebrating) return;

            if (restartTimer) {
                clearTimeout(restartTimer);
            }

            restartTimer = setTimeout(() => {

                if (!activated || celebrating) return;

                try {
                    recognition.start();
                } catch (error) {
                    console.log(
                        "Recognition restart skipped:",
                        error.message
                    );
                }

            }, 800);
        };

        try {

            recognition.start();

        } catch (error) {

            console.warn(
                "Microphone could not start:",
                error
            );

            showFallbackButton(
                "Microphone permission is unavailable. Use the button to continue."
            );
        }
    }

    /* =====================================
       FIRST USER INTERACTION
    ===================================== */

    function activateExperience() {

        if (activated || celebrating) return;

        activated = true;

        setupVoiceRecognition();
    }

    document.addEventListener(
        "pointerdown",
        activateExperience,
        { once: true }
    );

    /* =====================================
       KEYBOARD FALLBACK
    ===================================== */

    document.addEventListener("keydown", function (event) {

        if (
            !celebrating &&
            event.key === "Enter" &&
            fallbackButton
        ) {
            startCelebration();
        }
    });

    /* =====================================
       PAGE CLEANUP
    ===================================== */

    window.addEventListener("pagehide", () => {

        if (restartTimer) {
            clearTimeout(restartTimer);
        }

        if (recognition) {

            try {
                recognition.stop();
            } catch (error) {
                // Safe cleanup.
            }
        }
    });

    console.log("Birthday Surprise Experience Ready.");

});
