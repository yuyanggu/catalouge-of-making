// Tailwind Config
tailwind.config = {
    theme: {
        extend: {
            colors: {
                'text-paragraph-1': '#EEEEEE',
                'text-on-accent-1': '#898891',
                'border-gray': '#2d2d2d',
                'border-card': '#333333',
            },
            fontFamily: {
                'sometype': ['Sometype Mono', 'monospace'],
                'eb-garamond': ['EB Garamond', 'serif'],
                'stack-sans': ['Stack Sans Text', 'sans-serif'],
            }
        }
    }
}

// Back to top functionality
document.getElementById('backToTop').addEventListener('click', function () {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// Card hover interactions
// Card hover interactions with VanillaTilt
VanillaTilt.init(document.querySelectorAll(".experiment-card"), {
    max: 10,
    speed: 400,
    glare: true,
    "max-glare": 0.2,
    scale: 1
});

// Cursor glow effect for cards
const experimentCards = document.querySelectorAll('.experiment-card');
experimentCards.forEach(card => {
    const cursorGlow = card.querySelector('.card-cursor-glow');

    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        cursorGlow.style.left = `${x}px`;
        cursorGlow.style.top = `${y}px`;
    });

    card.addEventListener('mouseleave', () => {
        cursorGlow.style.opacity = '0';
    });
});

// Intro text scroll animation
const introText = document.querySelector('.intro-text');
if (introText) {
    // Split text into lines
    const split = new SplitType(introText, { types: 'lines' });

    const introObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Animate each line with a stagger
                split.lines.forEach((line, index) => {
                    line.style.animationDelay = `${index * 0.2}s`;
                    line.classList.add('animate-reveal');
                });
                introObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 }); // Trigger when 10% visible

    introObserver.observe(introText);
}

// Italic headers scroll animation
const italicHeaders = document.querySelectorAll('.italic-text');
const headerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = ''; // Remove inline opacity to ensure animation takes over
            entry.target.classList.add('animate-reveal');
            headerObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

italicHeaders.forEach(header => {
    header.style.opacity = '0'; // Ensure it's hidden initially
    headerObserver.observe(header);
});

// Experiment Cards Staggered Animation
const cards = document.querySelectorAll('.experiment-card');
const introHeader = document.getElementById('intro-header');

if (introHeader) {
    const introHeaderObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            // Trigger when 60% of the header is scrolled out (40% remaining visible)
            // We check if we are scrolling down (top < 0) and ratio is around 0.4 or less

            if (entry.boundingClientRect.top < 0 && entry.intersectionRatio <= 0.8) {
                // Trigger animation for all cards
                cards.forEach((card, index) => {
                    const delay = (index % 5) * 0.1; // Stagger every 5 cards
                    card.style.animationDelay = `${delay}s`;
                    card.style.opacity = ''; // Remove inline opacity
                    card.classList.add('animate-reveal');

                    // Clean up animation after it finishes to allow vanilla-tilt to work
                    card.addEventListener('animationend', () => {
                        // Ensure opacity is 1
                        card.style.opacity = '1';

                        // Remove the animation class
                        card.classList.remove('animate-reveal');
                        card.style.animationDelay = '';

                        card.style.transform = 'none';
                        void card.offsetWidth;

                        card.style.transition = 'transform 0.5s ease, opacity 0.5s ease';

                        // After a short timeout, remove the transition so tilt is snappy again
                        setTimeout(() => {
                            card.style.transition = '';
                        }, 500);

                    }, { once: true });
                });

                // Disconnect observer after triggering
                introHeaderObserver.disconnect();
            }
        });
    }, { threshold: 0.4 }); // Trigger when 40% is visible (60% scrolled out)

    introHeaderObserver.observe(introHeader);
} else {
    // Fallback if header not found (shouldn't happen based on plan)
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const cardIndex = Array.from(cards).indexOf(entry.target);
                const delay = (cardIndex % 5) * 0.1;
                entry.target.style.animationDelay = `${delay}s`;
                entry.target.style.opacity = '';
                entry.target.classList.add('animate-reveal');
                cardObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    cards.forEach(card => {
        cardObserver.observe(card);
    });
}

// Ensure cards are hidden initially
cards.forEach(card => {
    card.style.opacity = '0';
});

// Lenis Initialization
const lenis = new Lenis()

function raf(time) {
    lenis.raf(time)
    requestAnimationFrame(raf)
}

requestAnimationFrame(raf)

// Card click navigation
document.querySelectorAll('.experiment-card').forEach(card => {
    card.style.cursor = 'pointer'; // Make it look clickable
    card.addEventListener('click', (e) => {
        const targetId = card.getAttribute('data-target');
        if (targetId) {
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                lenis.scrollTo(targetSection, {
                    offset: -50, // Optional offset for better positioning
                    duration: 1.5, // Smooth scroll duration
                    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) // Consistent easing
                });
            }
        }
    });
});

// Lightbox Implementation
const lightbox = document.createElement('div');
lightbox.id = 'lightbox';
lightbox.innerHTML = `
    <div id="lightbox-close"></div>
    <img id="lightbox-content" src="" alt="Lightbox Content">
`;
document.body.appendChild(lightbox);

const lightboxContent = lightbox.querySelector('#lightbox-content');
const lightboxClose = lightbox.querySelector('#lightbox-close');

function openLightbox(source, isVideo = false) {
    const currentContent = lightbox.querySelector('#lightbox-content');
    let newContent;

    if (isVideo) {
        if (currentContent && currentContent.tagName === 'VIDEO') {
            newContent = currentContent;
        } else {
            newContent = document.createElement('video');
            newContent.controls = true;
            newContent.autoplay = true;
            newContent.loop = true;
            newContent.muted = true;
            newContent.id = 'lightbox-content';

            // Force video to stay muted
            newContent.addEventListener('volumechange', function () {
                if (!this.muted) {
                    this.muted = true;
                }
            });

            if (currentContent) {
                lightbox.replaceChild(newContent, currentContent);
            } else {
                lightbox.appendChild(newContent);
            }
        }
    } else {
        if (currentContent && currentContent.tagName === 'IMG') {
            newContent = currentContent;
        } else {
            newContent = document.createElement('img');
            newContent.id = 'lightbox-content';
            if (currentContent) {
                lightbox.replaceChild(newContent, currentContent);
            } else {
                lightbox.appendChild(newContent);
            }
        }
    }

    newContent.src = source;
    lightbox.classList.add('active');
    lenis.stop(); // Stop scrolling
}

function closeLightbox() {
    lightbox.classList.remove('active');
    lenis.start(); // Resume scrolling

    // Pause video if it exists
    const video = lightbox.querySelector('video');
    if (video) {
        video.pause();
        video.src = '';
    }
}

// Event listeners for closing
lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
        closeLightbox();
    }
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
    }
});

// Add click listeners to experiment images and videos using event delegation
document.addEventListener('click', (e) => {
    // Check if the clicked element is an image or video inside .section-large
    // We use .closest() to handle clicks on elements wrapped in other containers if needed,
    // but here we target the img/video directly as per previous logic.
    // However, to be safe, let's check if the target matches our criteria.

    const target = e.target;

    // Check if the clicked element is inside a figure in .section-large
    const figure = target.closest('.section-large figure, .rm-panel figure, .rm-panel-image-full, .rm-closing-video');

    if (figure) {
        const img = figure.querySelector('img.img-responsive');
        const video = figure.querySelector('video.img-responsive');
        const media = img || video;

        if (media) {
            e.preventDefault(); // Prevent default behavior if any
            e.stopPropagation(); // Prevent bubbling

            const isVideo = !!video;
            let source = '';

            if (isVideo) {
                const sourceElement = video.querySelector('source');
                source = sourceElement ? sourceElement.src : video.src;
            } else {
                source = img.src;
            }

            openLightbox(source, isVideo);
        }
    }
});

// ========================================
// NAVIGATION SWITCHER LOGIC
// ========================================

const navSwitcher = document.getElementById('nav-switcher');
const navButtons = navSwitcher.querySelectorAll('.nav-button');
const navPill = navSwitcher.querySelector('.nav-pill');
const navGlow = navSwitcher.querySelector('.nav-glow');
const introSection = document.querySelector('.intro-section');

// 1. Visibility Logic
// Show nav when intro-section comes into view
if (introSection && navSwitcher) {
    const navVisibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Hide when intro is visible (we haven't scrolled past it yet)
                navSwitcher.classList.remove('visible');
            } else {
                // Check if we are above the intro section (scrolled up)
                // entry.boundingClientRect.top > 0 means the element is below the viewport (we are above it)

                if (entry.boundingClientRect.top > 0) {
                    navSwitcher.classList.remove('visible');
                } else {
                    // We are below the intro section (scrolled past it), show it
                    navSwitcher.classList.add('visible');
                }
            }
        });
    }, { threshold: 0, rootMargin: "0px 0px 0px 0px" });

    navVisibilityObserver.observe(introSection);
}

// 2. Active State & Pill Logic
function updatePill(activeButton) {
    if (activeButton) {
        const rect = activeButton.getBoundingClientRect();
        const parentRect = activeButton.parentElement.getBoundingClientRect();

        // Calculate position relative to the container
        const left = rect.left - parentRect.left;
        const width = rect.width;

        navPill.style.width = `${width}px`;
        navPill.style.transform = `translateX(${left}px)`;
        navPill.style.opacity = '1';

        // Update Glow
        if (navGlow) {
            navGlow.style.width = `${width * 1.6}px`; // 2x the original size (was 0.8, now 1.6)
            // Center it
            const glowLeft = left - (width * 0.3); // Center by offsetting negative
            navGlow.style.transform = `translateX(${glowLeft}px)`;
            navGlow.style.opacity = '1';
        }

        navButtons.forEach(btn => btn.classList.remove('active'));
        activeButton.classList.add('active');
    } else {
        navPill.style.opacity = '0';
        if (navGlow) navGlow.style.opacity = '0';
        navButtons.forEach(btn => btn.classList.remove('active'));
    }
}

// Observe sections to update active state
const sectionObserverOptions = {
    threshold: 0,
    rootMargin: "-45% 0px -45% 0px"
};

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const targetId = '#' + entry.target.id;
            const correspondingButton = Array.from(navButtons).find(btn => btn.getAttribute('data-target') === targetId);
            if (correspondingButton) {
                updatePill(correspondingButton);
            }
        }
    });
}, sectionObserverOptions);

// Observe all experiment sections (sem 1 + sem 2 RM hero)
document.querySelectorAll('.section-large[id^="experiment-"], #experiment-6').forEach(section => {
    sectionObserver.observe(section);
});

// ========================================
// PART TWO — fade-in on scroll
// ========================================
const rmFadeTargets = document.querySelectorAll('.rm-fade-target');
if (rmFadeTargets.length) {
    const rmFadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('rm-fade-in');
                rmFadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });

    rmFadeTargets.forEach(el => rmFadeObserver.observe(el));
}

// Also observe intro section to clear active state if we scroll back up to it
const introObserverForPill = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            updatePill(null);
        }
    });
}, sectionObserverOptions);

if (introSection) {
    introObserverForPill.observe(introSection);
}


// 3. Click Navigation
navButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetId = button.getAttribute('data-target');
        const targetSection = document.querySelector(targetId);

        if (targetSection) {
            updatePill(button);

            lenis.scrollTo(targetSection, {
                offset: -100,
                duration: 1.5,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
            });
        }
    });
});

// ============================================================
// Part Three — Code as the Canvas flipbook (StPageFlip)
// ============================================================
(function initPublicationFlipbook() {
    const mount = document.getElementById('pub-flipbook');
    if (!mount || typeof St === 'undefined' || !St.PageFlip) return;

    const base = 'assets/publication/';
    const cover = { src: base + 'pub-01-cover.jpg', alt: 'Code as the Canvas front cover' };
    const back = { src: base + 'pub-13-back.jpg', alt: 'Code as the Canvas back cover' };
    const spreads = [
        { src: base + 'pub-02.jpg', alt: 'Spread two' },
        { src: base + 'pub-03.jpg', alt: 'Spread three' },
        { src: base + 'pub-04.jpg', alt: 'Spread four' },
        { src: base + 'pub-05.jpg', alt: 'Spread five' },
        { src: base + 'pub-06.jpg', alt: 'Spread six' },
        { src: base + 'pub-07.jpg', alt: 'Spread seven' },
        { src: base + 'pub-08.jpg', alt: 'Spread eight' },
        { src: base + 'pub-09.jpg', alt: 'Spread nine' },
        { src: base + 'pub-10.jpg', alt: 'Spread ten' },
        { src: base + 'pub-11.jpg', alt: 'Spread eleven' },
        { src: base + 'pub-12.jpg', alt: 'Spread twelve' }
    ];

    const pages = [];
    const cssRules = ['.pub-page { background-color: #0a0a0a; background-repeat: no-repeat; }'];

    let i = 0;
    const coverCls = `pub-page-${i++}`;
    cssRules.push(`.${coverCls} { background-image: url(${cover.src}); background-size: 100% 100%; background-position: center; }`);
    pages.push({ cls: coverCls, alt: cover.alt });

    spreads.forEach((s) => {
        const leftCls = `pub-page-${i++}`;
        const rightCls = `pub-page-${i++}`;
        cssRules.push(`.${leftCls} { background-image: url(${s.src}); background-size: 200% 100%; background-position: left center; }`);
        cssRules.push(`.${rightCls} { background-image: url(${s.src}); background-size: 200% 100%; background-position: right center; }`);
        pages.push({ cls: leftCls, alt: `${s.alt}, left page` });
        pages.push({ cls: rightCls, alt: `${s.alt}, right page` });
    });

    const backCls = `pub-page-${i++}`;
    cssRules.push(`.${backCls} { background-image: url(${back.src}); background-size: 100% 100%; background-position: center; }`);
    pages.push({ cls: backCls, alt: back.alt });

    const styleEl = document.createElement('style');
    styleEl.setAttribute('data-publication-flipbook', 'true');
    styleEl.textContent = cssRules.join('\n');
    document.head.appendChild(styleEl);

    // Preload every spread up-front so flipping never waits on a network fetch.
    // CSS background-images on hidden flipbook pages can be deferred by the
    // browser; forcing Image() loads guarantees they're in the cache.
    const preloadSources = [cover.src, back.src, ...spreads.map((s) => s.src)];
    preloadSources.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
    });

    pages.forEach((p) => {
        const el = document.createElement('div');
        el.className = `pub-page ${p.cls}`;
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', p.alt);
        mount.appendChild(el);
    });

    const flip = new St.PageFlip(mount, {
        width: 540,
        height: 765,
        size: 'fixed',
        showCover: true,
        drawShadow: true,
        maxShadowOpacity: 0.5,
        flippingTime: 500,
        usePortrait: false,
        startZIndex: 0,
        autoSize: false,
        mobileScrollSupport: true,
        clickEventForward: true,
        useMouseEvents: true,
        swipeDistance: 30,
        showPageCorners: true,
        disableFlipByClick: false,
        startPage: 0
    });

    flip.loadFromHTML(mount.querySelectorAll('.pub-page'));

    // Center the single cover / back-cover pages when the book is closed.
    // In 2-page landscape mode with showCover:true, the cover occupies only the
    // right slot (and back cover only the left), so the book appears offset.
    // Translate the stage wrapper by half a page width to re-center it, then
    // return to 0 once a real spread is open.
    const stage = mount.parentElement;
    const halfPage = 270;
    const lastPage = pages.length - 1;
    const setPosition = (pageNum) => {
        if (!stage) return;
        if (pageNum <= 0) stage.style.transform = `translateX(-${halfPage}px)`;
        else if (pageNum >= lastPage) stage.style.transform = `translateX(${halfPage}px)`;
        else stage.style.transform = 'translateX(0)';
    };
    flip.on('flip', (e) => setPosition(e.data));
})();
