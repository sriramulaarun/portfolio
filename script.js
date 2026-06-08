/* 
   ========================================================================
   CYBERPUNK HUD INTERACTION LOGIC
   ========================================================================
   Author: Antigravity AI
   Target: Sriramula Arun Portfolio
   Theme: Iron Man HUD + Dark Cyberpunk Neon
   ========================================================================
*/

// --- 1. WEB AUDIO API SYNTHESIZER ---
const SoundSynth = {
    ctx: null,
    enabled: false,

    init() {
        // Initialize AudioContext on first user interaction
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },

    toggle() {
        this.init();
        this.enabled = !this.enabled;
        this.playSuccess();
        if (this.enabled) {
            // Speak greeting once sound is enabled
            setTimeout(() => this.speakWelcomeMessage(), 500);
        } else {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
        }
        return this.enabled;
    },

    playClick() {
        if (!this.enabled) return;
        this.init();
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.type = 'sine';
            osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.08);

            gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.08);
        } catch (e) { console.warn("Audio Context blocked or failed", e); }
    },

    playHover() {
        if (!this.enabled) return;
        this.init();
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(800, this.ctx.currentTime);
            osc.frequency.setValueAtTime(900, this.ctx.currentTime + 0.02);

            gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.04);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.04);
        } catch (e) { }
    },

    playSuccess() {
        if (!this.enabled && this.ctx) return;
        this.init();
        try {
            const now = this.ctx.currentTime;
            
            // First beep
            const osc1 = this.ctx.createOscillator();
            const gain1 = this.ctx.createGain();
            osc1.connect(gain1);
            gain1.connect(this.ctx.destination);
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(600, now);
            gain1.gain.setValueAtTime(0.05, now);
            gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
            osc1.start(now);
            osc1.stop(now + 0.1);

            // Second beep (higher)
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(900, now + 0.08);
            gain2.gain.setValueAtTime(0.05, now + 0.08);
            gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
            osc2.start(now + 0.08);
            osc2.stop(now + 0.2);
        } catch (e) { }
    },

    playTransmission() {
        if (!this.enabled) return;
        this.init();
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.type = 'sawtooth';
            // Sci-fi sweep
            osc.frequency.setValueAtTime(200, now);
            osc.frequency.exponentialRampToValueAtTime(2000, now + 0.6);

            gain.gain.setValueAtTime(0.04, now);
            gain.gain.linearRampToValueAtTime(0.0001, now + 0.6);

            osc.start();
            osc.stop(now + 0.6);
        } catch (e) { }
    },

    speakWelcomeMessage() {
        if (!this.enabled) return;
        try {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const text = "Hello, I'm MAX AI. Welcome to Arun's Portfolio.";
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.pitch = 0.85; // cyber robotics frequency
                utterance.rate = 0.95;
                
                const voices = window.speechSynthesis.getVoices();
                const synthVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Robot') || v.name.includes('Male') || v.lang.startsWith('en'));
                if (synthVoice) {
                    utterance.voice = synthVoice;
                }
                window.speechSynthesis.speak(utterance);
            }
        } catch (e) {
            console.warn("Welcome speech synthesiser blocked:", e);
        }
    }
};

// --- 2. FLOATING SYSTEM PARTICLES CANVAS ---
class ParticlesSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.maxParticles = 60;
        this.connectionDist = 120;
        this.resize();
        
        window.addEventListener('resize', () => this.resize());
        this.initParticles();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initParticles() {
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.4,
                size: Math.random() * 2 + 1,
                color: Math.random() > 0.5 ? '#00f0ff' : '#bd00ff'
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw links
        for (let i = 0; i < this.particles.length; i++) {
            const p1 = this.particles[i];
            
            // Move particle
            p1.x += p1.vx;
            p1.y += p1.vy;
            
            if (p1.x < 0 || p1.x > this.canvas.width) p1.vx *= -1;
            if (p1.y < 0 || p1.y > this.canvas.height) p1.vy *= -1;

            // Render node
            this.ctx.fillStyle = p1.color;
            this.ctx.beginPath();
            this.ctx.arc(p1.x, p1.y, p1.size, 0, Math.PI * 2);
            this.ctx.fill();

            // Check distance and draw link lines
            for (let j = i + 1; j < this.particles.length; j++) {
                const p2 = this.particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < this.connectionDist) {
                    const alpha = (1 - dist / this.connectionDist) * 0.12;
                    this.ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.beginPath();
                    this.ctx.moveTo(p1.x, p1.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                }
            }
        }
        requestAnimationFrame(() => this.animate());
    }
}

// --- 3. CANVAS MATRIX RAIN SYSTEM ---
class MatrixSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.columns = 0;
        this.drops = [];
        this.fontSize = 13;
        this.chars = "010101ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        this.active = false;
        this.animationId = null;

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.columns = Math.floor(this.canvas.width / this.fontSize);
        this.drops = Array(this.columns).fill(1);
    }

    start() {
        this.active = true;
        this.animate();
    }

    stop() {
        this.active = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    animate() {
        if (!this.active) return;

        // Semi-transparent black block to simulate fading trails
        this.ctx.fillStyle = 'rgba(5, 5, 10, 0.08)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = 'rgba(0, 240, 255, 0.4)'; // Cyberpunk Cyan
        this.ctx.font = `${this.fontSize}px 'Share Tech Mono'`;

        for (let i = 0; i < this.drops.length; i++) {
            const char = this.chars[Math.floor(Math.random() * this.chars.length)];
            const x = i * this.fontSize;
            const y = this.drops[i] * this.fontSize;

            // Randomize lead drops to be bright white for glowing effect
            if (Math.random() > 0.95) {
                this.ctx.fillStyle = '#ffffff';
            } else {
                this.ctx.fillStyle = 'rgba(0, 240, 255, 0.45)';
            }

            this.ctx.fillText(char, x, y);

            if (y > this.canvas.height && Math.random() > 0.975) {
                this.drops[i] = 0;
            }
            this.drops[i]++;
        }

        this.animationId = requestAnimationFrame(() => this.animate());
    }
}

// --- 4. MAGNETIC RETICLE CURSOR ---
function setupCustomCursor() {
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    
    let mouse = { x: 0, y: 0 };
    
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        
        dot.style.left = `${mouse.x}px`;
        dot.style.top = `${mouse.y}px`;
    });

    // Animate the ring with smooth delay using GSAP
    gsap.ticker.add(() => {
        const dt = 0.15; // interpolation value
        const rx = parseFloat(ring.style.left || mouse.x) || mouse.x;
        const ry = parseFloat(ring.style.top || mouse.y) || mouse.y;
        
        ring.style.left = `${rx + (mouse.x - rx) * dt}px`;
        ring.style.top = `${ry + (mouse.y - ry) * dt}px`;
    });

    // Add pointer hover modifications
    document.querySelectorAll('.hover-target').forEach(el => {
        el.addEventListener('mouseenter', () => {
            ring.classList.add('cursor-hovering');
            SoundSynth.playHover();
        });
        el.addEventListener('mouseleave', () => {
            ring.classList.remove('cursor-hovering');
        });
        el.addEventListener('click', () => {
            SoundSynth.playClick();
        });
    });
}

// --- 5. FUTURISTIC SYSTEM BOOT SEQUENCE (PRELOADER) ---
function runBootSequence() {
    const bootTerminal = document.getElementById('boot-terminal');
    const fill = document.getElementById('loader-fill');
    const percentText = document.getElementById('loader-percent');
    
    const bootMessages = [
        { text: "ESTABLISHING CORE HANDSHAKE...", delay: 150, type: "normal" },
        { text: "SECURE SOCKET LAYER CONNECTED [PORT 443]", delay: 300, type: "ok" },
        { text: "RESOLVING CYBERNETIC HUMAN_CORE SHELL... DONE", delay: 100, type: "ok" },
        { text: "LOADING ARUN_AI MODIFIED DATASETS [v3.01]", delay: 200, type: "normal" },
        { text: "INJECTING SECURE FIREWALL FILTERS... SUCCESS", delay: 250, type: "ok" },
        { text: "SYNAPSE MAPPING ROBOT DRONE PROTOCOL...", delay: 150, type: "normal" },
        { text: "BOOTING MAX_AI HUMANOID SYNAPSE NETWORK...", delay: 100, type: "ok" },
        { text: "CORRECTING PARITY MEMORY GRID RECOVERY... OK", delay: 300, type: "ok" },
        { text: "HUD RENDERING PIPELINES ENGAGED", delay: 150, type: "ok" },
        { text: "TRANSFERENCE COMPLETE. SYSTEMS ONLINE.", delay: 200, type: "normal" }
    ];

    let currentMsgIndex = 0;
    let loadedPercent = 0;

    function printNextMessage() {
        if (currentMsgIndex >= bootMessages.length) return;
        const msg = bootMessages[currentMsgIndex];
        
        const line = document.createElement('div');
        line.className = 'boot-line';
        
        const textSpan = document.createElement('span');
        textSpan.textContent = `> ${msg.text}`;
        
        const statusSpan = document.createElement('span');
        if (msg.type === "ok") {
            statusSpan.textContent = "[ OK ]";
            statusSpan.className = 'boot-ok';
        } else if (msg.type === "warn") {
            statusSpan.textContent = "[ WARN ]";
            statusSpan.className = 'boot-warn';
        } else {
            statusSpan.textContent = "[ LOADED ]";
        }

        line.appendChild(textSpan);
        line.appendChild(statusSpan);
        bootTerminal.appendChild(line);
        bootTerminal.scrollTop = bootTerminal.scrollHeight;

        currentMsgIndex++;
        setTimeout(printNextMessage, msg.delay);
    }

    printNextMessage();

    // Increment percentage bar smoothly
    const interval = setInterval(() => {
        loadedPercent += Math.floor(Math.random() * 6) + 2;
        if (loadedPercent >= 100) {
            loadedPercent = 100;
            clearInterval(interval);
            
            // Boot sequence done: clear preloader screen
            setTimeout(() => {
                SoundSynth.playSuccess();
                gsap.to("#preloader", {
                    opacity: 0,
                    duration: 0.8,
                    ease: "power2.out",
                    onComplete: () => {
                        document.getElementById('preloader').style.display = 'none';
                        triggerSectionAnimations(); // Start scrolling reveal effects
                        
                        // Wave robot and voice check welcome
                        setTimeout(() => {
                            if (window.robotScene && typeof window.robotScene.waveHand === 'function') {
                                window.robotScene.waveHand();
                            }
                            SoundSynth.speakWelcomeMessage();
                        }, 500);
                    }
                });
            }, 600);
        }
        percentText.textContent = `${loadedPercent.toString().padStart(2, '0')}%`;
        fill.style.width = `${loadedPercent}%`;
    }, 100);
}

// --- 6. AUTO-TYPING & GLITCH TEXT TRIGGERS ---
function setupAutoTyping() {
    const target = document.getElementById('typed-subtitle');
    const phrases = [
        "AI Developer",
        "Cybersecurity Enthusiast",
        "Full-Stack Developer",
        "B.Tech Computer Science Student"
    ];
    
    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let text = "";

    function type() {
        const currentPhrase = phrases[wordIdx];
        
        if (isDeleting) {
            text = currentPhrase.substring(0, charIdx - 1);
            charIdx--;
        } else {
            text = currentPhrase.substring(0, charIdx + 1);
            charIdx++;
        }

        target.textContent = text;

        let typeSpeed = 80;
        if (isDeleting) typeSpeed /= 2;

        if (!isDeleting && charIdx === currentPhrase.length) {
            typeSpeed = 1500; // Stay at end of word
            isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            wordIdx = (wordIdx + 1) % phrases.length;
            typeSpeed = 500; // Wait before starting next word
        }

        setTimeout(type, typeSpeed);
    }

    type();
}

// --- 7. 3D CARD TILT MECHANICS ---
function setupCardTilts() {
    const cards = document.querySelectorAll('.skill-card');
    
    cards.forEach(card => {
        const inner = card.querySelector('.skill-card-inner');
        
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x coordinate within client bounds
            const y = e.clientY - rect.top;  // y coordinate within client bounds
            
            // Calculate tilt percentages (-10 deg to 10 deg)
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((centerY - y) / centerY) * 10;
            const rotateY = ((x - centerX) / centerX) * 10;
            
            gsap.to(inner, {
                rotateX: rotateX,
                rotateY: rotateY,
                transformPerspective: 1000,
                duration: 0.3,
                ease: "power2.out"
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(inner, {
                rotateX: 0,
                rotateY: 0,
                duration: 0.5,
                ease: "power2.out"
            });
        });
    });
}

// --- 8. GSAP SCROLL REVEALS & HUD TRIGGER ---
function triggerSectionAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Fade-in sections on scroll
    document.querySelectorAll('section').forEach(section => {
        gsap.from(section.querySelector('.section-header'), {
            scrollTrigger: {
                trigger: section,
                start: "top 80%",
                toggleActions: "play none none none"
            },
            opacity: 0,
            y: 40,
            duration: 0.8,
            ease: "power3.out"
        });
    });

    // Reveal Skills Circular SVGs
    gsap.from('#skills .skill-card', {
        scrollTrigger: {
            trigger: '#skills',
            start: "top 75%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        y: 50,
        stagger: 0.1,
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => {
            // Animate SVG fills once cards are revealed
            document.querySelectorAll('.skill-card').forEach(card => {
                const percent = parseInt(card.getAttribute('data-percent'));
                const fillCircle = card.querySelector('.skill-progress-fill');
                if (fillCircle) {
                    const radius = fillCircle.r.baseVal.value;
                    const circumference = 2 * Math.PI * radius;
                    const offset = circumference - (percent / 100) * circumference;
                    fillCircle.style.strokeDasharray = circumference;
                    fillCircle.style.strokeDashoffset = offset;
                }
            });
        }
    });

    // Reveal Project Cards
    gsap.from('#projects .project-card, #projects .featured-project-spotlight', {
        scrollTrigger: {
            trigger: '#projects',
            start: "top 75%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        scale: 0.95,
        y: 45,
        stagger: 0.15,
        duration: 0.8,
        ease: "power3.out",
        onComplete: () => {
            // Initialize canvas interactive drawing indicators inside card previews
            initProjectCanvases();
        }
    });

    // Reveal Timelines
    gsap.from('#about .timeline-item', {
        scrollTrigger: {
            trigger: '#about',
            start: "top 75%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        x: -30,
        stagger: 0.2,
        duration: 0.8,
        ease: "power2.out"
    });

    // Numeric counter animation for diagnostic stats
    document.querySelectorAll('.metric-num').forEach(num => {
        const val = parseInt(num.getAttribute('data-val'));
        gsap.to(num, {
            scrollTrigger: {
                trigger: '#about',
                start: "top 75%"
            },
            innerText: val,
            duration: 2,
            snap: { innerText: 1 },
            ease: "power1.out",
            onUpdate: function() {
                num.innerHTML = Math.floor(num.innerText) + "+";
            }
        });
    });
}

// --- 9. SCHEMATIC CANVAS DECORATIVE RENDERERS ---
function initProjectCanvases() {
    const overlays = document.querySelectorAll('.project-canvas-overlay');
    
    overlays.forEach(canvas => {
        const ctx = canvas.getContext('2d');
        const effect = canvas.getAttribute('data-effect');
        
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
        
        let frame = 0;
        
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.lineWidth = 0.8;
            
            if (effect === 'ai') {
                ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
                const cy = canvas.height / 2;
                const cx = canvas.width / 2;
                
                ctx.beginPath();
                ctx.arc(cx, cy, 35 + Math.sin(frame * 0.05) * 5, 0, Math.PI * 2);
                ctx.stroke();
                
                ctx.strokeStyle = 'rgba(189, 0, 255, 0.2)';
                ctx.beginPath();
                ctx.arc(cx, cy, 55 + Math.cos(frame * 0.03) * 6, 0, Math.PI * 2);
                ctx.stroke();
                
                ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
                ctx.beginPath();
                ctx.arc(cx, cy, 6 + Math.abs(Math.sin(frame * 0.1)) * 4, 0, Math.PI * 2);
                ctx.fill();
            }
            
            else if (effect === 'timetable') {
                ctx.strokeStyle = 'rgba(189, 0, 255, 0.15)';
                for (let x = 30; x < canvas.width; x += 40) {
                    ctx.beginPath();
                    ctx.moveTo(x, 0);
                    ctx.lineTo(x, canvas.height);
                    ctx.stroke();
                }
                
                const sweepY = (frame * 1.5) % canvas.height;
                ctx.strokeStyle = 'rgba(189, 0, 255, 0.6)';
                ctx.shadowColor = 'rgba(189, 0, 255, 0.5)';
                ctx.shadowBlur = 4;
                ctx.beginPath();
                ctx.moveTo(0, sweepY);
                ctx.lineTo(canvas.width, sweepY);
                ctx.stroke();
                ctx.shadowBlur = 0;
            }
            
            else if (effect === 'attendance') {
                ctx.strokeStyle = 'rgba(0, 240, 255, 0.3)';
                const w = 110;
                const h = 110;
                const cx = canvas.width / 2 - w / 2;
                const cy = canvas.height / 2 - h / 2;
                
                ctx.beginPath();
                ctx.moveTo(cx, cy + 20); ctx.lineTo(cx, cy); ctx.lineTo(cx + 20, cy);
                ctx.moveTo(cx + w - 20, cy); ctx.lineTo(cx + w, cy); ctx.lineTo(cx + w, cy + 20);
                ctx.moveTo(cx, cy + h - 20); ctx.lineTo(cx, cy + h); ctx.lineTo(cx + 20, cy + h);
                ctx.moveTo(cx + w - 20, cy + h); ctx.lineTo(cx + w, cy + h); ctx.lineTo(cx + w, cy + h - 20);
                ctx.stroke();
                
                ctx.fillStyle = 'rgba(57, 255, 20, 0.5)';
                const targetY = cy + 10 + Math.abs(Math.sin(frame * 0.04)) * (h - 20);
                ctx.fillRect(cx + 10, targetY, w - 20, 1);
            }
            
            else if (effect === 'card') {
                ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
                ctx.beginPath();
                ctx.rect(20, 20, canvas.width - 40, canvas.height - 40);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.arc(60, canvas.height / 2, 25, 0, Math.PI * 2);
                ctx.stroke();
                
                ctx.fillStyle = 'rgba(0, 240, 255, 0.2)';
                ctx.fillRect(100, canvas.height / 2 - 15, canvas.width - 130, 3);
                ctx.fillRect(100, canvas.height / 2 + 5, canvas.width - 180, 3);
            }
            
            else if (effect === 'coupon') {
                ctx.strokeStyle = 'rgba(189, 0, 255, 0.3)';
                ctx.beginPath();
                for (let i = 0; i < canvas.width; i += 5) {
                    const amplitude = 12 + Math.sin(frame * 0.08 + i * 0.05) * 8;
                    ctx.moveTo(i, canvas.height / 2 - amplitude / 2);
                    ctx.lineTo(i, canvas.height / 2 + amplitude / 2);
                }
                ctx.stroke();
            }
            
            frame++;
            requestAnimationFrame(draw);
        }
        
        draw();
    });
}

// --- 10. CLI SECURE TRANSMISSION SIMULATOR ---
function setupTerminalLogs() {
    const form = document.getElementById('terminal-form');
    const logBox = document.getElementById('terminal-output-logs');
    const clock = document.getElementById('terminal-clock');
    
    setInterval(() => {
        const d = new Date();
        clock.textContent = d.toTimeString().split(' ')[0];
    }, 1000);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('visitor-name').value;
        const email = document.getElementById('visitor-email').value;
        const message = document.getElementById('visitor-msg').value;

        logBox.innerHTML = "";
        
        const logLines = [
            { text: "$ initializing secure packet routing...", color: "normal" },
            { text: `$ target inbox: sriramulaarun249@gmail.com`, color: "normal" },
            { text: `[SYSTEM] packet content size: ${message.length} bytes`, color: "normal" },
            { text: `[SYSTEM] encrypting payload using TLS_AES_256_GCM_SHA384...`, color: "normal" },
            { text: `[SUCCESS] key exchange negotiated. payload sealed.`, color: "ok" },
            { text: `$ transmitting envelope payload...`, color: "normal" },
            { text: `[SEND] transmitting packet chunk 1/1 [NAME: ${name.toUpperCase()}]`, color: "normal" },
            { text: `[SUCCESS] remote smtp handshake established.`, color: "ok" },
            { text: `[SUCCESS] packets transmitted successfully! transmission status: delivered.`, color: "ok" }
        ];

        let idx = 0;
        SoundSynth.playTransmission();

        function addLogLine() {
            if (idx >= logLines.length) {
                form.reset();
                return;
            }
            
            const item = logLines[idx];
            const p = document.createElement('div');
            p.style.marginBottom = '6px';
            p.textContent = item.text;
            
            if (item.color === 'ok') {
                p.style.color = 'var(--neon-green)';
                p.style.textShadow = 'var(--glow-green)';
            } else if (item.color === 'warn') {
                p.style.color = 'var(--neon-yellow)';
            } else {
                p.style.color = 'var(--text-gray)';
            }
            
            logBox.appendChild(p);
            logBox.scrollTop = logBox.scrollHeight;
            
            idx++;
            setTimeout(addLogLine, 400 + Math.random() * 300);
        }

        addLogLine();
    });
}

// --- 11. NAV AND AUDIO CONTROLS INTERACTIVE TOGGLES ---
function setupControlsAndNav() {
    const soundBtn = document.getElementById('sound-toggle');
    const matrixBtn = document.getElementById('matrix-toggle');
    
    const matrix = new MatrixSystem('matrix-canvas');
    new ParticlesSystem('particle-canvas');

    soundBtn.addEventListener('click', () => {
        const active = SoundSynth.toggle();
        if (active) {
            soundBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> AUD: ON';
            soundBtn.classList.add('active');
        } else {
            soundBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> AUD: OFF';
            soundBtn.classList.remove('active');
        }
    });

    matrixBtn.addEventListener('click', () => {
        if (matrix.active) {
            matrix.stop();
            matrixBtn.innerHTML = '<i class="fa-solid fa-code"></i> MATRIX: OFF';
            matrixBtn.classList.remove('active');
            document.getElementById('matrix-canvas').style.opacity = '0.0';
        } else {
            matrix.start();
            matrixBtn.innerHTML = '<i class="fa-solid fa-code-branch"></i> MATRIX: ON';
            matrixBtn.classList.add('active');
            document.getElementById('matrix-canvas').style.opacity = '0.25';
        }
    });

    const mobileBtn = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    mobileBtn.addEventListener('click', () => {
        navMenu.classList.toggle('open');
        mobileBtn.innerHTML = navMenu.classList.contains('open') 
            ? '<i class="fa-solid fa-xmark"></i>' 
            : '<i class="fa-solid fa-bars"></i>';
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            navMenu.classList.remove('open');
            mobileBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        });
    });
}

// --- 12. PROJECT DETAIL MODALS DATABASE ---
const ProjectData = {
    "max-ai": {
        title: "MAX AI – Advanced AI Assistant",
        stack: "Python, Flask, JavaScript, Gemini AI",
        desc: "A next-generation AI-powered virtual assistant featuring conversational intelligence, automation capabilities, productivity tools, and a modern dashboard interface.",
        features: [
            "AI-powered natural language conversations",
            "Smart automated task scripting",
            "Real-time interactive dashboard",
            "Productivity widget utilities (notes, logs)",
            "Responsive cyberpunk glass interface"
        ],
        spec: {
            "Module": "AI_MAX_CORE",
            "Security": "Encrypted SSL / CORS Protected",
            "Response Latency": "Sub-80ms Node latency",
            "LLM Integrations": "Gemini-1.5-Flash via API"
        }
    },
    "comm-hub": {
        title: "Community Hub – Local Problem Solver",
        stack: "HTML5, CSS3, JavaScript, SQLite",
        desc: "A localized civic reporting and resolution application designed to empower citizens to report community issues, coordinate local aid, and track municipality repairs.",
        features: [
            "Civic issue logging with geological tags",
            "Upvote and community petition systems",
            "Municipal dispatcher console mockup",
            "Secured user database profiles",
            "Real-time ticket lifecycle updates"
        ],
        spec: {
            "Module": "COMM_NODE_HUB",
            "Database engine": "SQLite / Local Store",
            "Deployment State": "Localhost Sandbox",
            "Encryption Key": "SHA-256 Hashes"
        }
    },
    "timetable": {
        title: "College Timetable Management System",
        stack: "Java, MySQL, GridEngine",
        desc: "An automated schedule generator that handles multiple university cohorts, resolves room/instructor conflicts, and manages semester calendars.",
        features: [
            "Conflict resolution algorithms",
            "Syllabus cohort coordination panels",
            "MySQL database record sync",
            "CSV export scheduler logs",
            "Classroom capacity warnings"
        ],
        spec: {
            "Module": "GRID_TIME_SYS",
            "Database Engine": "MySQL Relational",
            "Algorithmic Class": "Backtracking / Grid Optimizer",
            "Compliance": "Department Standard Core"
        }
    },
    "attendance": {
        title: "Student Attendance Management System",
        stack: "Python, OpenCV, SecStorage",
        desc: "A secure face-recognition logging system that maps students as they walk in, logs timestamps, and sends encrypted audit records.",
        features: [
            "OpenCV Haar-Cascade mapping",
            "Real-time camera scanner pipeline",
            "Attendance history grid widgets",
            "Encrypted student data records",
            "Automated CSV email reports"
        ],
        spec: {
            "Module": "FACIAL_SCAN_SEC",
            "Computer Vision": "OpenCV v4.8",
            "Confidence rate": "98.2% Accurate match",
            "Storage Standard": "AES Encrypted Binary Logs"
        }
    },
    "id-gen": {
        title: "College ID Card Generator",
        stack: "HTML5, JavaScript Canvas, PDF_Pack",
        desc: "An automated graphic ID system that takes student profiles, generates custom physical templates with barcode grids, and outputs print-ready PDFs.",
        features: [
            "HTML5 canvas render layer",
            "Automated unique barcode encoder",
            "Student profile photo overlay",
            "PDF output document compiler",
            "Batch printing queue nodes"
        ],
        spec: {
            "Module": "IDENT_GEN_SYS",
            "Canvas Engine": "HTML5 Canvas 2D Context",
            "Barcode Encoding": "Code-128 standard",
            "Export Speed": "Instant compile to PDF"
        }
    }
};

function setupDetailsModal() {
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const modalContent = document.getElementById('modal-body-content');

    document.querySelectorAll('.open-details-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const projId = btn.getAttribute('data-project');
            const data = ProjectData[projId];
            if (!data) return;

            SoundSynth.playClick();

            let featuresHTML = "";
            data.features.forEach(f => {
                featuresHTML += `<li><i class="fa-solid fa-circle-notch" style="color: var(--neon-purple); margin-right: 8px;"></i> ${f}</li>`;
            });

            let specsHTML = "";
            for (const [key, value] of Object.entries(data.spec)) {
                specsHTML += `
                    <div class="modal-spec-row">
                        <span class="modal-spec-label">${key.toUpperCase()}</span>
                        <span class="modal-spec-val">${value}</span>
                    </div>
                `;
            }

            modalContent.innerHTML = `
                <div style="font-family: var(--font-title); color: var(--text-white); margin-bottom: 20px;">
                    <span style="font-family: var(--font-mono); font-size: 11px; color: var(--neon-purple);">PROJECT_SPEC_DATA // CLASSIFIED</span>
                    <h2 style="font-size: 26px; border-bottom: 1px solid var(--neon-blue); padding-bottom: 10px; margin-top: 5px;">${data.title}</h2>
                </div>
                <div class="modal-body-grid">
                    <div>
                        <div class="featured-preview" style="height: 180px; margin-bottom: 20px;">
                            <div class="project-hologram"></div>
                            <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle, rgba(0,240,255,0.05) 0%, transparent 70%);">
                                <i class="fa-solid fa-microchip" style="font-size: 50px; color: rgba(0, 240, 255, 0.25); animation: pulse 2s infinite;"></i>
                            </div>
                        </div>
                        <h4 style="font-family: var(--font-mono); color: var(--neon-blue); margin-bottom: 10px;">TECHNOLOGY SPECIFICATIONS</h4>
                        <div class="modal-tech-specs">
                            ${specsHTML}
                        </div>
                    </div>
                    <div>
                        <h4 style="font-family: var(--font-mono); color: var(--neon-blue); margin-bottom: 10px;">PROJECT OVERVIEW</h4>
                        <p style="font-size: 14px; color: var(--text-gray); margin-bottom: 20px; line-height: 1.5;">${data.desc}</p>
                        
                        <h4 style="font-family: var(--font-mono); color: var(--neon-purple); margin-bottom: 10px;">CORE CAPABILITIES</h4>
                        <ul style="list-style: none; padding-left: 0; font-size: 13px; color: var(--text-white); line-height: 1.8; margin-bottom: 30px;">
                            ${featuresHTML}
                        </ul>
                        
                        <div class="project-links" style="margin-top: 0;">
                            <a href="https://github.com/sriramulaarun" target="_blank" class="cyber-btn btn-filled hover-target" style="flex: 1; text-align: center; font-size: 11px; padding: 10px;"><i class="fa-brands fa-github"></i> REPO_SRC</a>
                            <a href="#" class="cyber-btn purple-btn hover-target" style="flex: 1; text-align: center; font-size: 11px; padding: 10px;"><i class="fa-solid fa-desktop"></i> LIVE_DEMO</a>
                        </div>
                    </div>
                </div>
            `;

            modalContent.querySelectorAll('.hover-target').forEach(el => {
                el.addEventListener('mouseenter', () => {
                    SoundSynth.playHover();
                    const ring = document.getElementById('cursor-ring');
                    ring.classList.add('cursor-hovering');
                });
                el.addEventListener('mouseleave', () => {
                    const ring = document.getElementById('cursor-ring');
                    ring.classList.remove('cursor-hovering');
                });
                el.addEventListener('click', () => {
                    SoundSynth.playClick();
                });
            });

            modal.classList.add('active');
        });
    });

    function closeModal() {
        SoundSynth.playClick();
        modal.classList.remove('active');
    }

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

function setupHeroRobotHovers() {
    // Hologram scaling response inside 3D environment on button hovers
    const btns = document.querySelectorAll('#hero .cyber-btn');
    btns.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            if (window.robotScene && typeof window.robotScene.toggleHoloHUD === 'function') {
                window.robotScene.toggleHoloHUD(true);
            }
        });
        btn.addEventListener('mouseleave', () => {
            if (window.robotScene && typeof window.robotScene.toggleHoloHUD === 'function') {
                window.robotScene.toggleHoloHUD(false);
            }
        });
    });
}

// --- 13. RUN INITIALIZATIONS ---
document.addEventListener('DOMContentLoaded', () => {
    setupControlsAndNav();
    setupCustomCursor();
    setupAutoTyping();
    setupCardTilts();
    setupTerminalLogs();
    setupDetailsModal();
    setupHeroRobotHovers();
    runBootSequence();
});
