// Script refactoré : gestion des questions, boutons "Non" fuyants, déclaration et célébration
let currentQuestion = 1;
const totalQuestions = 8;
let yesSizeMap = {}; // track size per yes button
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
let confettiController = null;

document.addEventListener('DOMContentLoaded', () => {
    initQuestions();
    initNoButtons();
    initProceedButton();
    // Start on question 1
    showQuestion(1);
});

function initQuestions() {
    for (let i = 1; i <= totalQuestions; i++) {
        const yes = document.getElementById('yesBtn' + i);
        const no = document.getElementById('noBtn' + i);
        yesSizeMap[i] = 18;
        if (yes) {
            yes.addEventListener('click', (e) => {
                e.preventDefault();
                if (i < totalQuestions) {
                    showQuestion(i + 1);
                } else {
                    showDeclaration();
                }
            });
        }

        if (no) {
            // Move on pointer enter or touchstart (keeps keyboard accessible)
            no.addEventListener('mouseenter', () => moveButton(no, i));
            no.addEventListener('touchstart', (ev) => { ev.preventDefault(); moveButton(no, i); }, {passive:false});
        }
    }
}

function initNoButtons() {
    // also handle final question buttons
    const noFinal = document.getElementById('noFinalBtn');
    if (noFinal) {
        noFinal.addEventListener('mouseenter', () => moveButton(noFinal, 'final'));
        noFinal.addEventListener('touchstart', (ev) => { ev.preventDefault(); moveButton(noFinal, 'final'); }, {passive:false});
    }

    const yesFinal = document.getElementById('yesFinalBtn');
    if (yesFinal) {
        yesFinal.addEventListener('click', (e) => { e.preventDefault(); celebrate(); });
    }
}

function initProceedButton() {
    const proceed = document.getElementById('proceedToFinal');
    if (proceed) {
        proceed.addEventListener('click', (e) => { e.preventDefault(); showFinalQuestion(); });
    }
}

function showQuestion(n) {
    currentQuestion = n;
    for (let i = 1; i <= totalQuestions; i++) {
        const q = document.getElementById('question' + i);
        if (q) {
            q.classList.add('hidden');
            q.classList.remove('fade-in');
            q.classList.remove('fade-out');
        }
    }

    const qn = document.getElementById('question' + n);
    if (qn) {
        qn.classList.remove('hidden');
        qn.classList.add('fade-in');
    }

    // update dots visual
    updateDots(n);
}

function updateDots(n) {
    const q = document.getElementById('question' + n);
    if (!q) return;
    const dots = q.querySelectorAll('.dot');
    dots.forEach((d, idx) => {
        d.classList.toggle('active', idx < n);
    });
}

function moveButton(btn, index) {
    const margin = isMobile ? 12 : 30;
    const rect = btn.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - margin;
    const maxY = window.innerHeight - rect.height - margin;

    let x = Math.random() * maxX;
    let y = Math.random() * maxY;

    x = Math.max(margin, Math.min(x, maxX));
    y = Math.max(margin, Math.min(y, maxY));

    btn.style.left = x + 'px';
    btn.style.top = y + 'px';
    btn.style.position = 'fixed';

    // Agrandir le bouton Oui correspondant si c'est une question
    if (index !== 'final') {
        const yesBtn = document.getElementById('yesBtn' + index);
        if (yesBtn) {
            yesSizeMap[index] = Math.min((yesSizeMap[index] || 18) + 2, 36);
            yesBtn.style.fontSize = yesSizeMap[index] + 'px';
            yesBtn.style.padding = Math.max(12, 12 + yesSizeMap[index] / 6) + 'px ' + Math.max(20, 28 + yesSizeMap[index] / 6) + 'px';
        }
    }
}

function showDeclaration() {
    // hide all questions
    for (let i = 1; i <= totalQuestions; i++) {
        const q = document.getElementById('question' + i);
        if (q) q.classList.add('hidden');
    }
    updateDots(totalQuestions);

    const declaration = document.getElementById('declaration');
    if (declaration) {
        declaration.classList.remove('hidden');
        declaration.classList.add('fade-in');
        declaration.focus();
    }
}

function showFinalQuestion() {
    const declaration = document.getElementById('declaration');
    if (declaration) declaration.classList.add('hidden');

    const final = document.getElementById('finalQuestion');
    if (final) {
        final.classList.remove('hidden');
        final.classList.add('fade-in');
    }
}

// Celebration: confettis + musique + message final
function celebrate() {
    const final = document.getElementById('finalQuestion');
    if (final) final.classList.add('fade-out');

    setTimeout(() => {
        if (final) final.classList.add('hidden');

        const celeb = document.getElementById('celebrationArea');
        if (celeb) {
            celeb.classList.remove('hidden');
            celeb.classList.add('fade-in');
        }

        // musique autorisée par interaction utilisateur (click)
        const music = document.getElementById('loveMusic');
        if (music) {
            music.volume = 0.3;
            music.play().catch(e => console.log('Lecture bloquée'));
        }

        // confettis
        launchConfetti();
    }, 450);
}

// Confetti system (kept lightweight)
function launchConfetti() {
    if (confettiController) return; // déjà lancé

    const canvas = document.getElementById('confetti');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    const confetti = [];
    const confettiCount = isMobile ? 60 : 130;
    const colors = ['#ff4d6d', '#ff758f', '#ffb3c1', '#ffc8dd', '#d63384'];

    class Confetto {
        constructor() {
            this.x = Math.random() * w;
            this.y = Math.random() * h - h;
            this.size = Math.random() * 8 + 5;
            this.speedY = Math.random() * 3 + 2;
            this.speedX = Math.random() * 2 - 1;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 8 - 4;
            this.opacity = 1;
        }
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotationSpeed;
            this.opacity -= 0.008;
            if (this.y > h || this.opacity <= 0) {
                this.y = -10;
                this.x = Math.random() * w;
                this.opacity = 1;
            }
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.restore();
        }
    }

    for (let i = 0; i < confettiCount; i++) confetti.push(new Confetto());

    let animationId = null;
    function animate() {
        ctx.clearRect(0, 0, w, h);
        confetti.forEach(c => { c.update(); c.draw(); });
        animationId = requestAnimationFrame(animate);
    }
    animate();

    // Arrête les confettis après 8s
    const stopId = setTimeout(() => {
        cancelAnimationFrame(animationId);
        canvas.style.display = 'none';
        confettiController = null;
        clearTimeout(stopId);
    }, 8000);

    confettiController = { cancel: () => { cancelAnimationFrame(animationId); confettiController = null; } };

    // resize handler
    function onResize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    window.addEventListener('resize', onResize, {passive: true});

    // Pause confetti if tab hidden
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && animationId) cancelAnimationFrame(animationId);
    });
}
