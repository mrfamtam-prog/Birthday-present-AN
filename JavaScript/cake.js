
/* =========================================
   BIRTHDAY SURPRISE
   PHASE 03 — CINEMATIC CAKE EXPERIENCE
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const body = document.body;

    const canvas = document.getElementById("cakeParticles");
    const ctx = canvas?.getContext("2d");

    const blowButton = document.getElementById("blowCandles");
    const instruction = document.getElementById("blowInstruction");
    const afterWish = document.getElementById("afterWish");

    const panda = document.getElementById("panda");
    const pandaArea = document.querySelector(".panda-area");
    const pandaHead = document.querySelector(".panda-head");
    const pandaCaption = document.getElementById("pandaCaption");

    const candles = [...document.querySelectorAll(".candle")];

    if (!canvas || !ctx || !blowButton || !afterWish ||
        !panda || !pandaArea || !candles.length) {
        console.error("Cake experience: Required elements are missing.");
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let started = false;
    let particles = [];
    let windFrame = null;
    let particleFrame = null;
    let recognition = null;
    let listening = false;

    let width = window.innerWidth;
    let height = window.innerHeight;

    /* =====================================
       CANVAS
    ===================================== */

    function resizeCanvas() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = width * ratio;
        canvas.height = height * ratio;

        canvas.style.width = width + "px";
        canvas.style.height = height + "px";

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "4";

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    /* =====================================
       PARTICLES
    ===================================== */

    const colors = [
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
            this.life = 100;

            this.color = colors[
                Math.floor(Math.random() * colors.length)
            ];

            if (type === "smoke") {
                this.size = Math.random() * 5 + 4;
                this.vx = (Math.random() - .5) * .8;
                this.vy = -(Math.random() * 1.3 + .6);
                this.opacity = .34;
            } else {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 3 + .8;

                this.size = Math.random() * 3 + 1.5;
                this.vx = Math.cos(angle) * speed;
                this.vy = Math.sin(angle) * speed;
                this.opacity = 1;
            }

            this.decay = Math.random() * .6 + .45;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.type === "smoke") {
                this.vx += Math.sin(this.life * .07) * .01;
                this.vy *= .99;
                this.size += .04;
                this.opacity *= .985;
            } else {
                this.vx *= .985;
                this.vy *= .985;
                this.vy += .012;
                this.opacity -= this.decay / 100;
            }

            this.life -= this.decay;
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.opacity);

            if (this.type === "smoke") {
                ctx.fillStyle = "rgba(255,235,245,.4)";
                ctx.shadowColor = "#f2b9cc";
                ctx.shadowBlur = 15;
            } else {
                ctx.fillStyle = this.color;
                ctx.shadowColor = this.color;
                ctx.shadowBlur = 12;
            }

            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    function burst(x, y, amount = 35, type = "sparkle") {
        if (reducedMotion) return;

        for (let i = 0; i < amount; i++) {
            particles.push(new Particle(x, y, type));
        }

        if (particles.length > 650) {
            particles.splice(0, particles.length - 650);
        }
    }

    function centerOf(element) {
        const rect = element.getBoundingClientRect();

        return {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };
    }

    function mouthPosition() {
        const mouth = document.querySelector(".panda-mouth");

        if (mouth) return centerOf(mouth);

        const rect = pandaHead.getBoundingClientRect();

        return {
            x: rect.left + rect.width * .8,
            y: rect.top + rect.height * .7
        };
    }

    function flamePosition(candle) {
        const flame = candle.querySelector(".flame");
        return flame ? centerOf(flame) : null;
    }

    /* =====================================
       PARTICLE RENDER LOOP
    ===================================== */

    function renderParticles() {
        ctx.clearRect(0, 0, width, height);

        particles = particles.filter(p => p.life > 0);

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        particleFrame = requestAnimationFrame(renderParticles);
    }

    for (let i = 0; i < 28; i++) {
        const p = new Particle(
            Math.random() * width,
            Math.random() * height
        );

        p.vx *= .1;
        p.vy = -Math.random() * .2;
        p.opacity = Math.random() * .35;
        p.size = Math.random() * 2 + .5;

        particles.push(p);
    }

    renderParticles();

    /* =====================================
       PANDA STATES
    ===================================== */

    function clearPandaStates() {
        pandaArea.classList.remove(
            "panda-approaching",
            "panda-at-cake",
            "panda-blowing",
            "panda-celebrating"
        );

        panda.classList.remove(
            "panda-preparing",
            "panda-blowing",
            "panda-celebrating"
        );

        pandaHead.classList.remove(
            "panda-preparing",
            "panda-blowing",
            "panda-happy"
        );
    }

    function setCaption(text) {
        if (pandaCaption) pandaCaption.textContent = text;
    }

    /* =====================================
       WIND EFFECT
    ===================================== */

    function drawWindRibbon(start, end, progress, index, time) {
        const x = start.x + (end.x - start.x) * progress;
        const y = start.y + (end.y - start.y) * progress;

        const wave = Math.sin(time * .014 + index) * 12;

        const controlX = start.x + (x - start.x) * .5;
        const controlY = start.y + (y - start.y) * .5 + wave;

        ctx.save();

        ctx.globalAlpha = .7 * (1 - progress * .4);

        const gradient = ctx.createLinearGradient(
            start.x, start.y, x, y
        );

        gradient.addColorStop(0, "rgba(255,255,255,.05)");
        gradient.addColorStop(.5, "rgba(255,225,239,.85)");
        gradient.addColorStop(1, "rgba(255,255,255,.9)");

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);

        ctx.quadraticCurveTo(
            controlX,
            controlY,
            x,
            y
        );

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.shadowBlur = 18;
        ctx.shadowColor = "#ffd9e8";
        ctx.stroke();

        ctx.restore();

        if (Math.random() > .7) {
            burst(x, y, 1);
        }
    }

    /* =====================================
       EXTINGUISH CANDLES
    ===================================== */

    function bendFlame(candle) {
        const flame = candle.querySelector(".flame");

        if (!flame) return;

        flame.classList.add("flame-bending");
    }

    function extinguishCandle(candle) {
        const flame = candle.querySelector(".flame");

        if (!flame || flame.classList.contains("flame-extinguished")) {
            return;
        }

        const position = flamePosition(candle);

        flame.classList.remove("flame-bending");
        flame.classList.add("flame-extinguished");

        if (position) {
            burst(position.x, position.y, 12, "smoke");
            burst(position.x, position.y, 9, "sparkle");
        }
    }

    /* =====================================
       CELEBRATION FINISH
    ===================================== */

    function finishCelebration() {
        if (instruction) {
            instruction.textContent = "What a beautiful birthday! ♡";
        }

        setCaption("You deserve all the happiness! ♡");

        pandaArea.classList.remove("panda-blowing");
        pandaArea.classList.add("panda-celebrating");

        panda.classList.add("panda-celebrating");
        pandaHead.classList.add("panda-happy");

        afterWish.classList.add("show");

        const pandaPosition = centerOf(panda);
        burst(pandaPosition.x, pandaPosition.y, 65);

        burst(width / 2, height * .43, 100);

        setTimeout(() => {
            burst(width * .28, height * .4, 40);
            burst(width * .72, height * .4, 40);
        }, 400);
    }

    /* =====================================
       MAIN SEQUENCE
    ===================================== */

    function blowCandles() {
        if (started) return;

        started = true;
        blowButton.disabled = true;

        stopVoiceRecognition();

        if (voiceButton) voiceButton.disabled = true;

        if (instruction) {
            instruction.textContent = "A little birthday magic is beginning...";
        }

        /* Step 1: Panda prepares to move */
        clearPandaStates();

        setCaption("Wait... let me come closer! ♡");

        panda.classList.add("panda-preparing");

        setTimeout(() => {

            /* Step 2: Panda walks towards the cake */
            panda.classList.remove("panda-preparing");
            pandaArea.classList.add("panda-approaching");

            setCaption("Let me get closer to the candles...");

            setTimeout(() => {

                /* Step 3: Panda reaches the cake */
                pandaArea.classList.remove("panda-approaching");
                pandaArea.classList.add("panda-at-cake");

                setCaption("Ready? Here comes a big birthday wish!");

                setTimeout(() => {

                    /* Step 4: Panda leans forward and blows */
                    pandaArea.classList.add("panda-blowing");
                    panda.classList.add("panda-blowing");
                    pandaHead.classList.add("panda-blowing");

                    setCaption("Foooooo...! ♡");

                    if (instruction) {
                        instruction.textContent = "Make a wish... ♡";
                    }

                    const orderedCandles = [...candles].sort(
                        (a, b) => centerOf(a).x - centerOf(b).x
                    );

                    const targets = orderedCandles
                        .map(flamePosition)
                        .filter(Boolean);

                    const start = mouthPosition();

                    if (reducedMotion) {
                        orderedCandles.forEach((candle, index) => {
                            setTimeout(
                                () => extinguishCandle(candle),
                                index * 180
                            );
                        });

                        setTimeout(finishCelebration, 1200);
                        return;
                    }

                    /* Step 5: Wind travels from panda to candles */
                    const startTime = performance.now();
                    const candleDelay = 190;
                    const travelTime = 550;
                    const totalTime =
                        travelTime + (orderedCandles.length - 1) * candleDelay + 250;

                    const extinguished = new Set();

                    function animateWind(time) {
                        const elapsed = time - startTime;

                        ctx.clearRect(0, 0, width, height);

                        targets.forEach((target, index) => {
                            const localTime = elapsed - index * candleDelay;
                            const progress = Math.min(
                                1,
                                Math.max(0, localTime / travelTime)
                            );

                            if (progress > 0 && progress < 1) {
                                drawWindRibbon(
                                    start,
                                    target,
                                    progress,
                                    index,
                                    time
                                );
                            }

                            if (localTime >= 300 && !extinguished.has("bend" + index)) {
                                bendFlame(orderedCandles[index]);
                                extinguished.add("bend" + index);
                            }

                            if (localTime >= 520 && !extinguished.has("out" + index)) {
                                extinguishCandle(orderedCandles[index]);
                                extinguished.add("out" + index);
                            }
                        });

                        if (elapsed < totalTime) {
                            windFrame = requestAnimationFrame(animateWind);
                        } else {
                            windFrame = null;
                            finishCelebration();
                        }
                    }

                    windFrame = requestAnimationFrame(animateWind);

                }, 650);

            }, 1100);

        }, 350);
    }

    blowButton.addEventListener("click", blowCandles);

    /* =====================================
       VOICE COMMAND
    ===================================== */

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

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    function stopVoiceRecognition() {
        if (recognition && listening) {
            listening = false;

            try {
                recognition.stop();
            } catch (error) {
                console.warn("Could not stop voice recognition:", error);
            }
        }

        if (voiceButton) {
            voiceButton.textContent = "🎙 VOICE COMMAND";
        }
    }

    function startVoiceRecognition() {
        if (started || listening) return;

        if (!SpeechRecognition) {
            voiceStatus.textContent =
                "Voice recognition is unavailable in this browser. Please use the manual button.";
            return;
        }

        recognition = new SpeechRecognition();

        recognition.lang = "en-US";
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;

        recognition.onstart = () => {
            listening = true;
            voiceButton.textContent = "🎙 LISTENING...";
            voiceStatus.textContent =
                'Say "Blow the candles" when you are ready.';
        };

        recognition.onresult = event => {
            const transcript = event.results[0][0].transcript
                .toLowerCase()
                .replace(/[.,!?]/g, "")
                .trim();

            if (
                transcript.includes("blow the candles") ||
                transcript.includes("blow out the candles")
            ) {
                blowCandles();
            } else {
                voiceStatus.textContent =
                    'Command not recognized. Please say "Blow the candles".';
            }
        };

        recognition.onerror = event => {
            listening = false;
            voiceButton.textContent = "🎙 TRY VOICE AGAIN";

            if (event.error === "not-allowed") {
                voiceStatus.textContent =
                    "Microphone permission was denied. Please allow microphone access.";
            } else if (event.error === "no-speech") {
                voiceStatus.textContent =
                    "No speech detected. Please try again.";
            } else {
                voiceStatus.textContent =
                    "Voice recognition had a problem. The manual button is still available.";
            }
        };

        recognition.onend = () => {
            listening = false;

            if (!started) {
                voiceButton.textContent = "🎙 TRY VOICE AGAIN";
            }
        };

        try {
            recognition.start();
        } catch (error) {
            listening = false;
            voiceStatus.textContent =
                "Unable to start the microphone. Please try again.";
            console.error(error);
        }
    }

    voiceButton.addEventListener("click", startVoiceRecognition);

    /* =====================================
       CLEANUP
    ===================================== */

    window.addEventListener("pagehide", () => {
        stopVoiceRecognition();

        if (windFrame) cancelAnimationFrame(windFrame);
        if (particleFrame) cancelAnimationFrame(particleFrame);
    });

    console.log("Premium birthday cake experience ready.");
});
