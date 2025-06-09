// Mobile menu toggle
function toggleMobileMenu() {
    const mobileNav = document.getElementById('mobileNav');
    mobileNav.classList.toggle('active');
}

// Counter animation for statistics
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);

    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            start = target;
            clearInterval(timer);
        }

        if (element.textContent.includes('%')) {
            element.textContent = Math.floor(start) + '%';
        } else if (element.textContent.includes('+')) {
            element.textContent = '+' + Math.floor(start) + '%';
        } else {
            element.textContent = Math.floor(start).toLocaleString();
        }
    }, 16);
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

    // Initialize charts if Chart.js is available
    if (typeof Chart !== 'undefined') {
        initializeCharts();
    }
});

// Chart initialization
function initializeCharts() {
    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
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
    }

    // Platform Chart
    const platformCtx = document.getElementById('platformChart');
    if (platformCtx) {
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
    }

    // Satisfaction Chart
    const satisfactionCtx = document.getElementById('satisfactionChart');
    if (satisfactionCtx) {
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
    }

    // Growth Chart
    const growthCtx = document.getElementById('growthChart');
    if (growthCtx) {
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
    }
}

// Smooth scrolling for navigation links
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
            if (mobileNav.classList.contains('active')) {
                mobileNav.classList.remove('active');
            }
        }
    });
});

// Add scroll effect to header
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(10, 11, 30, 0.95)';
    } else {
        header.style.background = 'rgba(10, 11, 30, 0.8)';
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

// Email.js Integration
document.addEventListener('DOMContentLoaded', function() {
    // Initialize EmailJS
    emailjs.init("YOUR_PUBLIC_KEY"); // Replace with your EmailJS public key

    // Contact Form Handler
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }

    // Initialize chat widget
    initializeChatWidget();

    // Initialize theme
    initializeTheme();

    // Demo and trial button handlers
    setupButtonHandlers();
});

// Contact Form Handler
async function handleContactForm(e) {
    e.preventDefault();

    const submitBtn = document.querySelector('.submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    const successMsg = document.getElementById('formSuccess');
    const errorMsg = document.getElementById('formError');

    // Show loading state
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';
    submitBtn.disabled = true;

    // Hide previous messages
    successMsg.style.display = 'none';
    errorMsg.style.display = 'none';

    // Get form data
    const formData = new FormData(e.target);
    const templateParams = {
        name: formData.get('name'),
        email: formData.get('email'),
        platform: formData.get('platform'),
        package: formData.get('package'),
        message: formData.get('message'),
        newsletter: formData.get('newsletter') ? 'Evet' : 'Hayır'
    };

    try {
        // Replace with your EmailJS service ID and template ID
        await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams);

        // Show success message
        successMsg.style.display = 'flex';
        contactForm.reset();

        // Track form submission
        if (typeof gtag !== 'undefined') {
            gtag('event', 'form_submit', {
                event_category: 'contact',
                event_label: templateParams.platform
            });
        }

    } catch (error) {
        console.error('Email sending failed:', error);
        errorMsg.style.display = 'flex';
    } finally {
        // Reset button state
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// Theme Toggle
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    const themeIcon = document.querySelector('#themeToggle i');
    themeIcon.className = newTheme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
}

function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    const themeIcon = document.querySelector('#themeToggle i');
    if (themeIcon) {
        themeIcon.className = savedTheme === 'light' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

// Language Toggle
const translations = {
    tr: {
        demo: 'Demo Talebi',
        trial: '14 Günlük Ücretsiz Deneme',
        contact: 'İletişim',
        services: 'Hizmetler',
        packages: 'Paketler'
    },
    en: {
        demo: 'Request Demo',
        trial: '14-Day Free Trial',
        contact: 'Contact',
        services: 'Services',
        packages: 'Packages'
    }
};

let currentLang = 'tr';

function toggleLanguage() {
    currentLang = currentLang === 'tr' ? 'en' : 'tr';
    document.getElementById('langText').textContent = currentLang === 'tr' ? 'EN' : 'TR';

    // Here you would implement full translation
    // For now, just update the language indicator
    localStorage.setItem('language', currentLang);
}

// FAQ Toggle
function toggleFaq(element) {
    const faqItem = element.closest('.faq-item');
    const isActive = faqItem.classList.contains('active');

    // Close all FAQ items
    document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
    });

    // Open clicked item if it wasn't active
    if (!isActive) {
        faqItem.classList.add('active');
    }
}

// Chat Widget Functions
function initializeChatWidget() {
    const chatWidget = document.getElementById('chatWidget');
    if (chatWidget) {
        chatWidget.classList.add('minimized');
    }
}

function toggleChat() {
    const chatWidget = document.getElementById('chatWidget');
    chatWidget.classList.toggle('minimized');
}

function sendChatMessage() {
    const input = document.getElementById('chatMessage');
    const message = input.value.trim();

    if (message) {
        addChatMessage(message, 'user');
        input.value = '';

        // Simulate bot response
        setTimeout(() => {
            addChatMessage('Mesajınız için teşekkürler! Canlı destek temsilcimiz en kısa sürede size dönüş yapacak. WhatsApp üzerinden daha hızlı iletişim kurabilirsiniz.', 'bot');
        }, 1000);
    }
}

function sendQuickMessage(message) {
    addChatMessage(message, 'user');

    setTimeout(() => {
        let response = '';
        if (message.includes('Paket')) {
            response = 'Başlangıç (₺299), Profesyonel (₺599) ve Premium (₺999) paketlerimiz var. Hangi platform için hizmet almak istiyorsunuz?';
        } else if (message.includes('Demo')) {
            response = 'Demo talebiniz alındı! Size özel bir demo hazırlayalım. WhatsApp üzerinden iletişime geçebilirsiniz: +90 XXX XXX XX XX';
        } else if (message.includes('Fiyat')) {
            response = 'Paketlerimiz ₺299 - ₺999 arasında değişiyor. İhtiyacınıza göre özel paket de hazırlayabiliriz.';
        }
        addChatMessage(response, 'bot');
    }, 1000);
}

function addChatMessage(message, sender) {
    const messagesContainer = document.querySelector('.chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;

    const now = new Date();
    const time = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    messageDiv.innerHTML = `
        <div class="message-content">${message}</div>
        <div class="message-time">${time}</div>
    `;

    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function handleChatEnter(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function openLiveChat() {
    // Open WhatsApp
    window.open('https://wa.me/90XXXXXXXXXX?text=Merhaba, ReviewBoost hakkında bilgi almak istiyorum.', '_blank');
}

// Button Handlers
function setupButtonHandlers() {
    // Demo request buttons
    const demoButtons = document.querySelectorAll('.btn');
    demoButtons.forEach(button => {
        if (button.textContent.includes('Demo')) {
            button.addEventListener('click', function() {
                document.getElementById('contactForm').scrollIntoView({ behavior: 'smooth' });
                document.getElementById('package').value = 'custom';
                document.getElementById('message').value = 'Demo talebi: Projem hakkında detayları paylaşmak ve size uygun çözümü konuşmak istiyorum.';
            });
        }
    });

    // Free trial buttons
    const trialButtons = document.querySelectorAll('.btn');
    trialButtons.forEach(button => {
        if (button.textContent.includes('Deneme') || button.textContent.includes('Ücretsiz')) {
            button.addEventListener('click', function() {
                document.getElementById('contactForm').scrollIntoView({ behavior: 'smooth' });
                document.getElementById('message').value = 'Ücretsiz deneme talebi: 14 günlük ücretsiz deneme başlatmak istiyorum.';
            });
        }
    });

    // Package selection buttons
    const packageButtons = document.querySelectorAll('.pricing-btn');
    packageButtons.forEach(button => {
        button.addEventListener('click', function() {
            const packageTitle = this.closest('.pricing-card').querySelector('.pricing-title').textContent;
            document.getElementById('contactForm').scrollIntoView({ behavior: 'smooth' });

            const packageMap = {
                'Başlangıç': 'starter',
                'Profesyonel': 'professional',
                'Premium': 'premium'
            };

            document.getElementById('package').value = packageMap[packageTitle] || 'custom';
            document.getElementById('message').value = `${packageTitle} paketi hakkında detaylı bilgi almak istiyorum.`;
        });
    });
}