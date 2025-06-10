// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
    initializeEventListeners();
    loadInitialData();
});

// Global değişkenler
let currentSection = 'content-management';
let unsavedChanges = false;

// Admin panel başlatma
function initializeAdminPanel() {
    console.log('Admin panel başlatılıyor...');

    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');

    function toggleSidebar() {
        sidebar.classList.toggle('collapsed');
        sidebar.classList.toggle('active');
        mainContent.classList.toggle('expanded');
    }

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', toggleSidebar);
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleSidebar);
    }

    // Navigation
    const navItems = document.querySelectorAll('.nav-item');
    const contentSections = document.querySelectorAll('.content-section');
    const pageTitle = document.querySelector('.page-title');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();

            // Kaydedilmemiş değişiklik kontrolü
            if (unsavedChanges) {
                if (!confirm('Kaydedilmemiş değişiklikler var. Devam etmek istediğinizden emin misiniz?')) {
                    return;
                }
            }

            // Aktif sınıfları kaldır
            navItems.forEach(nav => nav.classList.remove('active'));
            contentSections.forEach(section => section.classList.remove('active'));

            // Yeni aktif öğeyi ayarla
            this.classList.add('active');

            const targetSection = this.getAttribute('data-section');
            const targetElement = document.getElementById(targetSection);

            if (targetElement) {
                targetElement.classList.add('active');
                currentSection = targetSection;

                // Sayfa başlığını güncelle
                const sectionTitle = this.querySelector('span').textContent;
                if (pageTitle) {
                    pageTitle.textContent = sectionTitle;
                }

                // Bölüm verilerini yükle
                loadSectionData(targetSection);
            }

            // Mobilde sidebar'ı kapat
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
                sidebar.classList.add('collapsed');
                mainContent.classList.add('expanded');
            }
        });
    });
}

// Event listener'ları başlat
function initializeEventListeners() {
    // Kaydet butonu
    const saveAllBtn = document.getElementById('saveAllBtn');
    if (saveAllBtn) {
        saveAllBtn.addEventListener('click', saveAllChanges);
    }

    // Önizleme butonu
    const previewBtn = document.getElementById('previewBtn');
    if (previewBtn) {
        previewBtn.addEventListener('click', previewChanges);
    }

    // Form değişikliklerini takip et
    const inputs = document.querySelectorAll('.form-input, .form-textarea, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    // Window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1024) {
            const sidebar = document.querySelector('.sidebar');
            const mainContent = document.querySelector('.main-content');

            sidebar.classList.remove('collapsed', 'active');
            mainContent.classList.remove('expanded');
        }
    });

    // Sayfa çıkış uyarısı
    window.addEventListener('beforeunload', function(e) {
        if (unsavedChanges) {
            e.preventDefault();
            e.returnValue = '';
        }
    });
}

// Değişiklikleri takip et
function trackChanges() {
    unsavedChanges = true;
    const saveBtn = document.getElementById('saveAllBtn');
    if (saveBtn) {
        saveBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Kaydedilmemiş Değişiklikler';
        saveBtn.style.backgroundColor = '#ed8936';
    }
}

// Tüm değişiklikleri kaydet
function saveAllChanges() {
    const saveBtn = document.getElementById('saveAllBtn');

    // Yükleme durumu
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    saveBtn.disabled = true;

    // Form verilerini topla
    const formData = collectFormData();

    // Simülasyon - gerçek uygulamada API çağrısı yapılacak
    setTimeout(() => {
        // localStorage'a kaydet
        localStorage.setItem('adminData', JSON.stringify(formData));

        // Unsaved changes flag'ini sıfırla
        unsavedChanges = false;

        // Buton durumunu güncelle
        saveBtn.innerHTML = '<i class="fas fa-check"></i> Kaydedildi';
        saveBtn.style.backgroundColor = '#48bb78';
        saveBtn.disabled = false;

        // Başarı mesajı göster
        showAlert('Tüm değişiklikler başarıyla kaydedildi!', 'success');

        // 3 saniye sonra butonu sıfırla
        setTimeout(() => {
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Tümünü Kaydet';
            saveBtn.style.backgroundColor = '';
        }, 3000);

    }, 2000);
}

// Form verilerini topla
function collectFormData() {
    const data = {};

    // Hero bölümü
    data.hero = {
        badge: getValue('heroBadge'),
        title: getValue('heroTitle'),
        description: getValue('heroDescription'),
        btn1: getValue('heroBtn1'),
        btn2: getValue('heroBtn2')
    };

    // Features bölümü
    data.features = {
        title: getValue('featuresTitle'),
        description: getValue('featuresDescription'),
        items: collectFeatureItems()
    };

    // Pricing bölümü
    data.pricing = {
        title: getValue('pricingTitle'),
        description: getValue('pricingDescription')
    };

    // Testimonials bölümü
    data.testimonials = {
        title: getValue('testimonialsTitle'),
        items: collectTestimonialItems()
    };

    // Header/Footer
    data.header = {
        logoText: getValue('logoText')
    };

    // Settings
    data.settings = {
        siteTitle: getValue('siteTitle'),
        siteDescription: getValue('siteDescription'),
        contactEmail: getValue('contactEmail'),
        contactPhone: getValue('contactPhone')
    };

    return data;
}

// Yardımcı fonksiyon - değer al
function getValue(id) {
    const element = document.getElementById(id);
    return element ? element.value : '';
}

// Feature öğelerini topla
function collectFeatureItems() {
    const features = [];
    const featureItems = document.querySelectorAll('.feature-item');

    featureItems.forEach(item => {
        const inputs = item.querySelectorAll('input, textarea, select');
        if (inputs.length >= 3) {
            features.push({
                title: inputs[0].value,
                description: inputs[1].value,
                icon: inputs[2].value
            });
        }
    });

    return features;
}

// Testimonial öğelerini topla
function collectTestimonialItems() {
    const testimonials = [];
    const testimonialItems = document.querySelectorAll('.testimonial-item');

    testimonialItems.forEach(item => {
        const inputs = item.querySelectorAll('input, select, textarea');
        if (inputs.length >= 4) {
            testimonials.push({
                name: inputs[0].value,
                role: inputs[1].value,
                platform: inputs[2].value,
                text: inputs[3].value
            });
        }
    });

    return testimonials;
}

// Önizleme
function previewChanges() {
    const previewBtn = document.getElementById('previewBtn');
    previewBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Hazırlanıyor...';

    setTimeout(() => {
        window.open('index.html', '_blank');
        previewBtn.innerHTML = '<i class="fas fa-eye"></i> Önizleme';
        showAlert('Önizleme yeni sekmede açıldı', 'success');
    }, 1000);
}

// Yeni özellik ekle
function addNewFeature() {
    const featuresList = document.querySelector('.features-list');

    const newFeature = document.createElement('div');
    newFeature.className = 'feature-item fade-in';
    newFeature.innerHTML = `
        <div class="form-group">
            <input type="text" class="form-input" placeholder="Özellik Başlığı" value="">
        </div>
        <div class="form-group">
            <textarea class="form-textarea" placeholder="Özellik Açıklaması" rows="2"></textarea>
        </div>
        <div class="form-group">
            <select class="form-select">
                <option value="fas fa-shopping-bag">Alışveriş Çantası</option>
                <option value="fas fa-shield-alt">Kalkan</option>
                <option value="fas fa-clock">Saat</option>
                <option value="fas fa-comment">Yorum</option>
                <option value="fas fa-chart-line">Grafik</option>
                <option value="fas fa-users">Kullanıcılar</option>
            </select>
        </div>
        <button class="btn btn-small btn-danger" onclick="removeFeature(this)">
            <i class="fas fa-trash"></i>
            Sil
        </button>
    `;

    featuresList.appendChild(newFeature);

    // Event listener'ları ekle
    const inputs = newFeature.querySelectorAll('.form-input, .form-textarea, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
    showAlert('Yeni özellik eklendi', 'success');
}

// Özellik sil
function removeFeature(button) {
    if (confirm('Bu özelliği silmek istediğinizden emin misiniz?')) {
        button.closest('.feature-item').remove();
        trackChanges();
        showAlert('Özellik silindi', 'warning');
    }
}

// Yeni testimonial ekle
function addNewTestimonial() {
    const testimonialsList = document.querySelector('.testimonials-list');

    const newTestimonial = document.createElement('div');
    newTestimonial.className = 'testimonial-item fade-in';
    newTestimonial.innerHTML = `
        <div class="form-group">
            <input type="text" class="form-input" placeholder="Müşteri Adı" value="">
        </div>
        <div class="form-group">
            <input type="text" class="form-input" placeholder="Müşteri Rolü" value="">
        </div>
        <div class="form-group">
            <select class="form-select">
                <option value="etsy">Etsy</option>
                <option value="ebay">eBay</option>
                <option value="fiverr">Fiverr</option>
            </select>
        </div>
        <div class="form-group">
            <textarea class="form-textarea" placeholder="Yorum Metni" rows="3"></textarea>
        </div>
        <button class="btn btn-small btn-danger" onclick="removeTestimonial(this)">
            <i class="fas fa-trash"></i>
            Sil
        </button>
    `;

    testimonialsList.appendChild(newTestimonial);

    // Event listener'ları ekle
    const inputs = newTestimonial.querySelectorAll('.form-input, .form-textarea, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
    showAlert('Yeni testimonial eklendi', 'success');
}

// Testimonial sil
function removeTestimonial(button) {
    if (confirm('Bu yorumu silmek istediğinizden emin misiniz?')) {
        button.closest('.testimonial-item').remove();
        trackChanges();
        showAlert('Testimonial silindi', 'warning');
    }
}

// Bölüm verilerini yükle
function loadSectionData(section) {
    console.log('Bölüm verileri yükleniyor:', section);

    switch (section) {
        case 'content-management':
            loadDefaultData();
            break;
        case 'header-footer':
            showAlert('Header & Footer bölümü yüklendi', 'info');
            break;
        case 'pages-management':
            showAlert('Sayfa yönetimi bölümü yüklendi', 'info');
            break;
        case 'dashboard-config':
            showAlert('Dashboard ayarları bölümü yüklendi', 'info');
            break;
        case 'packages-management':
            showAlert('Paketler yönetimi bölümü yüklendi', 'info');
            break;
        case 'user-management':
            showAlert('Kullanıcı yönetimi bölümü yüklendi', 'info');
            break;
        case 'order-management':
            showAlert('Sipariş yönetimi bölümü yüklendi', 'info');
            break;
        case 'support-management':
            showAlert('Destek yönetimi bölümü yüklendi', 'info');
            break;
        case 'live-chat-management':
            showAlert('Canlı destek bölümü yüklendi', 'info');
            break;
        case 'settings':
            showAlert('Genel ayarlar bölümü yüklendi', 'info');
            break;
        default:
            showAlert(`${section} bölümü henüz hazır değil`, 'warning');
            break;
    }
}

// Varsayılan verileri yükle
function loadDefaultData() {
    const savedData = JSON.parse(localStorage.getItem('adminData') || '{}');

    // Varsayılan değerler
    const defaults = {
        hero: {
            badge: '🚀 Dünyanın En Güvenilir Yorum Hizmeti',
            title: 'Yapay Zeka ile Tek Tıkla\nE-ticaret Başarısı',
            description: 'ReviewBoost\'u keşfettiğin için şanslısın! En başarılı satıcıların, en iyi mağazaların ve e-ticaret uzmanlarının tercihi olan ReviewBoost ile Etsy, eBay ve Fiverr\'da satışlarını artır!',
            btn1: 'Kayıt Ol',
            btn2: 'Giriş Yap'
        },
        features: {
            title: 'Yapay Zeka Destekli\nYorum Sistemi',
            description: 'Tüm platformları tek panelde yönet. Yapay zekanın gücüyle satışlarını artır.'
        },
        pricing: {
            title: 'Size Uygun Paketi\nSeçin',
            description: 'İhtiyacınıza göre tasarlanmış paketlerle başarıya ulaşın'
        },
        testimonials: {
            title: 'Müşteri\nHikayeleri'
        },
        header: {
            logoText: 'ReviewBoost'
        },
        settings: {
            siteTitle: 'ReviewBoost - Tek Panelde E-ticaret Başarısı',
            siteDescription: 'Etsy, eBay ve Fiverr için profesyonel yorum ve rating hizmetleri. Satışlarınızı artırın, güvenilirliğinizi yükseltin.',
            contactEmail: 'info@reviewboost.com',
            contactPhone: '+90 XXX XXX XX XX'
        }
    };

    // Birleştir
    const data = { ...defaults, ...savedData };

    // Form alanlarını doldur
    fillFormField('heroBadge', data.hero.badge);
    fillFormField('heroTitle', data.hero.title);
    fillFormField('heroDescription', data.hero.description);
    fillFormField('heroBtn1', data.hero.btn1);
    fillFormField('heroBtn2', data.hero.btn2);
    fillFormField('featuresTitle', data.features.title);
    fillFormField('featuresDescription', data.features.description);
    fillFormField('pricingTitle', data.pricing.title);
    fillFormField('pricingDescription', data.pricing.description);
    fillFormField('testimonialsTitle', data.testimonials.title);
    fillFormField('logoText', data.header.logoText);
    fillFormField('siteTitle', data.settings.siteTitle);
    fillFormField('siteDescription', data.settings.siteDescription);
    fillFormField('contactEmail', data.settings.contactEmail);
    fillFormField('contactPhone', data.settings.contactPhone);
}

// Form alanını doldur
function fillFormField(id, value) {
    const element = document.getElementById(id);
    if (element && value) {
        element.value = value;
    }
}

// İlk verileri yükle
function loadInitialData() {
    loadDefaultData();
    console.log('İlk veriler yüklendi');
}

// Alert mesajı göster
function showAlert(message, type = 'success') {
    // Mevcut alert'leri temizle
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} fade-in`;

    // İkon belirle
    let icon = 'fas fa-info-circle';
    switch (type) {
        case 'success':
            icon = 'fas fa-check-circle';
            break;
        case 'error':
            icon = 'fas fa-exclamation-triangle';
            break;
        case 'warning':
            icon = 'fas fa-exclamation-triangle';
            break;
    }

    alertDiv.innerHTML = `
        <i class="${icon}"></i>
        ${message}
    `;

    // Content area'nın başına ekle
    const contentArea = document.querySelector('.content-area');
    if (contentArea) {
        contentArea.insertBefore(alertDiv, contentArea.firstChild);
    }

    // 5 saniye sonra kaldır
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Global fonksiyonlar
window.addNewFeature = addNewFeature;
window.removeFeature = removeFeature;
window.addNewTestimonial = addNewTestimonial;
window.removeTestimonial = removeTestimonial;
// Initialize charts
function initializeCharts() {
    // Wait for Chart.js to load
    if (typeof Chart === 'undefined') {
        setTimeout(initializeCharts, 100);
        return;
    }

    // Initialize analytics charts when analytics section is loaded
    setTimeout(() => {
    }, 1000);
}

// Pages Management functions
function editPage(pageId) {
    const pageTitle = document.getElementById('pageTitle');
    const pageSlug = document.getElementById('pageSlug');
    const pageContent = document.getElementById('pageContent');
    const pageStatus = document.getElementById('pageStatus');
    const pageMetaDescription = document.getElementById('pageMetaDescription');

    // Load page data based on pageId
    switch(pageId) {
        case 'index':
            pageTitle.value = 'Ana Sayfa';
            pageSlug.value = '/';
            pageMetaDescription.value = 'ReviewBoost - E-ticaret başarısı için güvenilir yorum hizmetleri';
            pageContent.value = '<!-- Ana sayfa HTML içeriği -->\n<section class="hero">\n  <h1>Ana Sayfa Başlık</h1>\n  <p>Ana sayfa açıklaması</p>\n</section>';
            pageStatus.value = 'active';
            break;
        case 'dashboard':
            pageTitle.value = 'Dashboard';
            pageSlug.value = '/dashboard';
            pageMetaDescription.value = 'Kullanıcı dashboard paneli';
            pageContent.value = '<!-- Dashboard HTML içeriği -->\n<div class="dashboard">\n  <h1>Dashboard</h1>\n</div>';
            pageStatus.value = 'active';
            break;
        case 'admin':
            pageTitle.value = 'Admin Panel';
            pageSlug.value = '/admin';
            pageMetaDescription.value = 'Site yönetim paneli';
            pageContent.value = '<!-- Admin panel HTML içeriği -->\n<div class="admin-panel">\n  <h1>Admin Panel</h1>\n</div>';
            pageStatus.value = 'active';
            break;
    }

    showAlert(`${pageTitle.value} sayfası düzenleme için yüklendi`, 'success');
    trackChanges();
}

function viewPage(fileName) {
    // Open page in new tab
    window.open(fileName, '_blank');
    showAlert(`${fileName} sayfası yeni sekmede açıldı`, 'success');
}

function savePage() {
    const pageTitle = document.getElementById('pageTitle').value;
    const pageSlug = document.getElementById('pageSlug').value;
    const pageContent = document.getElementById('pageContent').value;

    if (!pageTitle || !pageSlug || !pageContent) {
        showAlert('Lütfen tüm alanları doldurun', 'error');
        return;
    }

    // Simulate saving page
    setTimeout(() => {
        showAlert('Sayfa başarıyla kaydedildi', 'success');
        unsavedChanges = false;
    }, 1000);
}

function previewPage() {
    const pageContent = document.getElementById('pageContent').value;

    if (!pageContent) {
        showAlert('Önizleme için sayfa içeriği gerekli', 'warning');
        return;
    }

    // Create preview window
    const previewWindow = window.open('', '_blank');
    previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Sayfa Önizlemesi</title>
            <link rel="stylesheet" href="style.css">
        </head>
        <body>
            ${pageContent}
        </body>
        </html>
    `);
    previewWindow.document.close();

    showAlert('Sayfa önizlemesi yeni sekmede açıldı', 'success');
}

function addNewPage() {
    // Clear form for new page
    document.getElementById('pageTitle').value = '';
    document.getElementById('pageSlug').value = '';
    document.getElementById('pageContent').value = '';
    document.getElementById('pageStatus').value = 'draft';
    document.getElementById('pageMetaDescription').value = '';
    document.getElementById('pageKeywords').value = '';
    document.getElementById('ogTitle').value = '';
    document.getElementById('ogDescription').value = '';
    document.getElementById('canonicalUrl').value = '';
    document.getElementById('robotsMeta').value = 'index,follow';

    showAlert('Yeni sayfa formu hazır', 'success');
}

// Initialize pages management
function initializePagesManagement() {
    // Add page button
    const addPageBtn = document.querySelector('.add-page-btn');
    addPageBtn?.addEventListener('click', addNewPage);

    // Save page button
    const savePageBtn = document.querySelector('.save-page-btn');
    savePageBtn?.addEventListener('click', savePage);

    // Preview page button
    const previewPageBtn = document.querySelector('.preview-page-btn');
    previewPageBtn?.addEventListener('click', previewPage);

    // Add event listeners for page form inputs
    const pageInputs = document.querySelectorAll('#pageTitle, #pageSlug, #pageContent, #pageStatus, #pageMetaDescription, #pageKeywords, #ogTitle, #ogDescription, #canonicalUrl, #robotsMeta');
    pageInputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });
}

// Load section data (update existing function)
function loadSectionData(section) {
    switch (section) {
        case 'content-management':
            loadDefaultData();
            break;
        case 'pages-management':
            initializePagesManagement();
            break;
        case 'user-management':
            loadUserData();
            break;
        case 'order-management':
            loadOrderData();
            break;
        default:
            break;
    }
}

// PWA Initialization
function initializePWA() {
    // Register service worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then((registration) => {
                    console.log('SW registered: ', registration);
                })
                .catch((registrationError) => {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }

    // Handle install prompt
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallButton();
    });

    function showInstallButton() {
        const installBtn = document.createElement('button');
        installBtn.className = 'btn btn-outline';
        installBtn.innerHTML = '<i class="fas fa-download"></i> <span data-tr="Uygulamayı Yükle" data-en="Install App">Uygulamayı Yükle</span>';
        installBtn.onclick = () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        showAlert('Uygulama yükleniyor...', 'success');
                    }
                    deferredPrompt = null;
                    installBtn.remove();
                });
            }
        };

        const headerActions = document.querySelector('.header-actions');
        if (headerActions) {
            headerActions.insertBefore(installBtn, headerActions.firstChild);
        }
    }
}

// Theme System
function initializeThemeSystem() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');

    // Load saved theme
    const savedTheme = localStorage.getItem('admin-theme') || 'dark';
    applyTheme(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(newTheme);
        localStorage.setItem('admin-theme', newTheme);
    });

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);

        if (theme === 'light') {
            themeIcon.className = 'fas fa-sun';
            updateTranslatedText(themeText, 'Açık Tema', 'Light Theme');
        } else {
            themeIcon.className = 'fas fa-moon';
            updateTranslatedText(themeText, 'Koyu Tema', 'Dark Theme');
        }
    }
}

// Language System
const translations = {
    tr: {
        'Site İçerik Yönetimi': 'Site İçerik Yönetimi',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz',
        'Tümünü Kaydet': 'Tümünü Kaydet',
        'Önizleme': 'Önizleme',
        'Koyu Tema': 'Koyu Tema',
        'Açık Tema': 'Açık Tema',
        'Profil Fotoğrafı': 'Profil Fotoğrafı',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)',
        'Uygulamayı Yükle': 'Uygulamayı Yükle'
    },
    en: {
        'Site İçerik Yönetimi': 'Site Content Management',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'You can edit all site texts and content from here',
        'Tümünü Kaydet': 'Save All',
        'Önizleme': 'Preview',
        'Koyu Tema': 'Dark Theme',
        'Açık Tema': 'Light Theme',
        'Profil Fotoğrafı': 'Profile Picture',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Click to upload your photo (Max 5MB)',
        'Uygulamayı Yükle': 'Install App'
    },
    es: {
        'Site İçerik Yönetimi': 'Gestión de Contenido del Sitio',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'Puedes editar todos los textos y contenido del sitio desde aquí',
        'Tümünü Kaydet': 'Guardar Todo',
        'Önizleme': 'Vista Previa',
        'Koyu Tema': 'Tema Oscuro',
        'Açık Tema': 'Tema Claro',
        'Foto de Perfil': 'Foto de Perfil',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Haz clic para subir tu foto (Máx 5MB)',
        'Uygulamayı Yükle': 'Instalar Aplicación'
    },
    fr: {
        'Site İçerik Yönetimi': 'Gestion du Contenu du Site',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'Vous pouvez modifier tous les textes et contenus du site à partir d\'ici',
        'Tümünü Kaydet': 'Tout Enregistrer',
        'Önizleme': 'Aperçu',
        'Koyu Tema': 'Thème Sombre',
        'Açık Tema': 'Thème Clair',
        'Profil Fotoğrafı': 'Photo de Profil',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Cliquez pour télécharger votre photo (Max 5MB)',
        'Uygulamayı Yükle': 'Installer l\'Application'
    },
    de: {
        'Site İçerik Yönetimi': 'Site-Content-Management',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'Sie können alle Website-Texte und -Inhalte von hier aus bearbeiten',
        'Tümünü Kaydet': 'Alles Speichern',
        'Önizleme': 'Vorschau',
        'Koyu Tema': 'Dunkles Thema',
        'Açık Tema': 'Helles Thema',
        'Profil Fotoğrafı': 'Profilbild',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Klicken Sie, um Ihr Foto hochzuladen (Max 5MB)',
        'Uygulamayı Yükle': 'App Installieren'
    }
};

function initializeLanguageSystem() {
    const languageSelector = document.getElementById('languageSelector');
    const savedLanguage = localStorage.getItem('admin-language') || 'tr';

    languageSelector.value = savedLanguage;
    applyLanguage(savedLanguage);

    languageSelector.addEventListener('change', (e) => {
        const selectedLanguage = e.target.value;
        applyLanguage(selectedLanguage);
        localStorage.setItem('admin-language', selectedLanguage);
    });
}

function applyLanguage(language) {
    const elements = document.querySelectorAll('[data-tr]');
    elements.forEach(element => {
        const key = element.getAttribute('data-tr');
        if (translations[language] && translations[language][key]) {
            element.textContent = translations[language][key];
        }
    });

    document.documentElement.lang = language;
}

function updateTranslatedText(element, trText, enText) {
    const currentLang = localStorage.getItem('admin-language') || 'tr';
    const key = trText;

    if (translations[currentLang] && translations[currentLang][key]) {
        element.textContent = translations[currentLang][key];
    } else {
        element.textContent = trText;
    }

    element.setAttribute('data-tr', trText);
    element.setAttribute('data-en', enText);
}

// Profile Picture Upload
function initializeProfileUpload() {
    // Load saved profile picture
    const savedImage = localStorage.getItem('admin-profile-image');
    if (savedImage) {
        const profilePicture = document.getElementById('profilePicture');
        profilePicture.innerHTML = `<img src="${savedImage}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
    }
}

function handleProfileImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
        showAlert('Dosya boyutu 5MB\'dan büyük olamaz', 'error');
        return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
        showAlert('Lütfen geçerli bir resim dosyası seçin', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        const profilePicture = document.getElementById('profilePicture');

        // Update profile picture
        profilePicture.innerHTML = `<img src="${imageData}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;

        // Save to localStorage
        localStorage.setItem('admin-profile-image', imageData);

        showAlert('Profil fotoğrafı başarıyla güncellendi', 'success');
        trackChanges();
    };

    reader.readAsDataURL(file);
}

// Apply code injections
function applyCodeInjections() {
    const adminData = JSON.parse(localStorage.getItem('adminData') || '{}');

    const headCodes = adminData.codeInjection?.headCodes || '';
    const footerCodes = adminData.codeInjection?.footerCodes || '';
    const customCSS = adminData.codeInjection?.customCSS || '';

    const enableHeadCodes = adminData.codeInjection?.enableHeadCodes || false;
    const enableFooterCodes = adminData.codeInjection?.enableFooterCodes || false;
    const enableCustomCSS = adminData.codeInjection?.enableCustomCSS || false;

    // Head codes
    if (enableHeadCodes && headCodes) {
        try {
            const headElement = document.head;
            headElement.insertAdjacentHTML('beforeend', headCodes);
        } catch (error) {
            console.error('Error applying head codes:', error);
        }
    }

    // Footer codes
    if (enableFooterCodes && footerCodes) {
        try {
            const bodyElement = document.body;
            bodyElement.insertAdjacentHTML('beforeend', footerCodes);
        } catch (error) {
            console.error('Error applying footer codes:', error);
        }
    }

    // Custom CSS
    if (enableCustomCSS && customCSS) {
        try {
            const style = document.createElement('style');
            style.textContent = customCSS;
            document.head.appendChild(style);
        } catch (error) {
            console.error('Error applying custom CSS:', error);
        }
    }

    // Trigger a custom event to notify index.html that admin data has been updated
    window.dispatchEvent(new CustomEvent('adminDataUpdated', { 
        detail: adminData 
    }));
}

// Live Chat Management Functions
function initializeLiveChatManagement() {
    loadLiveChats();
    updateLiveChatStats();
    initializeLiveChatFilters();

    // Live chat toggle
    const liveChatToggle = document.getElementById('liveChatEnabled');
    if (liveChatToggle) {
        liveChatToggle.addEventListener('change', function() {
            const status = this.checked ? 'etkinleştirildi' : 'devre dışı bırakıldı';
            showAlert(`Canlı destek sistemi ${status}`, this.checked ? 'success' : 'warning');
        });
    }

    showAlert('Canlı destek yönetimi bölümü yüklendi', 'success');
}

let liveChats = [
    {
        id: 'chat-001',
        customerName: 'Ahmet Yılmaz',
        customerEmail: 'ahmet@email.com',
        status: 'active',
        startTime: '15.01.2024 14:30',
        lastMessage: 'Merhaba, sipariş durumu hakkında bilgi alabilir miyim?',
        messageCount: 5,
        unread: true,
        messages: [
            {
                id: 1,
                author: 'Ahmet Yılmaz',
                type: 'customer',
                content: 'Merhaba, yardım alabilir miyim?',
                timestamp: '15.01.2024 14:30'
            },
            {
                id: 2,
                author: 'Admin',
                type: 'admin',
                content: 'Tabii ki! Size nasıl yardımcı olabilirim?',
                timestamp: '15.01.2024 14:31'
            },
            {
                id: 3,
                author: 'Ahmet Yılmaz',
                type: 'customer',
                content: 'Sipariş durumu hakkında bilgi alabilir miyim?',
                timestamp: '15.01.2024 14:32'
            }
        ]
    },
    {
        id: 'chat-002',
        customerName: 'Ayşe Demir',
        customerEmail: 'ayse@email.com',
        status: 'waiting',
        startTime: '15.01.2024 15:15',
        lastMessage: 'Platform entegrasyonu konusunda sorunum var',
        messageCount: 2,
        unread: true,
        messages: [
            {
                id: 1,
                author: 'Ayşe Demir',
                type: 'customer',
                content: 'Merhaba',
                timestamp: '15.01.2024 15:15'
            },
            {
                id: 2,
                author: 'Ayşe Demir',
                type: 'customer',
                content: 'Platform entegrasyonu konusunda sorunum var',
                timestamp: '15.01.2024 15:16'
            }
        ]
    },
    {
        id: 'chat-003',
        customerName: 'Mehmet Kaya',
        customerEmail: 'mehmet@email.com',
        status: 'active',
        startTime: '15.01.2024 13:45',
        lastMessage: 'Teşekkürler, sorunu çözdük',
        messageCount: 8,
        unread: false,
        messages: [
            {
                id: 1,
                author: 'Mehmet Kaya',
                type: 'customer',
                content: 'Paket fiyatlandırması hakkında bilgi almak istiyorum',
                timestamp: '15.01.2024 13:45'
            },
            {
                id: 2,
                author: 'Admin',
                type: 'admin',
                content: 'Merhaba Mehmet Bey, paketlerimiz hakkında detaylı bilgi verebilirim.',
                timestamp: '15.01.2024 13:46'
            },
            {
                id: 3,
                author: 'Mehmet Kaya',
                type: 'customer',
                content: 'Teşekkürler, sorunu çözdük',
                timestamp: '15.01.2024 13:50'
            }
        ]
    }
];

function loadLiveChats() {
    const chatsContainer = document.getElementById('liveChatsContainer');
    if (!chatsContainer) return;

    chatsContainer.innerHTML = liveChats.map(chat => {
        const duration = calculateChatDuration(chat.startTime);
        const statusClass = chat.status;
        const unreadClass = chat.unread ? 'unread' : '';

        return `
            <div class="live-chat-item ${statusClass} ${unreadClass}" onclick="openLiveChatDetail('${chat.id}')">
                <div class="chat-item-header">
                    <div class="chat-customer-summary">
                        <div class="chat-customer-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div>
                            <h4 class="chat-customer-name">${chat.customerName}</h4>
                            <p class="chat-customer-email">${chat.customerEmail}</p>
                        </div>
                    </div>
                    <div class="chat-item-meta">
                        <span class="chat-status-badge ${statusClass}">${getStatusText(chat.status)}</span>
                        <span class="chat-time">${duration}</span>
                        ${chat.unread ? '<div class="unread-indicator"></div>' : ''}
                    </div>
                </div>
                <div class="chat-preview">
                    <p class="chat-last-message">${chat.lastMessage}</p>
                </div>
            </div>
        `;
    }).join('');
}

function calculateChatDuration(startTime) {
    const start = new Date(startTime.replace(/(\d{2})\.(\d{2})\.(\d{4}) (\d{2}):(\d{2})/, '$3-$2-$1T$4:$5'));
    const now = new Date();
    const diffMs = now - start;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) {
        return `${diffMins} dk`;
    } else {
        const hours = Math.floor(diffMins / 60);
        return `${hours} sa`;
    }
}

function updateLiveChatStats() {
    const activeChats = liveChats.filter(chat => chat.status === 'active').length;
    const waitingChats = liveChats.filter(chat => chat.status === 'waiting').length;
    const todayChats = liveChats.length; // Simplified for demo

    document.getElementById('activeChatCount').textContent = activeChats;
    document.getElementById('waitingChatCount').textContent = waitingChats;
    document.getElementById('todayChatCount').textContent = todayChats;
    document.getElementById('avgResponseTime').textContent = '2.3dk';
}

function initializeLiveChatFilters() {
    const statusFilter = document.getElementById('chatStatusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            filterChatsByStatus(this.value);
        });
    }
}

function filterChatsByStatus(status) {
    const chatItems = document.querySelectorAll('.live-chat-item');

    chatItems.forEach(item => {
        if (status === 'all' || item.classList.contains(status)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function openLiveChatDetail(chatId) {
    const chat = liveChats.find(c => c.id === chatId);
    if (!chat) return;

    const modal = document.getElementById('liveChatDetailModal');

    // Fill chat information
    document.getElementById('chatCustomerName').textContent = chat.customerName;
    document.getElementById('chatCustomerEmail').textContent = chat.customerEmail;
    document.getElementById('chatStatusBadge').textContent = getStatusText(chat.status);
    document.getElementById('chatStatusBadge').className = `chat-status-badge ${chat.status}`;
    document.getElementById('chatStartTime').textContent = chat.startTime;
    document.getElementById('chatDuration').textContent = calculateChatDuration(chat.startTime);
    document.getElementById('chatMessageCount').textContent = chat.messageCount;

    // Load messages
    const messagesContainer = document.getElementById('adminChatMessages');
    messagesContainer.innerHTML = chat.messages.map(message => `
        <div class="admin-chat-message ${message.type}">
            <div class="message-content">${message.content}</div>
            <div class="message-time">${message.timestamp}</div>
        </div>
    `).join('');

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Mark as read
    chat.unread = false;

    // Store current chat ID for replies
    modal.dataset.currentChatId = chatId;

    modal.classList.add('active');

    // Refresh the chat list to remove unread indicator
    loadLiveChats();
    updateLiveChatStats();
}

function sendAdminReply() {
    const modal = document.getElementById('liveChatDetailModal');
    const chatId = modal.dataset.currentChatId;
    const message = document.getElementById('adminReplyMessage').value.trim();
    const endChat = document.getElementById('endChatAfterReply').checked;

    if (!message) {
        showAlert('Lütfen bir mesaj yazın', 'error');
        return;
    }

    // Find chat and add reply
    const chat = liveChats.find(c => c.id === chatId);
    if (chat) {
        const newMessage = {
            id: chat.messages.length + 1,
            author: 'Admin',
            type: 'admin',
            content: message,
            timestamp: new Date().toLocaleString('tr-TR')
        };

        chat.messages.push(newMessage);
        chat.messageCount++;
        chat.lastMessage = `Admin: ${message}`;

        if (endChat) {
            chat.status = 'closed';
        } else {
            chat.status = 'active';
        }

        // Refresh messages in modal
        const messagesContainer = document.getElementById('adminChatMessages');
        messagesContainer.innerHTML = chat.messages.map(msg => `
            <div class="admin-chat-message ${msg.type}">
                <div class="message-content">${msg.content}</div>
                <div class="message-time">${msg.timestamp}</div>
            </div>
        `).join('');

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Clear input
        document.getElementById('adminReplyMessage').value = '';
        document.getElementById('endChatAfterReply').checked = false;

        // Update status badge
        document.getElementById('chatStatusBadge').textContent = getStatusText(chat.status);
        document.getElementById('chatStatusBadge').className = `chat-status-badge ${chat.status}`;

        // Refresh chat list and stats
        loadLiveChats();
        updateLiveChatStats();

        showAlert('Mesaj gönderildi', 'success');

        if (endChat) {
            showAlert('Sohbet sonlandırıldı', 'info');
        }
    }
}

function transferChat() {
    showAlert('Chat transfer özelliği yakında aktif olacak', 'info');
}

// Support Management Functions
function initializeSupportManagement() {
    loadSupportTickets();
    updateSupportStats();
    initializeSupportFilters();
    showAlert('Destek yönetimi bölümü yüklendi', 'success');
}

let supportTickets = [
    {
        id: 'TKT-2024-001',
        customer: 'Ahmet Yılmaz',
        email: 'ahmet@email.com',
        subject: 'Sipariş teslim süresi hakkında soru',
        category: 'general',
        priority: 'medium',
        status: 'pending',
        created: '15.01.2024 10:30',
        updated: '15.01.2024 14:20',
        assignedTo: null,
        messages: [
            {
                id: 1,
                author: 'Ahmet Yılmaz',
                type: 'customer',
                content: 'Merhaba, verdiğim siparişin teslim süresi ne kadar sürecek? Acil bir projede kullanacağım için bilgi almak istiyorum.',
                timestamp: '15.01.2024 10:30'
            }
        ]
    },
    {
        id: 'TKT-2024-002',
        customer: 'Ayşe Demir',
        email: 'ayse@email.com',
        subject: 'Platform entegrasyonu yardım',
        category: 'technical',
        priority: 'high',
        status: 'in-progress',
        created: '12.01.2024 16:45',
        updated: '14.01.2024 09:15',
        assignedTo: 'Admin',
        messages: [
            {
                id: 1,
                author: 'Ayşe Demir',
                type: 'customer',
                content: 'eBay hesabımı bağlamakta sorun yaşıyorum. Adımları takip ettim ama bağlantı gerçekleşmiyor.',
                timestamp: '12.01.2024 16:45'
            },
            {
                id: 2,
                author: 'Admin',
                type: 'admin',
                content: 'Merhaba Ayşe Hanım, sorununuzla ilgileniyoruz. eBay hesap ayarlarınızı kontrol edip size özel bir bağlantı linki göndereceğiz.',
                timestamp: '13.01.2024 09:30'
            }
        ]
    },
    {
        id: 'TKT-2024-003',
        customer: 'Mehmet Kaya',
        email: 'mehmet@email.com',
        subject: 'Fatura sorunu',
        category: 'billing',
        priority: 'urgent',
        status: 'open',
        created: '10.01.2024 14:20',
        updated: '11.01.2024 11:30',
        assignedTo: 'Admin',
        messages: [
            {
                id: 1,
                author: 'Mehmet Kaya',
                type: 'customer',
                content: 'Geçen ay aldığım paket için fatura kesilmedi. Muhasebe bölümümüz faturayı bekliyor, acil yardım gerekiyor.',
                timestamp: '10.01.2024 14:20'
            }
        ]
    },
    {
        id: 'TKT-2024-004',
        customer: 'Fatma Özkan',
        email: 'fatma@email.com',
        subject: 'Yeni özellik önerisi',
        category: 'feedback',
        priority: 'low',
        status: 'resolved',
        created: '08.01.2024 12:00',
        updated: '09.01.2024 16:45',
        assignedTo: 'Admin',
        messages: [
            {
                id: 1,
                author: 'Fatma Özkan',
                type: 'customer',
                content: 'Merhaba, platformda otomatik yorum programlama özelliği olsa çok güzel olur. Bu konuda çalışmanız var mı?',
                timestamp: '08.01.2024 12:00'
            },
            {
                id: 2,
                author: 'Admin',
                type: 'admin',
                content: 'Merhaba Fatma Hanım, öneriniz için teşekkürler. Bu özelliği geliştirme ekibimizle paylaştık ve önümüzdeki güncellemede yer alması için değerlendiriliyor.',
                timestamp: '09.01.2024 16:45'
            }
        ]
    }
];

let currentPage = 1;
let ticketsPerPage = 5;
let filteredTickets = [...supportTickets];

function loadSupportTickets() {
    applyFilters();
    renderTickets();
    updatePagination();
}

function renderTickets() {
    const ticketsList = document.getElementById('adminTicketsList');
    if (!ticketsList) return;

    const startIndex = (currentPage - 1) * ticketsPerPage;
    const endIndex = startIndex + ticketsPerPage;
    const pageTickets = filteredTickets.slice(startIndex, endIndex);

    ticketsList.innerHTML = pageTickets.map(ticket => {
        const priorityClass = ticket.priority;
        const statusClass = ticket.status;
        const lastMessage = ticket.messages[ticket.messages.length - 1];

        return `
            <div class="admin-ticket-card collapsed" data-ticket-id="${ticket.id}" data-status="${ticket.status}" data-priority="${ticket.priority}" data-category="${ticket.category}">
                <div class="admin-ticket-header" onclick="toggleTicketDetails('${ticket.id}')">
                    <div class="ticket-header-left">
                        <div class="ticket-customer-info">
                            <span class="ticket-customer-name">${ticket.customer}</span>
                            <span class="ticket-customer-email">${ticket.email}</span>
                        </div>
                        <span class="ticket-subject-admin">${ticket.subject}</span>
                    </div>
                    <div class="ticket-header-right">
                        <span class="status-badge ${statusClass}">${getStatusText(ticket.status)}</span>
                        <span class="priority-badge ${priorityClass}">${getPriorityText(ticket.priority)}</span>
                        <div class="ticket-actions-admin">
                            <button class="ticket-action-btn" onclick="event.stopPropagation(); openQuickReply('${ticket.id}')">
                                <i class="fas fa-reply"></i>
                                Hızlı Cevap
                            </button>
                            <button class="ticket-action-btn primary" onclick="event.stopPropagation(); openTicketDetail('${ticket.id}')">
                                <i class="fas fa-eye"></i>
                                Detay
                            </button>
                        </div>
                        <button class="ticket-toggle-btn">
                            <i class="fas fa-chevron-down"></i>
                        </button>
                    </div>
                </div>
                <div class="ticket-details">
                    <div class="ticket-meta-grid">
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Ticket ID</span>
                            <span class="ticket-meta-value">${ticket.id}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Kategori</span>
                            <span class="ticket-meta-value">${getCategoryText(ticket.category)}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Oluşturulma</span>
                            <span class="ticket-meta-value">${ticket.created}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Son Güncelleme</span>
                            <span class="ticket-meta-value">${ticket.updated}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Atanan</span>
                            <span class="ticket-meta-value">${ticket.assignedTo || 'Atanmamış'}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Mesaj Sayısı</span>
                            <span class="ticket-meta-value">${ticket.messages.length}</span>
                        </div>
                    </div>
                    <div class="ticket-message-preview">
                        <h5>Son Mesaj:</h5>
                        <p><strong>${lastMessage.author}:</strong> ${lastMessage.content}</p>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function toggleTicketDetails(ticketId) {
    const ticketCard = document.querySelector(`[data-ticket-id="${ticketId}"]`);
    const toggleBtn = ticketCard.querySelector('.ticket-toggle-btn i');

    ticketCard.classList.toggle('collapsed');
    toggleBtn.classList.toggle('rotated');
}

function openTicketDetail(ticketId) {
    const ticket = supportTickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const modal = document.getElementById('ticketDetailModal');

    // Fill ticket information
    document.getElementById('ticketId').textContent = ticket.id;
    document.getElementById('ticketCustomer').textContent = ticket.customer;
    document.getElementById('ticketEmail').textContent = ticket.email;
    document.getElementById('ticketCategory').textContent = getCategoryText(ticket.category);
    document.getElementById('ticketPriority').textContent = getPriorityText(ticket.priority);
    document.getElementById('ticketStatus').textContent = getStatusText(ticket.status);
    document.getElementById('ticketCreated').textContent = ticket.created;
    document.getElementById('ticketUpdated').textContent = ticket.updated;

    // Set current values in dropdowns
    document.getElementById('ticketStatusUpdate').value = ticket.status;
    document.getElementById('ticketPriorityUpdate').value = ticket.priority;

    // Load messages
    const messagesContainer = document.getElementById('ticketMessages');
    messagesContainer.innerHTML = ticket.messages.map(message => `
        <div class="ticket-message ${message.type}">
            <div class="message-header">
                <span class="message-author">${message.author}</span>
                <span class="message-time">${message.timestamp}</span>
            </div>
            <div class="message-content">${message.content}</div>
        </div>
    `).join('');

    // Store current ticket ID for updates
    modal.dataset.currentTicketId = ticketId;

    modal.classList.add('active');
}

function openQuickReply(ticketId) {
    const modal = document.getElementById('quickReplyModal');
    modal.dataset.currentTicketId = ticketId;
    document.getElementById('quickReplyMessage').value = '';
    modal.classList.add('active');
}

function useTemplate(templateType) {
    const templates = {
        greeting: 'Merhaba,\n\nSorununuzla ilgilendiğimiz için teşekkür ederiz. Size en kısa sürede yardımcı olmaya çalışacağız.\n\nSaygılarımızla,\nReviewBoost Destek Ekibi',
        investigating: 'Merhaba,\n\nSorununuzu aldık ve ekibimiz konuyu inceliyor. 24 saat içerisinde size geri dönüş yapacağız.\n\nSaygılarımızla,\nReviewBoost Destek Ekibi',
        resolved: 'Merhaba,\n\nSorununuz başarıyla çözülmüştür. Herhangi bir başka sorunuz olursa lütfen bizimle iletişime geçmekten çekinmeyin.\n\nSaygılarımızla,\nReviewBoost Destek Ekibi',
        'need-info': 'Merhaba,\n\nSorununuzu çözebilmemiz için bazı ek bilgilere ihtiyacımız var. Lütfen aşağıdaki detayları paylaşır mısınız?\n\n- \n- \n\nSaygılarımızla,\nReviewBoost Destek Ekibi'
    };

    document.getElementById('quickReplyMessage').value = templates[templateType] || '';
}

function sendQuickReply() {
    const modal = document.getElementById('quickReplyModal');
    const ticketId = modal.dataset.currentTicketId;
    const message = document.getElementById('quickReplyMessage').value.trim();

    if (!message) {
        showAlert('Lütfen bir mesaj yazın', 'error');
        return;
    }

    // Find ticket and add reply
    const ticket = supportTickets.find(t => t.id === ticketId);
    if (ticket) {
        const newMessage = {
            id: ticket.messages.length + 1,
            author: 'Admin',
            type: 'admin',
            content: message,
            timestamp: new Date().toLocaleString('tr-TR')
        };

        ticket.messages.push(newMessage);
        ticket.updated = new Date().toLocaleString('tr-TR');
        ticket.status = 'in-progress';

        loadSupportTickets();
        updateSupportStats();
        showAlert('Cevap başarıyla gönderildi', 'success');
    }

    closeModal('quickReplyModal');
}

function sendReply() {
    const modal = document.getElementById('ticketDetailModal');
    const ticketId = modal.dataset.currentTicketId;
    const message = document.getElementById('replyMessage').value.trim();
    const closeAfterReply = document.getElementById('closeTicketAfterReply').checked;

    if (!message) {
        showAlert('Lütfen bir cevap yazın', 'error');
        return;
    }

    // Find ticket and add reply
    const ticket = supportTickets.find(t => t.id === ticketId);
    if (ticket) {
        const newMessage = {
            id: ticket.messages.length + 1,
            author: 'Admin',
            type: 'admin',
            content: message,
            timestamp: new Date().toLocaleString('tr-TR')
        };

        ticket.messages.push(newMessage);
        ticket.updated = new Date().toLocaleString('tr-TR');

        if (closeAfterReply) {
            ticket.status = 'resolved';
        } else {
            ticket.status = 'in-progress';
        }

        // Refresh messages in modal
        const messagesContainer = document.getElementById('ticketMessages');
        messagesContainer.innerHTML = ticket.messages.map(msg => `
            <div class="ticket-message ${msg.type}">
                <div class="message-header">
                    <span class="message-author">${msg.author}</span>
                    <span class="message-time">${msg.timestamp}</span>
                </div>
                <div class="message-content">${msg.content}</div>
            </div>
        `).join('');

        // Clear reply form
        document.getElementById('replyMessage').value = '';
        document.getElementById('closeTicketAfterReply').checked = false;

        loadSupportTickets();
        updateSupportStats();
        showAlert('Cevap başarıyla gönderildi', 'success');
    }
}

function saveReplyDraft() {
    const message = document.getElementById('replyMessage').value.trim();
    if (!message) {
        showAlert('Taslak kaydetmek için bir mesaj yazın', 'error');
        return;
    }

    // Save to localStorage or backend
    showAlert('Taslak kaydedildi', 'success');
}

function updateTicketStatus() {
    const modal = document.getElementById('ticketDetailModal');
    const ticketId = modal.dataset.currentTicketId;
    const newStatus = document.getElementById('ticketStatusUpdate').value;
    const newPriority = document.getElementById('ticketPriorityUpdate').value;

    const ticket = supportTickets.find(t => t.id === ticketId);
    if (ticket) {
        ticket.status = newStatus;
        ticket.priority = newPriority;
        ticket.updated = new Date().toLocaleString('tr-TR');

        // Update modal display
        document.getElementById('ticketStatus').textContent = getStatusText(newStatus);
        document.getElementById('ticketPriority').textContent = getPriorityText(newPriority);
        document.getElementById('ticketUpdated').textContent = ticket.updated;

        loadSupportTickets();
        updateSupportStats();
        showAlert('Ticket başarıyla güncellendi', 'success');
    }
}

function updateSupportStats() {
    const pendingCount = supportTickets.filter(t => t.status === 'pending').length;
    const activeCount = supportTickets.filter(t => t.status === 'in-progress' || t.status === 'open').length;
    const resolvedCount = supportTickets.filter(t => t.status === 'resolved').length;
    const urgentCount = supportTickets.filter(t => t.priority === 'urgent').length;

    const pendingEl = document.getElementById('pendingTicketsCount');
    const activeEl = document.getElementById('activeTicketsCount');
    const resolvedEl = document.getElementById('resolvedTicketsCount');
    const urgentEl = document.getElementById('urgentTicketsCount');

    if (pendingEl) pendingEl.textContent = pendingCount;
    if (activeEl) activeEl.textContent = activeCount;
    if (resolvedEl) resolvedEl.textContent = resolvedCount;
    if (urgentEl) urgentEl.textContent = urgentCount;
}

function initializeSupportFilters() {
    const statusFilter = document.getElementById('supportStatusFilter');
    const priorityFilter = document.getElementById('supportPriorityFilter');
    const categoryFilter = document.getElementById('supportCategoryFilter');
    const searchInput = document.getElementById('supportTicketSearch');

    statusFilter?.addEventListener('change', applyFilters);
    priorityFilter?.addEventListener('change', applyFilters);
    categoryFilter?.addEventListener('change', applyFilters);
    searchInput?.addEventListener('input', applyFilters);
}

function applyFilters() {
    const statusFilter = document.getElementById('supportStatusFilter')?.value || 'all';
    const priorityFilter = document.getElementById('supportPriorityFilter')?.value || 'all';
    const categoryFilter = document.getElementById('supportCategoryFilter')?.value || 'all';
    const searchTerm = document.getElementById('supportTicketSearch')?.value.toLowerCase() || '';

    filteredTickets = supportTickets.filter(ticket => {
        const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
        const matchesCategory = categoryFilter === 'all' || ticket.category === categoryFilter;
        const matchesSearch = !searchTerm || 
            ticket.customer.toLowerCase().includes(searchTerm) ||
            ticket.email.toLowerCase().includes(searchTerm) ||
            ticket.subject.toLowerCase().includes(searchTerm) ||
            ticket.id.toLowerCase().includes(searchTerm);

        return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
    });

    currentPage = 1;
    renderTickets();
    updatePagination();
}

function filterTicketsByStatus(status) {
    document.getElementById('supportStatusFilter').value = status;
    applyFilters();
}

function filterTicketsByPriority(priority) {
    document.getElementById('supportPriorityFilter').value = priority;
    applyFilters();
}

function showUnassignedTickets() {
    // Custom filter for unassigned tickets
    filteredTickets = supportTickets.filter(ticket => !ticket.assignedTo);
    currentPage = 1;
    renderTickets();
    updatePagination();
}

function showMyTickets() {
    // Custom filter for tickets assigned to current admin
    filteredTickets = supportTickets.filter(ticket => ticket.assignedTo === 'Admin');
    currentPage = 1;
    renderTickets();
    updatePagination();
}

function changePage(direction) {
    const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);
    const newPage = currentPage + direction;

    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        renderTickets();
        updatePagination();
    }
}

function updatePagination() {
    const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);
    const currentPageInfo = document.getElementById('currentPageInfo');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');

    if (currentPageInfo) {
        currentPageInfo.textContent = `Sayfa ${currentPage} / ${totalPages}`;
    }

    if (prevBtn) {
        prevBtn.disabled = currentPage <= 1;
    }

    if (nextBtn) {
        nextBtn.disabled = currentPage >= totalPages;
    }
}

function getStatusText(status) {
    const statusTexts = {
        'pending': 'Bekleyen',
        'open': 'Açık',
        'in-progress': 'İşlemde',
        'resolved': 'Çözülmüş',
        'closed': 'Kapalı'
    };
    return statusTexts[status] || status;
}

function getPriorityText(priority) {
    const priorityTexts = {
        'low': 'Düşük',
        'medium': 'Orta',
        'high': 'Yüksek',
        'urgent': 'Acil'
    };
    return priorityTexts[priority] || priority;
}

function getCategoryText(category) {
    const categoryTexts = {
        'technical': 'Teknik Destek',
        'billing': 'Faturalandırma',
        'general': 'Genel Sorular',
        'feedback': 'Geri Bildirim'
    };
    return categoryTexts[category] || category;
}

// Create missing section function
function createMissingSection(sectionId, sectionTitle) {
    const adminContent = document.querySelector('.admin-content');

    const newSection = document.createElement('section');
    newSection.id = sectionId;
    newSection.className = 'content-section active';
    newSection.style.display = 'block';

    newSection.innerHTML = `
        <div class="section-header">
            <h2>${sectionTitle}</h2>
            <p class="section-subtitle">Bu bölüm yakında aktif olacak</p>
        </div>
        <div class="content-grid">
            <div class="content-card">
                <div class="card-header">
                    <h3>${sectionTitle} İçeriği</h3>
                </div>
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i>
                    Bu bölüm henüz geliştirilme aşamasında. Yakında kullanıma sunulacak.
                </div>
            </div>
        </div>
    `;

    adminContent.appendChild(newSection);

    // Hide other sections
    const allSections = document.querySelectorAll('.content-section');
    allSections.forEach(section => {
        if (section.id !== sectionId) {
            section.classList.remove('active');
            section.style.display = 'none';
        }
    });

    showAlert(`${sectionTitle} bölümü yüklendi`, 'info');
    return newSection;
}

// Global functions for onclick handlers
window.removeFeature = removeFeature;
window.removeTestimonial = removeTestimonial;
window.editPage = editPage;
window.viewPage = viewPage;
window.handleProfileImageUpload = handleProfileImageUpload;
window.toggleTicketDetails = toggleTicketDetails;
window.openTicketDetail = openTicketDetail;
window.openQuickReply = openQuickReply;
window.useTemplate = useTemplate;
window.sendQuickReply = sendQuickReply;
window.sendReply = sendReply;
window.saveReplyDraft = saveReplyDraft;
window.updateTicketStatus = updateTicketStatus;
window.filterTicketsByStatus = filterTicketsByStatus;
window.filterTicketsByPriority = filterTicketsByPriority;
window.showUnassignedTickets = showUnassignedTickets;
window.showMyTickets = showMyTickets;
window.changePage = changePage;