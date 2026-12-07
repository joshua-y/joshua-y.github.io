document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme toggle
    const themeToggle = document.querySelector('.theme-toggle');
    const html = document.documentElement;

    // Function to toggle theme
    function toggleTheme() {
        const isDark = html.getAttribute('data-theme') === 'dark';
        html.setAttribute('data-theme', isDark ? '' : 'dark');
        themeToggle.innerHTML = isDark ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
        localStorage.setItem('theme', isDark ? 'light' : 'dark');
    }

    // Add click event listener
    themeToggle.addEventListener('click', toggleTheme);

    // Initialize theme on load
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        html.setAttribute('data-theme', savedTheme === 'dark' ? 'dark' : '');
        themeToggle.innerHTML = savedTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    } else if (prefersDark) {
        html.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    // Mobile navigation toggle
    const navbar = document.querySelector('.navbar');
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    function setMobileNavOpen(isOpen) {
        if (!navLinks || !navToggle) return;
        navLinks.classList.toggle('open', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
        const icon = navToggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars', !isOpen);
            icon.classList.toggle('fa-times', isOpen);
        }
    }

    function closeMobileNav() {
        setMobileNavOpen(false);
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            setMobileNavOpen(!navLinks.classList.contains('open'));
        });

        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('open') && navbar && !navbar.contains(e.target)) {
                closeMobileNav();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('open')) {
                closeMobileNav();
            }
        });
    }

    // Sync active nav link and navbar ~/jy/<section> path
    const logoSubdir = document.querySelector('.logo-subdir');
    const navLinkEls = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section[id]');

    function setActiveSection(sectionId) {
        if (!sectionId) return;
        navLinkEls.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${sectionId}`);
        });
        if (logoSubdir) {
            logoSubdir.textContent = sectionId === 'home' ? '' : `/${sectionId}`;
        }
    }

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const href = this.getAttribute('href');
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
                setActiveSection(href.slice(1));
            }
            closeMobileNav();
        });
    });

    // Scroll-spy to update active nav link and ~/jy/<section> breadcrumb
    if (sections.length) {
        function updateActiveSectionFromScroll() {
            const navbarHeight = navbar ? navbar.offsetHeight : 0;
            const triggerLine = Math.max(navbarHeight + 24, window.innerHeight * 0.35);

            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
                setActiveSection(sections[sections.length - 1].id);
                return;
            }

            let activeId = sections[0].id;
            sections.forEach((section) => {
                if (section.getBoundingClientRect().top <= triggerLine) {
                    activeId = section.id;
                }
            });
            setActiveSection(activeId);
        }

        let scrollTicking = false;
        function scheduleSectionSync() {
            if (scrollTicking) return;
            scrollTicking = true;
            window.requestAnimationFrame(() => {
                updateActiveSectionFromScroll();
                scrollTicking = false;
            });
        }

        window.addEventListener('scroll', scheduleSectionSync, { passive: true });
        window.addEventListener('resize', scheduleSectionSync, { passive: true });
        updateActiveSectionFromScroll();
    }

    // Add scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });

    document.querySelectorAll('section').forEach((section) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(section);
    });

    // Staggered scroll reveal for timeline and project cards
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // One-time terminal typing animation for hero heading
    const typedTextEl = document.querySelector('.typed-text');
    const heroRevealEls = document.querySelectorAll('.hero-reveal');

    if (typedTextEl && !prefersReducedMotion) {
        const fullText = typedTextEl.textContent.trim();
        typedTextEl.textContent = '';
        heroRevealEls.forEach((el) => el.classList.add('hero-hidden'));

        let charIndex = 0;

        function typeNextChar() {
            if (charIndex < fullText.length) {
                const nextChar = fullText.charAt(charIndex);
                typedTextEl.textContent += nextChar;
                charIndex += 1;
                const delay = nextChar === ',' ? 180 : 60;
                window.setTimeout(typeNextChar, delay);
            } else {
                heroRevealEls.forEach((el, idx) => {
                    window.setTimeout(() => {
                        el.classList.remove('hero-hidden');
                        el.classList.add('hero-visible');
                    }, idx * 150);
                });
            }
        }

        window.setTimeout(typeNextChar, 220);
    }

    function observeStaggeredReveal(selector, revealClass) {
        const items = document.querySelectorAll(selector);
        if (!items.length || prefersReducedMotion) return;

        const revealObserver = new IntersectionObserver((entries) => {
            let visibleIndex = 0;
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const item = entry.target;
                    item.style.transitionDelay = `${visibleIndex * 80}ms`;
                    item.classList.add('is-visible');
                    item.addEventListener('transitionend', (e) => {
                        if (e.propertyName === 'opacity') {
                            item.style.transitionDelay = '';
                        }
                    }, { once: true });
                    revealObserver.unobserve(item);
                    visibleIndex += 1;
                }
            });
        }, {
            threshold: 0.15
        });

        items.forEach((item) => {
            item.classList.add(revealClass);
            revealObserver.observe(item);
        });
    }

    // Collapsible work experience timeline cards
    document.querySelectorAll('.experience-item .experience-header').forEach((header) => {
        header.addEventListener('click', () => {
            const item = header.closest('.experience-item');
            if (!item) return;
            const isCollapsed = item.classList.toggle('is-collapsed');
            header.setAttribute('aria-expanded', String(!isCollapsed));
        });
    });

    observeStaggeredReveal('.skill-categories .skill-category', 'skill-reveal');
    observeStaggeredReveal('.experience-timeline .experience-item', 'timeline-reveal');
    observeStaggeredReveal('.project-grid .project-item', 'project-reveal');
});
