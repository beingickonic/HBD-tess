document.addEventListener('DOMContentLoaded', () => {

    // --- Confetti Celebration ---
    const celebrateBtn = document.getElementById('celebrate-btn');

    if (celebrateBtn) {
        celebrateBtn.addEventListener('click', () => {
            triggerConfetti();
        });
    }

    // Auto trigger on load slightly to show interactivity
    setTimeout(() => {
        triggerConfetti({ particleCount: 50, spread: 50 });
    }, 1000);

    function triggerConfetti(defaults = {}) {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;

        const count = 200;

        // Simple burst
        confetti({
            origin: { y: 0.7 },
            zIndex: 101,
            colors: ['#FF3CAC', '#784BA0', '#FFD700'],
            ...defaults
        });
    }

    // --- Music Toggle ---
    const musicBtn = document.getElementById('music-toggle');
    const player = document.getElementById('spotify-player');

    if (musicBtn && player) {
        musicBtn.addEventListener('click', () => {
            player.classList.toggle('player-visible');
            const icon = musicBtn.querySelector('i');
            if (player.classList.contains('player-visible')) {
                icon.classList.remove('fa-music');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-music');
            }
        });
    }


    // --- Candle Interaction (Microphone & Click) ---
    const flame = document.getElementById('flame');
    const blowBtn = document.getElementById('blow-candle-btn');
    let audioContext;
    let microphone;
    let analyser;

    // Function to handle the "blow out" success state
    function blowOutCandle() {
        if (!flame.classList.contains('out')) {
            flame.classList.add('out');

            // Visual feedback
            const instruction = document.querySelector('.instruction');
            instruction.textContent = "You did it! Wish granted! ✨";
            instruction.style.color = "#FFD700";

            // Change button state
            blowBtn.textContent = "Relight Candle";

            // Celebration
            triggerConfetti();

            // Show toast/overlay instead of alert
            showWishOverlay();
        }
    }

    function showWishOverlay() {
        // Create overlay if it doesn't exist
        let overlay = document.getElementById('wish-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'wish-overlay';
            overlay.innerHTML = `
                <div class="wish-content">
                    <h2>✨ Wish Sent! ✨</h2>
                    <p>The universe is working on it.</p>
                </div>
            `;
            document.body.appendChild(overlay);
        }

        // Activate overlay
        setTimeout(() => {
            overlay.classList.add('active');
            setTimeout(() => {
                overlay.classList.remove('active');
            }, 4000);
        }, 500);
    }

    // Initialize Audio for Blow Detection
    async function initBlowDetection() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            microphone = audioContext.createMediaStreamSource(stream);
            analyser = audioContext.createAnalyser();

            analyser.fftSize = 256;
            microphone.connect(analyser);

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            function detectBlow() {
                analyser.getByteFrequencyData(dataArray);

                // Simple algorithm: Check mostly lower frequencies which are prominent in blowing
                let sum = 0;
                // Focus on lower end of spectrum
                for (let i = 0; i < bufferLength / 2; i++) {
                    sum += dataArray[i];
                }
                const average = sum / (bufferLength / 2);

                // Threshold for "blowing" (adjust based on testing)
                if (average > 45 && !flame.classList.contains('out')) {
                    blowOutCandle();
                }

                requestAnimationFrame(detectBlow);
            }

            detectBlow();

            // UI Feedback
            blowBtn.textContent = "Blow into the mic!";

        } catch (err) {
            console.error('Mic access denied or error:', err);
            blowBtn.textContent = "Tap to Blow"; // Fallback
        }
    }

    if (blowBtn && flame) {
        blowBtn.addEventListener('click', () => {
            if (flame.classList.contains('out')) {
                // Relight
                flame.classList.remove('out');
                blowBtn.textContent = "Make a Wish";
                document.querySelector('.instruction').textContent = "Make a wish below!";
                document.querySelector('.instruction').style.color = "var(--accent)";
            } else {
                // If audio context isn't running, try to start it (user gesture required)
                if (!audioContext) {
                    initBlowDetection();
                } else {
                    // Manual click fallback
                    blowOutCandle();
                }
            }
        });
    }

    // --- Smooth Scroll ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // --- Intersection Observer for Animations ---
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Initial state for sections to fade in
    document.querySelectorAll('.glass-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(el);
    });

    // --- Lightbox Logic ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const captionText = document.getElementById('caption');
    const closeLightbox = document.querySelector('.close-lightbox');

    if (lightbox) {
        // Open Lightbox
        document.querySelectorAll('.gallery-item').forEach(img => {
            img.style.cursor = 'pointer';
            img.addEventListener('click', () => {
                lightbox.style.display = "flex"; // Changed from block to flex for centering
                lightbox.style.justifyContent = "center";
                lightbox.style.alignItems = "center";
                lightbox.style.flexDirection = "column";
                lightboxImg.src = img.src;
                captionText.innerHTML = img.alt;
            });
        });

        // Close Lightbox
        closeLightbox.addEventListener('click', () => {
            lightbox.style.display = "none";
        });

        // Close when clicking outside content
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.style.display = "none";
            }
        });
    }


    // --- Typewriter Effect ---
    const typewriterElement = document.getElementById('typewriter-text');
    if (typewriterElement) {
        const text = typewriterElement.getAttribute('data-text');
        let index = 0;

        function typeWriter() {
            if (index < text.length) {
                typewriterElement.textContent += text.charAt(index);
                index++;
                setTimeout(typeWriter, 50); // Speed of typing
            }
        }

        // Start typing after a short delay
        setTimeout(typeWriter, 1000);
    }

    // --- Virtual Gift Box Logic ---
    const giftBtn = document.getElementById('gift-btn');
    const giftOverlay = document.getElementById('gift-overlay');
    const giftBox = document.getElementById('gift-box');
    const giftContent = document.getElementById('gift-content');
    const closeGift = document.querySelector('.close-gift');

    if (giftBtn && giftOverlay) {
        giftBtn.addEventListener('click', () => {
            giftOverlay.classList.add('active');
        });

        giftBox.addEventListener('click', () => {
            giftBox.classList.add('open');
            setTimeout(() => {
                giftContent.classList.add('active');
                triggerConfetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });
            }, 600);
        });

        closeGift.addEventListener('click', () => {
            giftOverlay.classList.remove('active');
            // Reset state after animation closes
            setTimeout(() => {
                giftContent.classList.remove('active');
                giftBox.classList.remove('open');
            }, 500);
        });
    }

    // --- Intro Interaction ---
    const enterBtn = document.getElementById('enter-btn');
    const introOverlay = document.getElementById('intro-overlay');

    if (enterBtn && introOverlay) {
        enterBtn.addEventListener('click', () => {
            introOverlay.classList.add('hidden');

            // Trigger Celebration Confetti
            setTimeout(() => {
                triggerConfetti({ particleCount: 200, spread: 150, origin: { y: 0.6 } });
            }, 500);
        });
    }

    // --- Fairy Dust Cursor Effect ---
    const cursor = { x: 0, y: 0 };
    const particles = [];
    const colors = ["#FF3CAC", "#784BA0", "#2B86C5", "#FFD700"];

    document.addEventListener("mousemove", (e) => {
        cursor.x = e.clientX;
        cursor.y = e.clientY;

        // Create particles on move
        for (let i = 0; i < 2; i++) {
            particles.push(new Particle(cursor.x, cursor.y));
        }
    });

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 5 + 1;
            this.speedX = Math.random() * 3 - 1.5;
            this.speedY = Math.random() * 3 - 1.5;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.life = 1.0;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= 0.02; // Fade out speed
            if (this.size > 0.2) this.size -= 0.1;
        }

        draw(ctx) {
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.life;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Create Canvas for dust
    const dustCanvas = document.createElement('canvas');
    dustCanvas.style.position = 'fixed';
    dustCanvas.style.top = '0';
    dustCanvas.style.left = '0';
    dustCanvas.style.width = '100%';
    dustCanvas.style.height = '100%';
    dustCanvas.style.pointerEvents = 'none';
    dustCanvas.style.zIndex = '6000'; // Above intro overlay
    document.body.appendChild(dustCanvas);

    const ctx = dustCanvas.getContext('2d');

    function resizeCanvas() {
        dustCanvas.width = window.innerWidth;
        dustCanvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    function animateDust() {
        ctx.clearRect(0, 0, dustCanvas.width, dustCanvas.height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw(ctx);

            if (particles[i].life <= 0 || particles[i].size <= 0.2) {
                particles.splice(i, 1);
                i--;
            }
        }
        requestAnimationFrame(animateDust);
    }

    animateDust();

});
