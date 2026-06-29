document.addEventListener("DOMContentLoaded", () => {

    // ── NAVBAR: fondo al hacer scroll ─────────────────────────────────────────
    const header = document.querySelector('.main-header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 40);
    });

    // ── ATRIBUTOS: aparición de tarjetas al hacer scroll ──────────────────────
    const cards = document.querySelectorAll('.attr-card');
    const attrSection = document.querySelector('.attributes');

    if (attrSection) {
        const attrObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    attrSection.classList.add('attributes--visible');
                    cards.forEach((card, i) => {
                        setTimeout(() => card.classList.add('attr-card--visible'), i * 150);
                    });
                    attrObserver.unobserve(attrSection);
                }
            });
        }, { threshold: 0.2 });

        attrObserver.observe(attrSection);
    }

    // ── FEATURE SECTION: entrada + acordeones ────────────────────────────────
    const featureSection = document.querySelector('.feature-section');
    const featureImg     = document.querySelector('.feature-img');
    const featureContent = document.querySelector('.feature-content');

    if (featureSection && featureImg && featureContent) {
        featureImg.style.opacity    = '0';
        featureImg.style.transform  = 'scale(1.04)';
        featureImg.style.transition = 'opacity 1.4s cubic-bezier(0.25, 1, 0.5, 1), transform 1.6s cubic-bezier(0.25, 1, 0.5, 1)';
        featureContent.style.opacity    = '0';
        featureContent.style.transform  = 'translateY(20px)';
        featureContent.style.transition = 'opacity 1.1s cubic-bezier(0.25, 1, 0.5, 1) 0.3s, transform 1.2s cubic-bezier(0.25, 1, 0.5, 1) 0.3s';

        const featureObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    featureImg.style.opacity   = '1';
                    featureImg.style.transform = 'scale(1)';
                    featureContent.style.opacity   = '1';
                    featureContent.style.transform = 'translateY(0)';
                    featureObserver.unobserve(featureSection);
                }
            });
        }, { threshold: 0.15 });

        featureObserver.observe(featureSection);
    }

    // Acordeones: toggle exclusivo (solo uno abierto a la vez)
    document.querySelectorAll('.accordion-header').forEach(btn => {
        btn.addEventListener('click', () => {
            const acc      = btn.closest('.accordion');
            const isActive = acc.classList.contains('active');
            document.querySelectorAll('.accordion').forEach(a => {
                a.classList.remove('active');
                a.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
            });
            if (!isActive) {
                acc.classList.add('active');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });

    // ── DESPIECE 360° ────────────────────────────────────────────────────────
    const TOTAL_FRAMES = 24;

    const framePaths = Array.from({ length: TOTAL_FRAMES }, (_, i) =>
        `assets/img/img${String(i + 1).padStart(2, '0')}.png`
    );

    const frameCache = framePaths.map(src => {
        const img = new Image();
        img.src = src;
        return img;
    });

    const despieceImg = document.getElementById('despiece-img');
    const scrollCont  = document.querySelector('.scroll-container');

    // Rangos de activación por tarjeta (frame 0 = img01, frame 23 = img24)
    const cardRanges = [
        { id: 'card-1', min:  0, max:  1  },  // img01–img02
        { id: 'card-2', min:  2, max:  3  },  // img03–img04
        { id: 'card-3', min:  4, max:  9  },  // img05–img10
        { id: 'card-4', min: 10, max: 13  },  // img11–img14
        { id: 'card-5', min: 14, max: 21  },  // img15–img22
        { id: 'card-6', min: 22, max: 23  },  // img23–img24
    ];

    // ── Calcula y dibuja los paths SVG de los conectores ─────────────────
    // Path: anclaje → H1 horizontal → 45° diagonal → H2 horizontal → tarjeta.
    // Por defecto el dot de anclaje está en la superficie del producto.
    // Si un anchor tiene data-at-elbow="true", el dot se reposiciona al
    // segundo quiebre (codo de la diagonal) en lugar de estar en el producto.
    function buildConnectorPaths() {
        const stickyEl  = document.querySelector('.sticky-content');
        const pvEl      = document.querySelector('.product-viewer');
        if (!stickyEl || !pvEl) return;

        const stickyRect = stickyEl.getBoundingClientRect();
        const pvRect     = pvEl.getBoundingClientRect();
        const H1 = 28; // px del tramo horizontal inicial desde el anclaje

        cardRanges.forEach(({ id }, i) => {
            const n      = i + 1;
            const anchor = document.getElementById(`anchor-${n}`);
            const card   = document.getElementById(`card-${n}`);
            const path   = document.getElementById(`path-${n}`);
            if (!anchor || !card || !path) return;

            const aRect = anchor.getBoundingClientRect();
            const cRect = card.getBoundingClientRect();

            // Coordenadas en espacio del SVG (= sticky-content)
            const ax = aRect.left + aRect.width  / 2 - stickyRect.left;
            const ay = aRect.top  + aRect.height / 2 - stickyRect.top;
            const cx = cRect.left                    - stickyRect.left;
            const cy = cRect.top  + cRect.height / 2 - stickyRect.top;

            const dy  = cy - ay;
            const bx1 = ax + H1;
            const by1 = ay;
            const bx2 = bx1 + Math.abs(dy);
            const by2 = cy;

            const d = bx2 >= cx
                ? `M ${ax} ${ay} L ${cx} ${cy}`
                : `M ${ax} ${ay} L ${bx1} ${by1} L ${bx2} ${by2} L ${cx} ${cy}`;

            path.setAttribute('d', d);

            // Si el anchor lleva data-at-elbow, reposicionarlo al segundo quiebre
            if (anchor.dataset.atElbow === 'true') {
                const localX = bx2 - (pvRect.left - stickyRect.left);
                const localY = by2 - (pvRect.top  - stickyRect.top);
                anchor.style.left = localX + 'px';
                anchor.style.top  = localY + 'px';
            }
        });
    }

    // Entrada de la sección: glow + imagen + paths
    const despieceGlow = document.querySelector('.despiece-glow');
    if (despieceGlow && scrollCont) {
        const entryObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const visible = entry.isIntersecting;
                despieceGlow.classList.toggle('despiece-glow--visible', visible);
                if (visible) {
                    buildConnectorPaths();
                    // Título: fade-in con leve delay
                    const despieceTitle = document.querySelector('.despiece-title');
                    if (despieceTitle) {
                        setTimeout(() => despieceTitle.classList.add('despiece-title--visible'), 80);
                    }
                    setTimeout(() => {
                        despieceImg && despieceImg.classList.add('despiece-img--visible');
                    }, 120);
                }
            });
        }, { threshold: 0.05 });
        entryObserver.observe(scrollCont);
    }

    // Recalcular paths si cambia el tamaño de la ventana
    window.addEventListener('resize', buildConnectorPaths, { passive: true });

    if (scrollCont && despieceImg) {
        let targetFrame  = 0;
        let currentFrame = 0;
        let lastShown    = -1;
        let rafId        = null;

        const lerp = (a, b, t) => a + (b - a) * t;

        function animate() {
            currentFrame = lerp(currentFrame, targetFrame, 0.07);
            const frame  = Math.min(Math.round(currentFrame), TOTAL_FRAMES - 1);

            if (frame !== lastShown) {
                despieceImg.src = frameCache[frame].src;
                lastShown = frame;

                // Activar/desactivar tarjeta + anclaje + path al mismo tiempo
                cardRanges.forEach(({ id, min, max }, i) => {
                    const n       = i + 1;
                    const isActive = frame >= min && frame <= max;
                    const card    = document.getElementById(id);
                    const anchor  = document.getElementById(`anchor-${n}`);
                    const path    = document.getElementById(`path-${n}`);
                    if (card)   card.classList.toggle('active', isActive);
                    if (anchor) anchor.classList.toggle('active', isActive);
                    if (path)   path.classList.toggle('active', isActive);
                });
            }

            if (Math.abs(currentFrame - targetFrame) > 0.05) {
                rafId = requestAnimationFrame(animate);
            } else {
                rafId = null;
            }
        }

        window.addEventListener('scroll', () => {
            const top      = scrollCont.getBoundingClientRect().top;
            const total    = scrollCont.offsetHeight - window.innerHeight;
            const progress = Math.min(Math.max(-top / total, 0), 1);
            targetFrame    = progress * (TOTAL_FRAMES - 1);
            if (!rafId) rafId = requestAnimationFrame(animate);
        }, { passive: true });
    }

});

