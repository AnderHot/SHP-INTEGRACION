document.addEventListener('DOMContentLoaded', function() {

    // --- Lógica de Modales y Sonidos (sin cambios) ---
    const openModalButtons = document.querySelectorAll('[data-modal-target]');
    const closeModalButtons = document.querySelectorAll('[data-modal-close]');
    const openModal = (modal) => { if (modal == null) return; modal.classList.add('active'); document.body.style.overflow = 'hidden'; };
    const closeModal = (modal) => { if (modal == null) return; modal.classList.remove('active'); document.body.style.overflow = ''; };
    openModalButtons.forEach(button => { button.addEventListener('click', () => { const modal = document.querySelector(button.dataset.modalTarget); openModal(modal); }); });
    closeModalButtons.forEach(button => { button.addEventListener('click', () => { const modal = button.closest('.modal'); closeModal(modal); }); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const activeModal = document.querySelector('.modal.active'); closeModal(activeModal); } });
    const backgroundAudio = document.getElementById('background-audio');
    const hoverAudio = document.getElementById('hover-sound');
    const clickAudio = document.getElementById('click-sound');
    const fallbackPlay = () => { if (backgroundAudio && backgroundAudio.paused) { backgroundAudio.play().catch(error => console.error("Error al reproducir audio:", error)); } document.body.removeEventListener('click', fallbackPlay); };
    const tryAutoplay = () => { if (!backgroundAudio) return; const promise = backgroundAudio.play(); if (promise !== undefined) { promise.then(() => { document.body.removeEventListener('click', fallbackPlay); }).catch(error => { console.info("Autoplay bloqueado. Se requiere clic."); }); } };
    tryAutoplay(); document.body.addEventListener('click', fallbackPlay);
    const hoverableElements = document.querySelectorAll('.rule-card, .recruiter-card, .btn-inferno, .outfit-card');
    hoverableElements.forEach(element => { element.addEventListener('mouseenter', () => { if (hoverAudio) { hoverAudio.currentTime = 0; hoverAudio.play(); } }); });
    const externalLinks = document.querySelectorAll('.recruiter-card a, .robux-button, a.btn-inferno');
    externalLinks.forEach(link => { link.addEventListener('click', function(event) { event.preventDefault(); const destination = this.href; if (clickAudio) { clickAudio.currentTime = 0; clickAudio.play(); setTimeout(() => { window.open(destination, '_blank'); }, 300); } else { window.open(destination, '_blank'); } }); });

    // --- LÓGICA PARA EFECTO PARALLAX 3D (SOLO EN ESCRITORIO) ---
    const parallaxContainer = document.getElementById('parallax-container');
    const fireCanvas = document.getElementById('fire-ash-canvas');
    if (window.innerWidth > 768 && parallaxContainer) {
        window.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;
            const moveX = (clientX - centerX) / centerX;
            const moveY = (clientY - centerY) / centerY;
            parallaxContainer.style.transform = `translate(${moveX * -15}px, ${moveY * -15}px)`;
            fireCanvas.style.transform = `translate(${moveX * 40}px, ${moveY * 40}px)`;
        });
    }

    // ==========================================================
    // --- ✅ FONDO DEFINITIVO: "LA FURIA DESATADA" (RELÁMPAGOS REALES Y OPTIMIZADOS) ---
    // ==========================================================
    const canvas = document.getElementById('fire-ash-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let bolts = [];
        let screenFlash = { alpha: 0 };

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        class LightningBolt {
            constructor(startX, startY, endX, endY, depth) {
                this.start = { x: startX, y: startY };
                this.end = { x: endX, y: endY };
                this.life = 1;
                this.depth = depth;
                this.path = this.createFractalPath();
                this.branches = [];
                this.createBranches();
            }

            createFractalPath() {
                const path = [this.start];
                let queue = [[this.start, this.end]];
                let segments = [];

                while (queue.length > 0) {
                    const [start, end] = queue.pop();
                    const dx = end.x - start.x;
                    const dy = end.y - start.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 25) {
                        segments.push([start, end]);
                        continue;
                    }

                    const midX = start.x + dx * 0.5 + (Math.random() - 0.5) * distance * 0.4;
                    const midY = start.y + dy * 0.5 + (Math.random() - 0.5) * distance * 0.4;
                    const mid = { x: midX, y: midY };

                    queue.push([start, mid]);
                    queue.push([mid, end]);
                }
                
                segments.sort((a, b) => a[0].y - b[0].y);
                segments.forEach(seg => path.push(seg[1]));
                return path;
            }

            createBranches() {
                if (this.depth > 0) {
                    for (let i = 0; i < this.path.length - 1; i++) {
                        if (Math.random() < 0.2) {
                            const start = this.path[i];
                            const angle = Math.atan2(this.path[i+1].y - start.y, this.path[i+1].x - start.x);
                            const branchAngle = angle + (Math.random() - 0.5) * 1.5;
                            const branchLength = Math.random() * (canvas.height - start.y) * 0.3 + 20;
                            const endX = start.x + Math.cos(branchAngle) * branchLength;
                            const endY = start.y + Math.sin(branchAngle) * branchLength;
                            this.branches.push(new LightningBolt(start.x, start.y, endX, endY, this.depth - 1));
                        }
                    }
                }
            }

            update() {
                this.life -= 0.01;
                this.branches.forEach(branch => branch.update());
            }

            draw() {
                ctx.save();
                ctx.globalAlpha = this.life;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';

                for (const branch of this.branches) {
                    branch.draw();
                }

                ctx.beginPath();
                ctx.moveTo(this.path[0].x, this.path[0].y);
                for (let i = 1; i < this.path.length; i++) {
                    ctx.lineTo(this.path[i].x, this.path[i].y);
                }

                const width = this.depth * 2 + 1;
                
                // Capa 1: Aura Roja Masiva
                ctx.strokeStyle = 'rgba(255, 0, 0, 0.15)';
                ctx.lineWidth = width * 7;
                ctx.stroke();

                // Capa 2: Resplandor Naranja
                ctx.strokeStyle = 'rgba(255, 100, 0, 0.4)';
                ctx.lineWidth = width * 3;
                ctx.stroke();
                
                // Capa 3: Núcleo Blanco Incandescente
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = width;
                ctx.stroke();

                ctx.restore();
            }
        }

        function triggerLightningStorm() {
            const stormCount = Math.floor(Math.random() * 2) + 1; // 1 o 2 rayos por tormenta
            for (let i = 0; i < stormCount; i++) {
                const startX = Math.random() * canvas.width;
                const endX = startX + (Math.random() - 0.5) * 400;
                bolts.push(new LightningBolt(startX, 0, endX, canvas.height, 3));
            }
            screenFlash.alpha = 0.5; // Activa el flash
        }

        let lastTime = 0;
        let stormTimer = 0;
        let nextStormTime = Math.random() * 2000 + 1000;

        function animate(currentTime) {
            const deltaTime = currentTime - lastTime;
            lastTime = currentTime;
            stormTimer += deltaTime;

            // Limpieza optimizada con estela
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Flash de pantalla
            if (screenFlash.alpha > 0) {
                ctx.fillStyle = `rgba(255, 255, 255, ${screenFlash.alpha})`;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                screenFlash.alpha -= 0.05;
            }

            // Crear tormentas con temporizador
            if (stormTimer > nextStormTime) {
                triggerLightningStorm();
                stormTimer = 0;
                nextStormTime = Math.random() * 4000 + 2000; // Siguiente tormenta en 2-6 segundos
            }
            
            bolts.forEach((bolt, index) => {
                bolt.update();
                bolt.draw();
                if (bolt.life <= 0) {
                    bolts.splice(index, 1);
                }
            });

            requestAnimationFrame(animate);
        }
        animate(0);
    }
});