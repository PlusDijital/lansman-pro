// Mobile menu toggle
function toggleMobileMenu() {
    const mobileNav = document.querySelector('.nav-mobile');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');

    if (mobileNav) {
        mobileNav.classList.toggle('active');

        // Hamburger icon animasyonu
        if (mobileMenuBtn) {
            mobileMenuBtn.classList.toggle('active');
        }

        // Body scroll'u engelle/aç
        if (mobileNav.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }
}

// ESC tuşu ile menüyü kapat
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const mobileNav = document.getElementById('mobileNav');
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');

        if (mobileNav && mobileNav.classList.contains('active')) {
            mobileNav.classList.remove('active');
            if (mobileMenuBtn) {
                mobileMenuBtn.classList.remove('active');
            }
            document.body.style.overflow = '';
        }
    }
});

// Menü dışına tıklandığında kapat
document.addEventListener('click', function(e) {
    const mobileNav = document.getElementById('mobileNav');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');

    if (mobileNav && mobileNav.classList.contains('active')) {
        if (!mobileNav.contains(e.target) && mobileMenuBtn && !mobileMenuBtn.contains(e.target)) {
            mobileNav.classList.remove('active');
            if (mobileMenuBtn) {
                mobileMenuBtn.classList.remove('active');
            }
            document.body.style.overflow = '';
        }
    }
});

// Counter animation for statistics
function animateCounter(element, target, duration = 800) {
    if (!element) return; // Element kontrolü eklendi

    let start = 0;
    const increment = target / (duration / 32);

    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            start = target;
            clearInterval(timer);
        }

        // Element içeriğinin mevcudiyetini kontrol et
        const currentText = element.textContent || '';

        if (currentText.includes('%')) {
            element.textContent = Math.floor(start) + '%';
        } else if (currentText.includes('+')) {
            element.textContent = '+' + Math.floor(start) + '%';
        } else {
            element.textContent = Math.floor(start).toLocaleString();
        }
    }, 32);
}

// Initialize counters when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Counter elements and their target values
    const counters = [
        { element: document.getElementById('totalReviews'), target: 1247 },
        { element: document.getElementById('activeUsers'), target: 12847 },
        { element: document.getElementById('totalRatings'), target: 847293 },
        { element: document.getElementById('salesIncrease'), target: 187 },
        { element: document.getElementById('avgDelivery'), target: 2.4 },
        { element: document.getElementById('ctaUsers'), target: 12847 },
        { element: document.getElementById('ctaSuccess'), target: 94 },
        { element: document.getElementById('ctaGrowth'), target: 187 }
    ];

    // Start counter animations with delay
    setTimeout(() => {
        counters.forEach(counter => {
            if (counter.element) {
                animateCounter(counter.element, counter.target);
            }
        });
    }, 500);

    // Initialize charts with proper timing
    initializeCharts();
});

// Chart initialization
function initializeCharts() {
    // Wait for Chart.js to be available
    if (typeof Chart === 'undefined') {
        console.log('Chart.js not loaded yet, retrying...');
        setTimeout(initializeCharts, 1000);
        return;
    }

    console.log('Initializing charts...');

    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        try {
            new Chart(salesCtx, {
                type: 'line',
                data: {
                    labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'],
                    datasets: [{
                        label: 'Satış Artışı (%)',
                        data: [45, 78, 92, 134, 156, 187],
                        borderColor: '#00d4aa',
                        backgroundColor: 'rgba(0, 212, 170, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                color: 'rgba(51, 51, 68, 0.4)'
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(51, 51, 68, 0.4)'
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        }
                    }
                }
            });
            console.log('Sales chart initialized successfully');
        } catch (error) {
            console.error('Error initializing sales chart:', error);
        }
    }

    // Platform Chart
    const platformCtx = document.getElementById('platformChart');
    if (platformCtx) {
        try {
            new Chart(platformCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Etsy', 'eBay', 'Fiverr'],
                    datasets: [{
                        data: [45, 35, 20],
                        backgroundColor: ['#ffa500', '#007bff', '#28a745'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: '#a0a0a0',
                                padding: 20
                            }
                        }
                    }
                }
            });
            console.log('Platform chart initialized successfully');
        } catch (error) {
            console.error('Error initializing platform chart:', error);
        }
    }

    // Satisfaction Chart
    const satisfactionCtx = document.getElementById('satisfactionChart');
    if (satisfactionCtx) {
        try {
            new Chart(satisfactionCtx, {
                type: 'bar',
                data: {
                    labels: ['5 Yıldız', '4 Yıldız', '3 Yıldız', '2 Yıldız', '1 Yıldız'],
                    datasets: [{
                        label: 'Değerlendirme Sayısı',
                        data: [2847, 891, 245, 67, 23],
                        backgroundColor: '#00d4aa',
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(51, 51, 68, 0.4)'
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        }
                    }
                }
            });
            console.log('Satisfaction chart initialized successfully');
        } catch (error) {
            console.error('Error initializing satisfaction chart:', error);
        }
    }

    // Growth Chart
    const growthCtx = document.getElementById('growthChart');
    if (growthCtx) {
        try {
            new Chart(growthCtx, {
                type: 'bar',
                data: {
                    labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'],
                    datasets: [{
                        label: 'Büyüme (%)',
                        data: [23, 34, 45, 67, 78, 89],
                        backgroundColor: 'rgba(0, 212, 170, 0.8)',
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(51, 51, 68, 0.4)'
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        }
                    }
                }
            });
            console.log('Growth chart initialized successfully');
        } catch (error) {
            console.error('Error initializing growth chart:', error);
        }
    }
}

// Smooth scrolling for navigation links
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });

                // Close mobile menu if open
                const mobileNav = document.getElementById('mobileNav');
                if (mobileNav && mobileNav.classList.contains('active')) {
                    mobileNav.classList.remove('active');
                    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
                    if (mobileMenuBtn) {
                        mobileMenuBtn.classList.remove('active');
                    }
                    document.body.style.overflow = '';
                }
            }
        });
    });
});

// Add scroll effect to header
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (header) {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(10, 11, 30, 0.95)';
        } else {
            header.style.background = 'rgba(10, 11, 30, 0.8)';
        }
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animateElements = document.querySelectorAll('.feature-card, .pricing-card, .testimonial-card, .stat-card, .chart-card');

    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Button click handlers
document.addEventListener('DOMContentLoaded', function() {
    // Login buttons
    document.querySelectorAll('.btn').forEach(button => {
        if (button.textContent.includes('Giriş Yap')) {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                alert('Giriş formu yakında açılacak!');
            });
        }
    });

    // Register buttons
    document.querySelectorAll('.btn').forEach(button => {
        if (button.textContent.includes('Kayıt Ol') || button.textContent.includes('Hemen Kayıt')) {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                alert('Kayıt formu yakında açılacak!');
            });
        }
    });

    // Package selection buttons
    document.querySelectorAll('.pricing-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const pricingCard = this.closest('.pricing-card');
            if (pricingCard) {
                const packageTitle = pricingCard.querySelector('.pricing-title, h3');
                if (packageTitle) {
                    alert(`${packageTitle.textContent} paketi seçildi! Ödeme sayfası yakında açılacak.`);
                } else {
                    alert('Paket seçildi! Ödeme sayfası yakında açılacak.');
                }
            }
        });
    });
});

// Load admin data and apply to site
function loadAdminData() {
    const adminData = localStorage.getItem('adminData');
    if (adminData) {
        try {
            const data = JSON.parse(adminData);
            applyAdminData(data);
        } catch (error) {
            console.log('Admin data not found or invalid, using defaults');
        }
    }
}

function applyAdminData(data) {
    if (!data) return;

    // Apply hero section data
    if (data.hero) {
        const heroBadge = document.querySelector('.hero-badge');
        const heroTitle = document.querySelector('.hero h1');
        const heroDescription = document.querySelector('.hero p');
        const heroBtn1 = document.querySelector('.hero .cta-buttons .btn-primary');
        const heroBtn2 = document.querySelector('.hero .cta-buttons .btn-secondary');

        if (heroBadge && data.hero.badge) heroBadge.textContent = data.hero.badge;
        if (heroTitle && data.hero.title) heroTitle.innerHTML = data.hero.title.replace(/\n/g, '<br>');
        if (heroDescription && data.hero.description) heroDescription.textContent = data.hero.description;
        if (heroBtn1 && data.hero.btn1) heroBtn1.textContent = data.hero.btn1;
        if (heroBtn2 && data.hero.btn2) heroBtn2.textContent = data.hero.btn2;
    }

    // Apply features section data
    if (data.features) {
        const featuresTitle = document.querySelector('.features h2');
        const featuresDescription = document.querySelector('.features .section-subtitle');

        if (featuresTitle && data.features.title) featuresTitle.innerHTML = data.features.title.replace(/\n/g, '<br>');
        if (featuresDescription && data.features.description) featuresDescription.textContent = data.features.description;

        // Apply feature items
        if (data.features.items && data.features.items.length > 0) {
            updateFeatureItems(data.features.items);
        }
    }

    // Apply pricing section data
    if (data.pricing) {
        const pricingTitle = document.querySelector('.pricing h2');
        const pricingDescription = document.querySelector('.pricing .section-subtitle');

        if (pricingTitle && data.pricing.title) pricingTitle.innerHTML = data.pricing.title.replace(/\n/g, '<br>');
        if (pricingDescription && data.pricing.description) pricingDescription.textContent = data.pricing.description;

        // Apply pricing packages
        if (data.pricing.packages && data.pricing.packages.length > 0) {
            updatePricingPackages(data.pricing.packages);
        }
    }

    // Apply testimonials section data
    if (data.testimonials) {
        const testimonialsTitle = document.querySelector('.testimonials .section-title');

        if (testimonialsTitle && data.testimonials.title) testimonialsTitle.innerHTML = data.testimonials.title.replace(/\n/g, '<br>');

        // Apply testimonial items
        if (data.testimonials.items && data.testimonials.items.length > 0) {
            updateTestimonialItems(data.testimonials.items);
        }
    }

    // Apply header data
    if (data.header) {
        const logoText = document.querySelector('.logo span');
        const headerBtn1 = document.querySelector('.auth-buttons .btn-outline');
        const headerBtn2 = document.querySelector('.auth-buttons .btn-primary');

        if (logoText && data.header.logoText) logoText.textContent = data.header.logoText;
        if (headerBtn1 && data.header.btn1) headerBtn1.textContent = data.header.btn1;
        if (headerBtn2 && data.header.btn2) headerBtn2.textContent = data.header.btn2;

        // Apply navigation items
        if (data.header.navigation && data.header.navigation.length > 0) {
            updateNavigationItems(data.header.navigation);
        }
    }

    // Apply footer data
    if (data.footer) {
        const footerDescription = document.querySelector('.footer-content .footer-section:first-child p');
        const copyrightText = document.querySelector('.footer-bottom p');

        if (footerDescription && data.footer.description) footerDescription.textContent = data.footer.description;
        if (copyrightText && data.footer.copyright) copyrightText.textContent = data.footer.copyright;

        // Apply footer sections
        if (data.footer.sections && data.footer.sections.length > 0) {
            updateFooterSections(data.footer.sections);
        }
    }

    // Apply CTA section data
    if (data.cta) {
        const ctaTitle = document.querySelector('.final-cta h2');
        const ctaDescription = document.querySelector('.final-cta .cta-description');
        const ctaUrgency = document.querySelector('.urgency-text');
        const ctaGuarantee = document.querySelector('.guarantee-text');

        if (ctaTitle && data.cta.title) ctaTitle.innerHTML = data.cta.title.replace(/\n/g, '<br>');
        if (ctaDescription && data.cta.description) ctaDescription.textContent = data.cta.description;
        if (ctaUrgency && data.cta.urgency) ctaUrgency.textContent = data.cta.urgency;
        if (ctaGuarantee && data.cta.guarantee) ctaGuarantee.textContent = data.cta.guarantee;

        // Apply CTA stats
        if (data.cta.stats && data.cta.stats.length > 0) {
            updateCtaStats(data.cta.stats);
        }
    }

    // Apply live stats data
    if (data.liveStats && data.liveStats.length > 0) {
        updateLiveStats(data.liveStats);
    }

    // Apply head and footer codes
    if (data.codes) {
        if (data.codes.headCode) {
            // Remove existing custom head code
            const existingHeadCode = document.getElementById('custom-head-code');
            if (existingHeadCode) {
                existingHeadCode.remove();
            }

            // Add new head code
            const headCodeDiv = document.createElement('div');
            headCodeDiv.id = 'custom-head-code';
            headCodeDiv.innerHTML = data.codes.headCode;
            document.head.appendChild(headCodeDiv);
        }

        if (data.codes.footerCode) {
            // Remove existing custom footer code
            const existingFooterCode = document.getElementById('custom-footer-code');
            if (existingFooterCode) {
                existingFooterCode.remove();
            }

            // Add new footer code before closing body tag
            const footerCodeDiv = document.createElement('div');
            footerCodeDiv.id = 'custom-footer-code';
            footerCodeDiv.innerHTML = data.codes.footerCode;
            document.body.appendChild(footerCodeDiv);
        }
    }
}

function updateFeatureItems(features) {
    const featuresGrid = document.querySelector('.features-grid');
    if (!featuresGrid) return;

    featuresGrid.innerHTML = '';

    features.forEach(feature => {
        const featureCard = document.createElement('div');
        featureCard.className = 'feature-card';
        featureCard.innerHTML = `
            <div class="feature-icon">
                <i class="${feature.icon || 'fas fa-star'}"></i>
            </div>
            <h3>${feature.title}</h3>
            <p>${feature.description}</p>
        `;
        featuresGrid.appendChild(featureCard);
    });
}

function updatePricingPackages(packages) {
    const pricingCards = document.querySelector('.pricing-cards');
    if (!pricingCards) return;

    pricingCards.innerHTML = '';

    packages.forEach(pkg => {
        const pricingCard = document.createElement('div');
        pricingCard.className = 'pricing-card';

        const featuresHtml = pkg.features.map(feature => `<li>${feature}</li>`).join('');

        pricingCard.innerHTML = `
            <div class="pricing-header">
                <h3>${pkg.name}</h3>
                <div class="price">${pkg.price}</div>
            </div>
            <ul class="features-list">
                ${featuresHtml}
            </ul>
            <button class="btn btn-primary pricing-btn">Başla</button>
        `;
        pricingCards.appendChild(pricingCard);
    });

    // Re-add event listeners for new buttons
    document.querySelectorAll('.pricing-btn').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const pricingCard = this.closest('.pricing-card');
            if (pricingCard) {
                const packageTitle = pricingCard.querySelector('h3');
                if (packageTitle) {
                    alert(`${packageTitle.textContent} paketi seçildi! Ödeme sayfası yakında açılacak.`);
                }
            }
        });
    });
}

function updateTestimonialItems(testimonials) {
    const testimonialsGrid = document.querySelector('.testimonials-grid');
    if (!testimonialsGrid) return;

    testimonialsGrid.innerHTML = '';

    testimonials.forEach(testimonial => {
        const testimonialCard = document.createElement('div');
        testimonialCard.className = 'testimonial-card';
        testimonialCard.innerHTML = `
            <div class="testimonial-rating">
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
            </div>
            <p class="testimonial-text">
                "${testimonial.text}"
            </p>
            <div class="testimonial-author">
                <div class="author-info">
                    <div class="author-name">${testimonial.name}</div>
                    <div class="author-role">${testimonial.role}</div>
                </div>
                <span class="platform-badge ${testimonial.platform}">${testimonial.platform.charAt(0).toUpperCase() + testimonial.platform.slice(1)}</span>
            </div>
        `;
        testimonialsGrid.appendChild(testimonialCard);
    });
}

function updateNavigationItems(navItems) {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    // Keep existing auth buttons, only update navigation items
    const authButtons = navLinks.querySelector('.auth-buttons');
    navLinks.innerHTML = '';

    navItems.forEach(item => {
        const navLink = document.createElement('a');
        navLink.href = item.link;
        navLink.textContent = item.name;
        navLinks.appendChild(navLink);
    });

    if (authButtons) {
        navLinks.appendChild(authButtons);
    }
}

function updateFooterSections(sections) {
    const footerContent = document.querySelector('.footer-content');
    if (!footerContent) return;

    // Keep the first section (company info), update the rest
    const firstSection = footerContent.querySelector('.footer-section:first-child');
    footerContent.innerHTML = '';

    if (firstSection) {
        footerContent.appendChild(firstSection);
    }

    sections.forEach(section => {
        const footerSection = document.createElement('div');
        footerSection.className = 'footer-section';

        const linksHtml = section.links.map(link => {
            const linkText = link.trim();
            return `<li>${linkText}</li>`;
        }).join('');

        footerSection.innerHTML = `
            <h3 class="footer-title">${section.title}</h3>
            <ul class="footer-links">
                ${linksHtml}
            </ul>
        `;
        footerContent.appendChild(footerSection);
    });
}

function updateCtaStats(stats) {
    const statsContainer = document.querySelector('.cta-stats');
    if (!statsContainer) return;

    statsContainer.innerHTML = '';

    stats.forEach(stat => {
        const statItem = document.createElement('div');
        statItem.className = 'stat-item';
        statItem.innerHTML = `
            <div class="stat-number">${stat.value}</div>
            <div class="stat-label">${stat.name}</div>
        `;
        statsContainer.appendChild(statItem);
    });
}

function updateLiveStats(liveStats) {
    const statsContainer = document.querySelector('.live-stats .stats-container');
    if (!statsContainer) return;

    statsContainer.innerHTML = '';

    liveStats.forEach(stat => {
        const statCard = document.createElement('div');
        statCard.className = 'stat-card';
        statCard.innerHTML = `
            <div class="stat-icon">
                <i class="${stat.icon || 'fas fa-chart-line'}"></i>
            </div>
            <div class="stat-content">
                <div class="stat-number">${stat.value}</div>
                <div class="stat-label">${stat.title}</div>
                <div class="stat-trend">${stat.trend}</div>
            </div>
        `;
        statsContainer.appendChild(statCard);
    });
}

// FAQ Toggle Function
function toggleFAQ(element) {
    const answer = element.nextElementSibling;
    const icon = element.querySelector('i');

    if (!answer || !icon) return;

    // Close all other FAQs
    const allFAQs = document.querySelectorAll('.faq-item');
    allFAQs.forEach(item => {
        const question = item.querySelector('.faq-question');
        const itemAnswer = item.querySelector('.faq-answer');
        const itemIcon = question ? question.querySelector('i') : null;

        if (question !== element && itemAnswer && itemIcon) {
            itemAnswer.classList.remove('active');
            question.classList.remove('active');
            itemIcon.style.transform = 'rotate(0deg)';
        }
    });

    // Toggle current FAQ
    if (answer.classList.contains('active')) {
        answer.classList.remove('active');
        element.classList.remove('active');
        icon.style.transform = 'rotate(0deg)';
    } else {
        answer.classList.add('active');
        element.classList.add('active');
        icon.style.transform = 'rotate(180deg)';
    }
}

// View order function for admin panel
function viewOrder(orderId) {
    console.log('Viewing order:', orderId);
    // This function will be called from admin panel
}

// Function to get a value from local storage by key
function getValue(key) {
    return localStorage.getItem(key);
}

// Set default values if they don't exist in local storage
function setDefaultValues() {
    const defaults = {
        'meta-title': 'TrustReviewz - E-ticaret Başarısı',
        'meta-description': 'E-ticaret sitenizin başarısını TrustReviewz ile artırın.',
        'hero-badge': 'YENİ',
        'hero-title': 'E-ticaret\nBaşarınızı\nKatlayın',
        'hero-description': 'TrustReviewz ile satışlarınızı artırın, müşteri memnuniyetini yükseltin ve markanızı güçlendirin.',
        'hero-btn1': 'Ücretsiz Deneyin',
        'hero-btn2': 'Daha Fazla Bilgi',
        'features-title': 'Neden TrustReviewz?',
        'features-description': 'İşte TrustReviewz kullanmanız için bazı nedenler:',
        'pricing-title': 'Fiyatlandırma',
        'pricing-description': 'İhtiyaçlarınıza uygun bir plan seçin:',
        'testimonials-title': 'Müşteri Yorumları',
        'logo-text': 'TrustReviewz',
        'header-btn1': 'Giriş Yap',
        'header-btn2': 'Kayıt Ol',
        'footer-description': 'TrustReviewz, e-ticaret işletmelerinin müşteri geri bildirimlerini daha iyi yönetmelerine ve işlerini büyütmelerine yardımcı olur.',
        'copyright-text': '© 2024 TrustReviewz. Tüm hakları saklıdır.',
        'cta-title': 'Hemen Başlayın!',
        'cta-description': 'TrustReviewz ile e-ticaret başarınızı katlayın.',
        'cta-urgency': 'Sınırlı Süre İçin!',
        'cta-guarantee': '30 Gün Para İade Garantisi'
    };

    // Set defaults if not already in localStorage
    Object.keys(defaults).forEach(key => {
        if (!localStorage.getItem(key)) {
            localStorage.setItem(key, defaults[key]);
        }
    });
}

// Initialize site functions
function initializeSite() {
    console.log('TrustReviewz site initialized');
    setDefaultValues();
}

function initializeHeaderScrollEffect() {
    // Already handled in window scroll event listener
    console.log('Header scroll effect initialized');
}

function initializeLiveStats() {
    // Counter animations are already initialized
    console.log('Live stats initialized');
}

function initializeModalHandlers() {
    // Modal functionality placeholder
    console.log('Modal handlers initialized');
}

function initializeFormValidation() {
    // Form validation placeholder
    console.log('Form validation initialized');
}

function initializeAnimations() {
    // Intersection observer animations are already set up
    console.log('Animations initialized');
}

function loadTestimonials() {
    // Testimonials are loaded from admin data
    console.log('Testimonials loaded');
}

// Main initialization
document.addEventListener('DOMContentLoaded', function() {
    // Initialize core functions
    initializeSite();
    loadAdminData();
    initializeHeaderScrollEffect();
    initializeLiveStats();
    initializeModalHandlers();
    initializeFormValidation();
    initializeAnimations();
    loadTestimonials();

    // Mobile menu functionality
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        const navLinkItems = document.querySelectorAll('.nav-links a');
        navLinkItems.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // Listen for admin data updates
    window.addEventListener('adminDataUpdated', function(event) {
        console.log('Admin data updated, applying changes to site...');
        applyAdminData(event.detail);
    });

    // Auto-refresh admin data every 5 seconds if on index page
    if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
        setInterval(() => {
            loadAdminData();
        }, 5000);
    }
});

// Error handling utility
function handleError(error, context) {
    console.error(`Error in ${context}:`, error);
}

// Debounce utility for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Cleanup function
function cleanup() {
    console.log('Cleaning up event listeners and timers');
    // Add cleanup logic here if needed
}

// Global error handler
window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', function(event) {
    console.error('Unhandled promise rejection:', event.reason);
});