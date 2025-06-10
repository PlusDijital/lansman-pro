// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeAdmin();
});

let currentSection = 'dashboard';

function initializeAdmin() {
    console.log('Admin panel başlatılıyor...');

    // Navigation
    setupNavigation();

    // Mobile menu
    setupMobileMenu();

    // Save functionality
    setupSaveFunction();

    // Load initial data
    loadAdminData();

    console.log('Admin panel hazır!');
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            const targetSection = this.getAttribute('data-section');

            // Update active states
            navLinks.forEach(nav => nav.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));

            this.classList.add('active');
            document.getElementById(targetSection).classList.add('active');

            // Update page title
            const sectionTitle = this.textContent.trim();
            pageTitle.textContent = sectionTitle;

            currentSection = targetSection;

            console.log('Aktif bölüm:', targetSection);
        });
    });
}

function setupMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

function setupSaveFunction() {
    const saveBtn = document.getElementById('save-btn');

    saveBtn.addEventListener('click', function() {
        saveAdminData();
    });
}

function saveAdminData() {
    const saveBtn = document.getElementById('save-btn');

    // Show loading state
    saveBtn.classList.add('loading');
    saveBtn.innerHTML = '<i class="fas fa-spinner"></i> Kaydediliyor...';

    // Collect form data
    const adminData = {
        hero: {
            title: getValue('hero-title'),
            description: getValue('hero-description'),
            btn1: getValue('hero-btn1'),
            btn2: getValue('hero-btn2')
        },
        features: {
            title: getValue('features-title'),
            description: getValue('features-description')
        },
        site: {
            title: getValue('site-title'),
            description: getValue('site-description'),
            contactEmail: getValue('contact-email'),
            contactPhone: getValue('contact-phone')
        },
        lastUpdated: new Date().toISOString()
    };

    // Simulate save delay
    setTimeout(() => {
        try {
            localStorage.setItem('reviewboost-admin-data', JSON.stringify(adminData));

            // Show success
            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Kaydedildi!';
            saveBtn.style.backgroundColor = '#48bb78';

            showAlert('Tüm değişiklikler başarıyla kaydedildi!', 'success');

            // Reset button after 3 seconds
            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.backgroundColor = '';
            }, 3000);

        } catch (error) {
            console.error('Kaydetme hatası:', error);

            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Hata!';
            saveBtn.style.backgroundColor = '#f56565';

            showAlert('Kaydetme sırasında bir hata oluştu!', 'error');

            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.backgroundColor = '';
            }, 3000);
        }
    }, 1500);
}

function loadAdminData() {
    try {
        const savedData = localStorage.getItem('reviewboost-admin-data');

        if (savedData) {
            const data = JSON.parse(savedData);

            // Load hero data
            if (data.hero) {
                setValue('hero-title', data.hero.title);
                setValue('hero-description', data.hero.description);
                setValue('hero-btn1', data.hero.btn1);
                setValue('hero-btn2', data.hero.btn2);
            }

            // Load features data
            if (data.features) {
                setValue('features-title', data.features.title);
                setValue('features-description', data.features.description);
            }

            // Load site data
            if (data.site) {
                setValue('site-title', data.site.title);
                setValue('site-description', data.site.description);
                setValue('contact-email', data.site.contactEmail);
                setValue('contact-phone', data.site.contactPhone);
            }

            console.log('Admin verileri yüklendi');
        } else {
            // Load default values
            loadDefaultData();
        }
    } catch (error) {
        console.error('Veri yükleme hatası:', error);
        loadDefaultData();
    }
}

function loadDefaultData() {
    // Default values
    setValue('hero-title', 'Yapay Zeka ile Tek Tıkla\nE-ticaret Başarısı');
    setValue('hero-description', 'ReviewBoost ile Etsy, eBay ve Fiverr\'da satışlarınızı artırın!');
    setValue('hero-btn1', 'Kayıt Ol');
    setValue('hero-btn2', 'Giriş Yap');

    setValue('features-title', 'Yapay Zeka Destekli Yorum Sistemi');
    setValue('features-description', 'Tüm platformları tek panelde yönet. Yapay zekanın gücüyle satışlarını artır.');

    setValue('site-title', 'ReviewBoost');
    setValue('site-description', 'E-ticaret başarısı için güvenilir yorum hizmetleri');
    setValue('contact-email', 'info@reviewboost.com');
    setValue('contact-phone', '+90 XXX XXX XX XX');

    console.log('Varsayılan veriler yüklendi');
}

// Helper functions
function getValue(id) {
    const element = document.getElementById(id);
    return element ? element.value : '';
}

function setValue(id, value) {
    const element = document.getElementById(id);
    if (element && value) {
        element.value = value;
    }
}

function showAlert(message, type = 'success') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;

    const icon = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-triangle';
    alert.innerHTML = `<i class="${icon}"></i> ${message}`;

    // Add to content area
    const contentArea = document.querySelector('.content-area');
    contentArea.insertBefore(alert, contentArea.firstChild);

    // Auto remove after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Window resize handler
window.addEventListener('resize', function() {
    const sidebar = document.querySelector('.sidebar');

    if (window.innerWidth > 1024) {
        sidebar.classList.remove('active');
    }
});

// Auto-save functionality (optional)
function setupAutoSave() {
    const inputs = document.querySelectorAll('.form-control');

    inputs.forEach(input => {
        input.addEventListener('input', function() {
            // Mark as unsaved
            const saveBtn = document.getElementById('save-btn');
            if (!saveBtn.classList.contains('loading')) {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet *';
                saveBtn.style.color = '#ed8936';
            }
        });
    });
}

// Initialize auto-save
setupAutoSave();

console.log('Admin.js yüklendi');