document.addEventListener('DOMContentLoaded', () => {

    setTimeout(() => {
        const loader = document.getElementById('loader');
        loader.classList.add('hidden');
    }, 1500);

    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const navProgress = document.getElementById('navProgress');
    const scrollTop = document.getElementById('scrollTop');

    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    let lastScrollTop = 0;
    window.addEventListener('scroll', () => {
        const scrollPosition = window.pageYOffset;
        const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercentage = (scrollPosition / windowHeight) * 100;

        navProgress.style.width = scrollPercentage + '%';

        if (scrollPosition > 100) {
            navbar.classList.add('scrolled');
            scrollTop.classList.add('visible');
        } else {
            navbar.classList.remove('scrolled');
            scrollTop.classList.remove('visible');
        }

        updateActiveNavLink();
    });

    scrollTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section');
        const scrollPosition = window.pageYOffset + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    const heroText = document.getElementById('heroText');
    const phrases = [
        'Ingeniería Industrial',
        'Automatización Avanzada',
        'Soluciones Eléctricas',
        'Tecnología IoT',
        'Diseño Electrónico'
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function typeWriter() {
        const currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
            heroText.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50;
        } else {
            heroText.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 100;
        }

        if (!isDeleting && charIndex === currentPhrase.length) {
            isDeleting = true;
            typingSpeed = 2000;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typingSpeed = 500;
        }

        setTimeout(typeWriter, typingSpeed);
    }

    typeWriter();

    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const speed = 200;

        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const increment = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + increment);
                    setTimeout(updateCount, 10);
                } else {
                    counter.innerText = target;
                    if (target > 100) {
                        counter.innerText = target + '+';
                    }
                }
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        updateCount();
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            observer.observe(counter);
        });
    }

    animateCounters();


    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 100);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });

    projectCards.forEach(card => {
        card.style.transition = 'all 0.3s ease';
    });

    const contactForm = document.getElementById('contactForm');
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(contactForm);
        const data = {};
        formData.forEach((value, key) => {
            data[key] = value;
        });

        console.log('Datos del formulario:', data);

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Enviando...</span>';
        submitBtn.disabled = true;

        setTimeout(() => {
            alert('¡Gracias por su mensaje! Nos pondremos en contacto pronto.');
            contactForm.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 2000);
    });

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.service-card, .project-card, .value-card, .cta-section').forEach(card => {
        observer.observe(card);
    });

    document.querySelectorAll('.service-card, .project-card, .value-card, .cta-section').forEach(card => {
        card.classList.add('fade-in'); // Ensure fade-in class is added but initially hidden via CSS if needed, or rely on observer
        observer.observe(card);
    });

    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.2}s`;
        observer.observe(item);
    });

    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            const aboutSection = document.getElementById('about');
            if (aboutSection) {
                aboutSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    function parallaxEffect() {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.hero-background');

        parallaxElements.forEach(element => {
            const speed = 0.5;
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
    }

    window.addEventListener('scroll', parallaxEffect);

    const techItems = document.querySelectorAll('.tech-item');
    techItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.05}s`;
        item.classList.add('fade-in');
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            if (this.getAttribute('href') === '#') return;

            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Cargar y animar el diagrama SVG
    const diagramContainer = document.getElementById('diagram-container');
    if (diagramContainer) {
        fetch('img/diagram.svg')
            .then(response => {
                if (!response.ok) {
                    throw new Error('No se pudo cargar el SVG');
                }
                return response.text();
            })
            .then(svgText => {
                diagramContainer.innerHTML = svgText;
                const svgElement = diagramContainer.querySelector('svg');

                if (svgElement) {
                    console.log('SVG cargado correctamente');

                    // Seleccionar todas las líneas de conexión (pistas) para animar
                    const pistas = svgElement.querySelectorAll(
                        '#_Pista_Nube_ line, #_Pista_DB_ line, #_Pista_PC_ polyline, ' +
                        '#_Pista_Mobile_ polyline, #_Pista_Chip_1_ polyline, ' +
                        '#_Pista_Chip_2_3_ polyline, #_Pista_Chip_1_2_ polyline, ' +
                        '#_Pista_Chip_2_ polyline, #_Pista_Chip_3_ polyline, ' +
                        '#_Pista_energia_ polyline, #_Pista_Temp_ polyline, ' +
                        '#_Pista_Humedad_ polyline, #_Pista_Tacometro_ polyline'
                    );

                    console.log(`Encontradas ${pistas.length} líneas para animar`);

                    pistas.forEach((pista, index) => {
                        // Agregar clase para animación
                        pista.classList.add('energy-line');
                        // Delay diferente para cada línea
                        pista.style.animationDelay = (index * 0.2) + 's';
                    });

                    // Seleccionar líneas de los chips y componentes para resaltar sin movimiento
                    const staticLines = svgElement.querySelectorAll(
                        '#_Chip_1_ .cls-1, #_Chip_2_ .cls-1, #_Chip_3_ .cls-1, ' +
                        '#_Rule_ .cls-1, #_PC_ .cls-1, #_Mobile_ path, #_Mobile_ circle, ' +
                        '#_Gateway_ path, #_Nube_ path, #_DB_ path, ' +
                        '#_Humedad_, #_Temp_ .cls-2, #_Tacometro_, #_energia_'
                    );

                    console.log(`Encontradas ${staticLines.length} líneas/elementos estáticos para resaltar`);

                    staticLines.forEach(line => {
                        line.classList.add('component-static');
                    });
                } else {
                    console.error('No se encontró el elemento SVG');
                }
            })
            .catch(error => {
                console.error('Error cargando SVG:', error);
            });
    } else {
        console.error('No se encontró el contenedor del diagrama');
    }

    console.log('Buep Industries - Landing Page Cargada');
});