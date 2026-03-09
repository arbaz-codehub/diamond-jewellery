document.addEventListener('DOMContentLoaded', () => {

    // --- Hamburger Menu Toggle ---
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // --- Smooth Scrolling for anchor links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Dynamic Header Background ---
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.backgroundColor = 'rgba(11, 11, 12, 0.98)';
            header.style.backdropFilter = 'blur(15px)';
            header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
        } else {
            header.style.backgroundColor = 'rgba(11, 11, 12, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
            header.style.boxShadow = 'none';
        }
    });

    // --- Intersection Observer for Scroll Reveals ---
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Stop observing once revealed
            }
        });
    }, {
        root: null,
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- Lazy Loading Images ---
    const lazyImages = document.querySelectorAll('img.lazy');

    const lazyImageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;

                // Add loaded class after image has fully loaded
                img.onload = () => {
                    img.classList.add('loaded');
                };

                observer.unobserve(img);
            }
        });
    }, {
        root: null,
        threshold: 0.1,
        rootMargin: "0px 0px 300px 0px" // Load image a bit before it enters viewport
    });

    lazyImages.forEach(img => {
        lazyImageObserver.observe(img);
    });

    // --- Carousel Logic ---
    const track = document.getElementById('collections-track');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');

    if (track && prevBtn && nextBtn) {
        let currentIndex = 0;
        let startX;
        let isDragging = false;
        let currentTranslate = 0;
        let prevTranslate = 0;

        const updateCarousel = () => {
            const itemWidth = track.querySelector('.carousel-item').offsetWidth;
            const gap = 32; // 2rem gap
            // Calculate max index to prevent scrolling past the last item
            const visibleWidth = track.parentElement.offsetWidth;
            const totalWidth = track.scrollWidth;
            const maxTranslate = totalWidth - visibleWidth + (gap);

            let maxIndex = Math.ceil(maxTranslate / (itemWidth + gap));
            if (maxIndex < 0) maxIndex = 0;

            if (currentIndex < 0) currentIndex = 0;
            if (currentIndex > maxIndex) currentIndex = maxIndex;

            // Adjust translate based on index
            currentTranslate = currentIndex * -(itemWidth + gap);

            // Ensure we don't translate beyond the maximum possible scroll amount
            if (Math.abs(currentTranslate) > maxTranslate && maxTranslate > 0) {
                currentTranslate = -maxTranslate + gap;
            }

            prevTranslate = currentTranslate;
            track.style.transform = `translateX(${currentTranslate}px)`;
        };

        nextBtn.addEventListener('click', () => {
            track.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
            currentIndex++;
            updateCarousel();
        });

        prevBtn.addEventListener('click', () => {
            track.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
            currentIndex--;
            updateCarousel();
        });

        // Touch / Swipe Events
        track.addEventListener('touchstart', touchStart, { passive: true });
        track.addEventListener('touchend', touchEnd);
        track.addEventListener('touchmove', touchMove, { passive: true });

        // Mouse Events
        track.addEventListener('mousedown', touchStart);
        track.addEventListener('mouseup', touchEnd);
        track.addEventListener('mouseleave', () => {
            if (isDragging) touchEnd();
        });
        track.addEventListener('mousemove', touchMove);

        // Prevent image dragging logic intercepting swipe
        track.querySelectorAll('img').forEach(img => {
            img.addEventListener('dragstart', (e) => e.preventDefault());
        });

        function touchStart(event) {
            isDragging = true;
            startX = getPositionX(event);
            track.style.transition = 'none'; // Disable transition during drag
        }

        function touchEnd() {
            if (!isDragging) return;
            isDragging = false;
            const movedBy = currentTranslate - prevTranslate;
            track.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';

            if (movedBy < -50) currentIndex += 1; // swipe left (next)
            if (movedBy > 50) currentIndex -= 1; // swipe right (prev)

            updateCarousel();
        }

        function touchMove(event) {
            if (isDragging) {
                const currentPosition = getPositionX(event);
                currentTranslate = prevTranslate + currentPosition - startX;
                // Add some friction if scrolling past ends
                if (currentTranslate > 0 || currentTranslate < -(track.scrollWidth - track.parentElement.offsetWidth)) {
                    currentTranslate = prevTranslate + ((currentPosition - startX) * 0.3);
                }
                track.style.transform = `translateX(${currentTranslate}px)`;
            }
        }

        function getPositionX(event) {
            return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
        }

        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                track.style.transition = 'none';
                updateCarousel();
            }, 100);
        });

        // Auto-scroll logic
        let autoScrollInterval;

        const startAutoScroll = () => {
            clearInterval(autoScrollInterval);
            autoScrollInterval = setInterval(() => {
                if (!isDragging) {
                    track.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
                    const itemWidth = track.querySelector('.carousel-item').offsetWidth;
                    const gap = 32;
                    const visibleWidth = track.parentElement.offsetWidth;
                    const totalWidth = track.scrollWidth;
                    const maxTranslate = totalWidth - visibleWidth + gap;
                    let maxIndex = Math.ceil(maxTranslate / (itemWidth + gap));
                    if (maxIndex < 0) maxIndex = 0;

                    if (currentIndex >= maxIndex) {
                        currentIndex = 0;
                    } else {
                        currentIndex++;
                    }
                    updateCarousel();
                }
            }, 3500); // Scroll every 3.5 seconds
        };

        const stopAutoScroll = () => {
            clearInterval(autoScrollInterval);
        };

        // Pause auto-scroll on interaction
        track.addEventListener('touchstart', stopAutoScroll, { passive: true });
        track.addEventListener('mousedown', stopAutoScroll);
        track.addEventListener('touchend', startAutoScroll);
        track.addEventListener('mouseup', startAutoScroll);

        track.parentElement.addEventListener('mouseenter', stopAutoScroll);
        track.parentElement.addEventListener('mouseleave', startAutoScroll);

        prevBtn.addEventListener('mouseenter', stopAutoScroll);
        prevBtn.addEventListener('mouseleave', startAutoScroll);
        nextBtn.addEventListener('mouseenter', stopAutoScroll);
        nextBtn.addEventListener('mouseleave', startAutoScroll);

        startAutoScroll();

        // Initial setup
        setTimeout(updateCarousel, 100);
    }
});
