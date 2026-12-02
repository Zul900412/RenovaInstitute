(() => {
    const navigationLinks = Array.from(document.querySelectorAll('.site-nav-link[href^="#"]'));
    const sections = navigationLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);
    let requestedSection = null;
    let requestedSectionTimer = null;

    function setActiveLink(sectionId) {
        navigationLinks.forEach(link => {
            const active = link.hash === `#${sectionId}`;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }

    navigationLinks.forEach(link => {
        link.addEventListener('click', () => {
            requestedSection = link.hash.slice(1);
            setActiveLink(requestedSection);
            clearTimeout(requestedSectionTimer);
            requestedSectionTimer = setTimeout(() => {
                requestedSection = null;
            }, 1500);
        });
    });

    if ('IntersectionObserver' in window && sections.length) {
        const sectionObserver = new IntersectionObserver(entries => {
            const visible = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (visible && !requestedSection) setActiveLink(visible.target.id);
        }, { rootMargin: '-18% 0px -68% 0px', threshold: [0, 0.2, 0.5, 1] });

        sections.forEach(section => sectionObserver.observe(section));
    }

    const progressIndicator = document.querySelector('[data-scroll-progress]');
    if (progressIndicator) {
        let progressFrame = null;
        const updateProgress = () => {
            progressFrame = null;
            const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
            progressIndicator.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
        };
        const scheduleProgressUpdate = () => {
            if (progressFrame !== null) return;
            progressFrame = window.requestAnimationFrame(updateProgress);
        };

        updateProgress();
        window.addEventListener('scroll', scheduleProgressUpdate, { passive: true });
        window.addEventListener('resize', scheduleProgressUpdate, { passive: true });
    }

    const serviceExplorer = document.querySelector('[data-service-explorer]');
    if (serviceExplorer) {
        const tabs = Array.from(serviceExplorer.querySelectorAll('[data-service-tab]'));
        const panels = Array.from(serviceExplorer.querySelectorAll('[data-service-panel]'));
        const accordionButtons = panels.map((panel, index) => {
            const button = document.createElement('button');
            button.className = 'service-accordion-trigger';
            button.type = 'button';
            button.id = `${panel.id}-toggle`;
            button.setAttribute('aria-controls', panel.id);
            button.setAttribute('data-number', `0${index + 1}`);
            button.textContent = tabs[index].textContent.trim().replace(/^0\d/, '').trim();
            panel.parentNode.insertBefore(button, panel);
            return button;
        });
        const desktopViewport = window.matchMedia('(min-width: 768px)');
        let activeIndex = 0;
        let mobilePanelOpen = true;

        const updateServiceExplorer = () => {
            const isDesktop = desktopViewport.matches;
            tabs.forEach((tab, index) => {
                const active = index === activeIndex;
                tab.setAttribute('aria-selected', String(active));
                tab.tabIndex = active ? 0 : -1;
            });
            panels.forEach((panel, index) => {
                const active = index === activeIndex;
                panel.hidden = isDesktop ? !active : !(active && mobilePanelOpen);
                panel.setAttribute('aria-labelledby', isDesktop ? tabs[index].id : accordionButtons[index].id);
                accordionButtons[index].setAttribute('aria-expanded', String(active && mobilePanelOpen));
            });
        };

        tabs.forEach((tab, index) => {
            tab.addEventListener('click', () => {
                activeIndex = index;
                mobilePanelOpen = true;
                updateServiceExplorer();
            });
            tab.addEventListener('keydown', event => {
                let nextIndex = index;
                if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
                else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
                else if (event.key === 'Home') nextIndex = 0;
                else if (event.key === 'End') nextIndex = tabs.length - 1;
                else return;

                event.preventDefault();
                activeIndex = nextIndex;
                mobilePanelOpen = true;
                updateServiceExplorer();
                tabs[nextIndex].focus();
            });
        });

        accordionButtons.forEach((button, index) => {
            button.addEventListener('click', () => {
                if (activeIndex === index && mobilePanelOpen) {
                    mobilePanelOpen = false;
                } else {
                    activeIndex = index;
                    mobilePanelOpen = true;
                }
                updateServiceExplorer();
            });
        });

        serviceExplorer.classList.add('is-enhanced');
        updateServiceExplorer();
        desktopViewport.addEventListener('change', updateServiceExplorer);
    }

    const revealTargets = document.querySelectorAll('[data-reveal]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
        revealTargets.forEach(target => target.classList.add('is-visible'));
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12 });

    revealTargets.forEach(target => {
        target.classList.add('reveal-pending');
        revealObserver.observe(target);
    });
})();
