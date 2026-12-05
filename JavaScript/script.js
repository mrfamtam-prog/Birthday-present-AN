
const entrance = document.getElementById("entrance");
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");
const spotlight = document.getElementById("spotlight");
const voiceStatus = document.getElementById("voiceStatus");

let particles = [];
let activated = false;
let celebrating = false;
let recognition = null;

let width = window.innerWidth;
let height = window.innerHeight;

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Create magical particles
function createParticles() {
    particles = [];

    const total = Math.min(
        Math.floor((width * height) / 850),
        1200
    );

    for (let i = 0; i < total; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 1;

        particles.push({
            x: width / 2,
            y: height / 2,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            size: Math.random() * 2.5 + 0.5,
            alpha: Math.random() * 0.8 + 0.2,

            life: 1,
            decay: Math.random() * 0.008 + 0.003,

            color: Math.random() > 0.5
                ? "233, 169, 188"
                : "214, 173, 112"
        });
    }
}

// Draw and animate particles
function animateParticles() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(particle => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        particle.vx *= 0.995;
        particle.vy *= 0.995;

        particle.life -= particle.decay;

        if (particle.life <= 0) return;

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(${particle.color}, ${particle.alpha * particle.life})`;

        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgb(${particle.color})`;

        ctx.fill();
        ctx.shadowBlur = 0;
    });

    particles = particles.filter(p => p.life > 0);

    requestAnimationFrame(animateParticles);
}

animateParticles();

// Start birthday celebration
function startCelebration() {
    if (celebrating) return;

    celebrating = true;

    if (recognition) {
        recognition.onend = null;

        try {
            recognition.stop();
        } catch (error) {
            // Recognition may already be stopped.
        }
    }

    voiceStatus.textContent = "Birthday celebration started";

    createParticles();

    entrance.classList.add("celebrating");

    if (navigator.vibrate) {
        navigator.vibrate([80, 50, 120]);
    }
}

// Speech recognition
function setupVoiceRecognition() {
    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        voiceStatus.textContent =
            "Speech recognition is unavailable. Press Enter to begin.";

        return false;
    }

    recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onresult = (event) => {
        let transcript = "";

        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {
            transcript += event.results[i][0].transcript + " ";
        }

        const command = transcript.toLowerCase().trim();

        voiceStatus.textContent = "Heard: " + command;

        if (
            /\bhappy\s+birthday\b/.test(command)
        ) {
            startCelebration();
        }
    };

    recognition.onerror = (event) => {
        voiceStatus.textContent =
            "Voice recognition error: " + event.error;
    };

    recognition.onend = () => {
        if (activated && !celebrating) {
            setTimeout(() => {
                if (activated && !celebrating) {
                    try {
                        recognition.start();
                    } catch (error) {
                        // Avoid duplicate start attempts.
                    }
                }
            }, 500);
        }
    };

    return true;
}

// First interaction activates microphone permission
function activateExperience() {
    if (activated || celebrating) return;

    activated = true;

    const supported = setupVoiceRecognition();

    if (!supported) return;

    voiceStatus.textContent =
        "Microphone activated. Say Happy Birthday.";

    try {
        recognition.start();
    } catch (error) {
        voiceStatus.textContent =
            "Unable to start microphone. Please try again.";
    }
}

document.addEventListener(
    "pointerdown",
    activateExperience,
    { once: true }
);

// Keyboard fallback
document.addEventListener("keydown", (event) => {
    if (
        !activated &&
        (event.key === "Enter" || event.key === " ")
    ) {
        activateExperience();
        return;
    }

    if (
        activated &&
        !celebrating &&
        event.key === "Enter"
    ) {
        startCelebration();
    }
});
