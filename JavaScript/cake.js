
/* =========================================
   BIRTHDAY SURPRISE
   PHASE 03 — COMPLETE CAKE EXPERIENCE
   Panda • Candles • Voice • Gift • Butterflies
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const canvas = document.getElementById("cakeParticles");
    const ctx = canvas?.getContext("2d");

    const blowButton = document.getElementById("blowCandles");
    const instruction = document.getElementById("blowInstruction");
    const afterWish = document.getElementById("afterWish");

    const panda = document.getElementById("panda");
    const pandaArea = document.getElementById("pandaArea");
    const pandaHead = document.querySelector(".panda-head");
    const pandaCaption = document.getElementById("pandaCaption");

    const candles = [...document.querySelectorAll(".candle")];

    const continueButton = document.getElementById("continueSurprise");
    const journey = document.getElementById("surpriseJourney");

    const giftButton = document.getElementById("giftButton");
    const giftMessage = document.getElementById("giftMessage");

    const letterButton = document.getElementById("letterButton");
    const letterContent = document.getElementById("letterContent");

    const finale = document.getElementById("finale");

    if (!canvas || !ctx || !blowButton || !afterWish ||
        !panda || !pandaArea || !pandaHead || !candles.length) {
        console.error("Cake experience: Required elements are missing.");
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let started = false;
    let recognition = null;
    let listening = false;
    let activeWind = null;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = [];

    const colors = [
        "#f2b9cc", "#ffe3ed", "#e9c18a",
        "#fff5f8", "#d98eaf"
    ];

    if (journey) journey.hidden = true;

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
    canvas.style.zIndex = "20";

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    /* =====================================
       PARTICLES
    ===================================== */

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
       WIND EFFECT
    ===================================== */

    function drawWindRibbon(start, end, progress, index, time) {
        const x = start.x + (end.x - start.x) * progress;
        const y = start.y + (end.y - start.y) * progress;

        const wave = Math.sin(time * .014 + index) * 7;

        const controlX = start.x + (x - start.x) * .5;
        const controlY = start.y + (y - start.y) * .5 + wave;

        ctx.save();
        ctx.globalAlpha = .48 * (1 - progress * .35);

        const gradient = ctx.createLinearGradient(
            start.x, start.y, x, y
        );

        gradient.addColorStop(0, "rgba(255,255,255,.02)");
        gradient.addColorStop(.5, "rgba(255,225,239,.65)");
        gradient.addColorStop(1, "rgba(255,255,255,.75)");

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);

        ctx.quadraticCurveTo(controlX, controlY, x, y);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#ffd9e8";
        ctx.stroke();
        ctx.restore();
    }

    function drawActiveWind(time) {
        if (!activeWind) return;

        const elapsed = time - activeWind.startTime;

        activeWind.targets.forEach((target, index) => {
            const localTime = elapsed - index * activeWind.candleDelay;

            const progress = Math.min(
                1,
                Math.max(0, localTime / activeWind.travelTime)
            );

            if (progress > 0 && progress < 1) {
                drawWindRibbon(
                    activeWind.start,
                    target,
                    progress,
                    index,
                    time
                );
            }
        });
    }

    function renderParticles(time = 0) {
        ctx.clearRect(0, 0, width, height);

        particles = particles.filter(p => p.life > 0);

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        drawActiveWind(time);
        requestAnimationFrame(renderParticles);
    }

    for (let i = 0; i < 28; i++) {
        const particle = new Particle(
            Math.random() * width,
            Math.random() * height
        );

        particle.vx *= .1;
        particle.vy = -Math.random() * .2;
        particle.opacity = Math.random() * .35;
        particle.size = Math.random() * 2 + .5;

        particles.push(particle);
    }

    renderParticles();

    /* =====================================
       PANDA STATES
    ===================================== */

    function clearPandaStates() {
        pandaArea.classList.remove(
            "panda-preparing",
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
       CANDLES
    ===================================== */

    function bendFlame(candle) {
        const flame = candle.querySelector(".flame");
        if (flame) flame.classList.add("flame-bending");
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
            burst(position.x, position.y, 10, "smoke");
            burst(position.x, position.y, 7, "sparkle");
        }
    }

    /* =====================================
       CELEBRATION
    ===================================== */

    function finishCelebration() {
        if (afterWish.classList.contains("show")) return;

        if (instruction) {
            instruction.textContent = "What a beautiful birthday! ♡";
        }

        setCaption("You deserve all the happiness! ♡");

        pandaArea.classList.remove("panda-blowing");
        pandaArea.classList.add("panda-celebrating");

        panda.classList.remove("panda-blowing");
        panda.classList.add("panda-celebrating");

        pandaHead.classList.remove("panda-blowing");
        pandaHead.classList.add("panda-happy");

        afterWish.classList.add("show");

        const position = centerOf(panda);

        burst(position.x, position.y, 45);
        burst(width / 2, height * .43, 75);

        setTimeout(() => {
            burst(width * .28, height * .4, 30);
            burst(width * .72, height * .4, 30);
        }, 400);
    }

   function stopVoiceRecognition() {
    listening = false;

    if (recognition) {
        try {
            recognition.onend = null;
            recognition.stop();
        } catch (error) {
            console.warn(error);
        }
    }
}

    /* =====================================
       BLOW CANDLES
    ===================================== */

    function blowCandles() {
        if (started) return;

        started = true;
        blowButton.disabled = true;

        stopVoiceRecognition();

       

        if (instruction) {
            instruction.textContent = "A little birthday magic is beginning...";
        }

        clearPandaStates();
        setCaption("What a beautiful cake... ♡");

        pandaArea.classList.add("panda-preparing");
        panda.classList.add("panda-preparing");
        pandaHead.classList.add("panda-preparing");

        setTimeout(() => {
            setCaption("Let's make a birthday wish...");

            pandaArea.classList.remove("panda-preparing");
            pandaArea.classList.add("panda-blowing");

            panda.classList.remove("panda-preparing");
            panda.classList.add("panda-blowing");

            pandaHead.classList.remove("panda-preparing");
            pandaHead.classList.add("panda-blowing");

            if (instruction) instruction.textContent = "Make a wish... ♡";

            setTimeout(() => {
                setCaption("Foooooo...! ♡");

                const orderedCandles = [...candles].sort(
                    (a, b) => centerOf(a).x - centerOf(b).x
                );

                const targets = orderedCandles.map(flamePosition).filter(Boolean);

                if (reducedMotion) {
                    orderedCandles.forEach((candle, index) => {
                        setTimeout(() => extinguishCandle(candle), index * 180);
                    });

                    setTimeout(finishCelebration, 1300);
                    return;
                }

                const start = mouthPosition();
                const startTime = performance.now();

                const candleDelay = 170;
                const travelTime = 560;

                const totalTime =
                    travelTime +
                    (orderedCandles.length - 1) * candleDelay + 220;

                activeWind = {
                    start,
                    targets,
                    startTime,
                    candleDelay,
                    travelTime
                };

                const processed = new Set();

                function updateWind(time) {
                    const elapsed = time - startTime;

                    orderedCandles.forEach((candle, index) => {
                        const localTime = elapsed - index * candleDelay;

                        if (localTime >= 270 && !processed.has("bend" + index)) {
                            bendFlame(candle);
                            processed.add("bend" + index);
                        }

                        if (localTime >= 510 && !processed.has("out" + index)) {
                            extinguishCandle(candle);
                            processed.add("out" + index);
                        }
                    });

                    if (elapsed < totalTime) {
                        requestAnimationFrame(updateWind);
                    } else {
                        activeWind = null;
                        finishCelebration();
                    }
                }

                requestAnimationFrame(updateWind);
            }, 500);
        }, 850);
    }

    blowButton.addEventListener("click", blowCandles);

   /* =====================================
   VOICE COMMAND — AUTO ACTIVATION
===================================== */

let voiceStatus = document.querySelector(".voice-status");

if (!voiceStatus) {
    voiceStatus = document.createElement("p");
    voiceStatus.className = "voice-status";
    voiceStatus.setAttribute("aria-live", "polite");
    blowButton.insertAdjacentElement("afterend", voiceStatus);
}

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

let voiceStarted = false;

function isBirthdayCommand(transcript) {
    const text = transcript
        .toLowerCase()
        .replace(/[^a-z\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    return (
        /happy\s+birthday/.test(text) &&
        /\b(to|too|two)\b/.test(text) &&
        /\byou\b/.test(text)
    );
}

function startVoiceRecognition() {
    if (started || listening || voiceStarted) return;

    if (!SpeechRecognition) {
        voiceStatus.textContent =
            "Voice recognition is not supported. Please use the cake button.";
        return;
    }

    voiceStarted = true;
    recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;

    recognition.onstart = () => {
        listening = true;
        voiceStatus.textContent =
            '🎙 Listening... Say "Happy Birthday to You!"';
    };

    recognition.onresult = event => {
        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {
            const result = event.results[i];

            const alternatives = Array.from(result).map(
                item => item.transcript
            );

            const matched = alternatives.some(
                transcript => isBirthdayCommand(transcript)
            );

            if (matched) {
                voiceStatus.textContent =
                    "♡ Birthday magic activated!";

                blowCandles();
                return;
            }
        }
    };

    recognition.onerror = event => {
        if (event.error === "not-allowed") {
            listening = false;
            voiceStarted = false;

            voiceStatus.textContent =
                "Please allow microphone access to use voice commands.";
        } else if (event.error === "no-speech") {
            voiceStatus.textContent =
                "Still listening... Take your time.";
        } else if (event.error !== "aborted") {
            voiceStatus.textContent =
                "Voice recognition interrupted. Please click the page again.";
        }
    };

    recognition.onend = () => {
        listening = false;

        if (!started && voiceStarted) {
            try {
                recognition.start();
            } catch (error) {
                console.warn("Voice restart:", error);
            }
        }
    };

    try {
        recognition.start();
    } catch (error) {
        listening = false;
        voiceStarted = false;

        voiceStatus.textContent =
            "Unable to start microphone. Please try clicking again.";

        console.error(error);
    }
}

/* FIRST PAGE CLICK ACTIVATES MICROPHONE */

document.addEventListener(
    "click",
    event => {
        if (
            event.target.closest(
                "a, button, input, textarea, select"
            )
        ) {
            return;
        }

        startVoiceRecognition();
    },
    { once: true }
);

    /* =====================================
       CONTINUE TO SURPRISES
    ===================================== */

    if (continueButton && journey) {
        continueButton.addEventListener("click", () => {
            journey.hidden = false;
            continueButton.disabled = true;
            continueButton.textContent = "YOUR SURPRISE CONTINUES ♡";

            setTimeout(() => {
                journey.scrollIntoView({
                    behavior: reducedMotion ? "auto" : "smooth",
                    block: "start"
                });
            }, 120);
        });
    }

    /* =====================================
       GIFT BOX + BUTTERFLIES
    ===================================== */

    function createButterflies() {
        if (!giftButton || reducedMotion) return;

        const existing = giftButton.querySelector(".butterfly-flight");
        if (existing) existing.remove();

        const flight = document.createElement("div");
        flight.className = "butterfly-flight";
        flight.setAttribute("aria-hidden", "true");

        const butterflySymbols = ["🦋", "🦋", "🦋", "🦋", "🦋"];

        butterflySymbols.forEach((symbol, index) => {
            const butterfly = document.createElement("span");

            butterfly.className = "gift-butterfly butterfly-" + (index + 1);
            butterfly.textContent = symbol;

            flight.appendChild(butterfly);
        });

        giftButton.appendChild(flight);

        setTimeout(() => flight.remove(), 3200);
    }

    if (giftButton && giftMessage) {
        giftButton.addEventListener("click", () => {
            const isOpen =
                giftButton.getAttribute("aria-expanded") !== "true";

            giftButton.setAttribute("aria-expanded", String(isOpen));

            giftButton.setAttribute(
                "aria-label",
                isOpen ? "Close the surprise gift" : "Open the surprise gift"
            );

            giftMessage.classList.toggle("show", isOpen);

            if (isOpen) {
                createButterflies();

                if (reducedMotion) {
                    giftMessage.scrollIntoView({ behavior: "auto", block: "center" });
                }
            }
        });
    }

    /* =====================================
       BIRTHDAY LETTER
    ===================================== */

    if (letterButton && letterContent) {
        letterButton.addEventListener("click", () => {
            const isOpen =
                letterButton.getAttribute("aria-expanded") !== "true";

            letterButton.setAttribute("aria-expanded", String(isOpen));

            letterButton.textContent = isOpen
                ? "CLOSE YOUR LETTER"
                : "OPEN YOUR LETTER ♡";

            letterContent.classList.toggle("show", isOpen);

            if (isOpen) {
                setTimeout(() => {
                    letterContent.scrollIntoView({
                        behavior: reducedMotion ? "auto" : "smooth",
                        block: "center"
                    });
                }, 180);
            }
        });
    }

    /* =====================================
       GRAND FINALE
    ===================================== */

    if (finale && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                finale.classList.add("show");
                observer.disconnect();
            }
        }, { threshold: 0.15 });

        observer.observe(finale);
    } else if (finale) {
        finale.classList.add("show");
    }

    /* =====================================
       CLEANUP
    ===================================== */

    window.addEventListener("pagehide", () => {
        stopVoiceRecognition();

        if (recognition) {
            try {
                recognition.abort();
            } catch (error) {
                // Safe cleanup.
            }
        }
    });

    console.log("Complete birthday cake experience ready.");
});
