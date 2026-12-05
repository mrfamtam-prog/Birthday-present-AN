
/* =========================================
   BIRTHDAY SURPRISE
   PHASE 01 + PHASE 02
   VOICE + MANUAL ENTRY + CINEMATIC PARTICLES
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const canvas = document.getElementById("particleCanvas");
    const ctx = canvas.getContext("2d");

    const birthdayMessage = document.getElementById("birthdayMessage");
    const liveStatus = document.getElementById("liveStatus");

    let width = window.innerWidth;
    let height = window.innerHeight;

    let particles = [];
    let celebrating = false;
    let activated = false;
    let recognition = null;
    let restartTimer = null;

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
                Math.sin(this.life * this.twinkle + this.phase) * 0.25;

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
                new Particle(x, y, angle, speed, delay)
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

        if (celebrating && Math.random() < 0.22) {

            const particle = new Particle(
                Math.random() * width,
                height + 5,
                -Math.PI / 2 + (Math.random() - 0.5),
                Math.random() * 1.2 + 0.3
            );

            particle.maxLife = 180;
            particle.size = Math.random() * 2 + 0.5;

            particles.push(particle);
        }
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

        requestAnimationFrame(animateParticles);
    }

    animateParticles();

    /* =====================================
       REMOVE ENTRY OPTIONS
    ===================================== */

    function removeEntryOptions() {

        const entryOptions =
            document.getElementById("entryOptions");

        if (entryOptions) {
            entryOptions.remove();
        }
    }

    /* =====================================
       START CELEBRATION
    ===================================== */

    function startCelebration() {

        if (celebrating) return;

        celebrating = true;

        document.body.classList.add("celebrating");

        liveStatus.textContent =
            "Happy Birthday! The celebration has started.";

        removeEntryOptions();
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
       ENTRY BUTTONS
    ===================================== */

    const entryOptions = document.createElement("div");

    entryOptions.id = "entryOptions";

    Object.assign(entryOptions.style, {
        position: "fixed",
        left: "50%",
        bottom: "12%",
        transform: "translateX(-50%)",
        width: "min(90%, 360px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "15px",
        zIndex: "200",
        textAlign: "center"
    });

    const voiceEntryButton = document.createElement("button");

    voiceEntryButton.type = "button";
    voiceEntryButton.textContent = "🎙 TAP TO SPEAK";

    const manualEntryButton = document.createElement("button");

    manualEntryButton.type = "button";
    manualEntryButton.textContent =
        "EXPLORE WITHOUT MICROPHONE";

    function styleEntryButton(button, primary = false) {

        Object.assign(button.style, {
            width: "100%",
            padding: "15px 20px",
            border: primary
                ? "1px solid rgba(233,193,138,.8)"
                : "1px solid rgba(242,185,204,.5)",
            borderRadius: "40px",
            background: primary
                ? "rgba(55,25,43,.88)"
                : "rgba(20,12,20,.75)",
            color: primary ? "#ffe3ed" : "#f2b9cc",
            fontFamily: "DM Sans, sans-serif",
            fontSize: "11px",
            fontWeight: "500",
            letterSpacing: "2px",
            cursor: "pointer",
            backdropFilter: "blur(12px)",
            boxShadow: primary
                ? "0 0 25px rgba(233,193,138,.15)"
                : "0 0 20px rgba(242,185,204,.08)",
            transition: "all .3s ease"
        });

        button.addEventListener("mouseenter", () => {
            button.style.transform = "translateY(-2px)";
        });

        button.addEventListener("mouseleave", () => {
            button.style.transform = "translateY(0)";
        });
    }

    styleEntryButton(voiceEntryButton, true);
    styleEntryButton(manualEntryButton, false);

    const entryHint = document.createElement("p");

    entryHint.textContent =
        "Choose how you would like to begin";

    Object.assign(entryHint.style, {
        color: "rgba(255,227,237,.55)",
        fontFamily: "DM Sans, sans-serif",
        fontSize: "10px",
        letterSpacing: "1.5px",
        margin: "0 0 5px"
    });

    entryOptions.appendChild(entryHint);
    entryOptions.appendChild(voiceEntryButton);
    entryOptions.appendChild(manualEntryButton);

    document.body.appendChild(entryOptions);

    /* =====================================
       MANUAL ENTRY — NO MICROPHONE
    ===================================== */

    manualEntryButton.addEventListener("click", () => {

        // Directly starts the celebration.
        // Does not request microphone permission.
        startCelebration();
    });

    /* =====================================
       VOICE ENTRY
    ===================================== */

    function setupVoiceRecognition() {

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {

            showFallbackButton(
                "Voice recognition is not supported. Use the manual button."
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
                    "Voice recognition is unavailable. Use the button to continue."
                );
            }
        };

        recognition.onend = function () {

            if (!activated || celebrating) return;

            restartTimer = setTimeout(() => {

                try {
                    recognition.start();
                } catch (error) {
                    console.log(
                        "Recognition restart skipped:",
                        error.message
                    );
                }

            }, 700);
        };

        try {

            recognition.start();

        } catch (error) {

            console.warn(
                "Microphone could not start:",
                error
            );

            showFallbackButton(
                "Microphone unavailable. Use the button to continue."
            );
        }
    }

    voiceEntryButton.addEventListener("click", () => {

        if (activated || celebrating) return;

        activated = true;

        voiceEntryButton.disabled = true;
        voiceEntryButton.textContent = "🎙 LISTENING...";

        setupVoiceRecognition();
    });

    /* =====================================
       FALLBACK BUTTON
    ===================================== */

    let fallbackButton = null;

    function showFallbackButton(message) {

        if (celebrating || fallbackButton) return;

        fallbackButton = document.createElement("button");

        fallbackButton.textContent = "START CELEBRATION";

        Object.assign(fallbackButton.style, {
            position: "fixed",
            bottom: "35px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: "250",
            padding: "14px 25px",
            border: "1px solid rgba(233,193,138,.8)",
            borderRadius: "40px",
            background: "rgba(35,15,29,.9)",
            color: "#ffe3ed",
            fontFamily: "DM Sans, sans-serif",
            fontSize: "11px",
            letterSpacing: "2px",
            cursor: "pointer",
            backdropFilter: "blur(12px)"
        });

        fallbackButton.addEventListener(
            "click",
            startCelebration
        );

        document.body.appendChild(fallbackButton);

        liveStatus.textContent = message;
    }

    function removeFallbackButton() {

        if (fallbackButton) {
            fallbackButton.remove();
            fallbackButton = null;
        }
    }

    /* =====================================
       KEYBOARD BACKUP
    ===================================== */

    document.addEventListener("keydown", event => {

        if (
            !celebrating &&
            event.key === "Enter"
        ) {
            startCelebration();
        }
    });

    /* =====================================
       CLEANUP
    ===================================== */

    window.addEventListener("pagehide", () => {

        if (restartTimer) {
            clearTimeout(restartTimer);
        }

        if (recognition) {

            try {
                recognition.abort();
            } catch (error) {
                // Safe cleanup.
            }
        }
    });

    console.log("Birthday Surprise Experience Ready.");

});
