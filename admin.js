// Admin Panel JavaScript - Güvenlik Sistemi
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Admin panel başlatılıyor...');
    
    // Check if user is already logged in
    const isLoggedIn = localStorage.getItem('admin-logged-in');
    if (isLoggedIn === 'true') {
        showAdminPanel();
    } else {
        showLoginScreen();
    }
    
    // Setup login form
    setupAdminLogin();
    
    // Setup logout
    setupAdminLogout();
    
    // Setup mobile menu
    setupMobileMenu();
});

function setupMobileMenu() {
    const mobileMenuBtns = document.querySelectorAll('.mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    
    mobileMenuBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !e.target.closest('.mobile-menu-btn')) {
                sidebar.classList.remove('active');
            }
        }
    });
    
    // Close sidebar when clicking on nav links on mobile
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
            }
        });
    });
    
    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1024) {
            sidebar.classList.remove('active');
        }
    });
}

// Admin Login Configuration
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'Trust5454.'
};

function setupAdminLogin() {
    const loginForm = document.getElementById('admin-login-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            attemptAdminLogin();
        });
    }
}

function attemptAdminLogin() {
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value;
    
    console.log('🔐 Admin giriş denemesi...');
    
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        console.log('✅ Admin girişi başarılı!');
        
        // Store login state
        localStorage.setItem('admin-logged-in', 'true');
        localStorage.setItem('admin-login-time', new Date().toISOString());
        
        // Show success message
        showLoginSuccess();
        
        // Redirect to admin panel
        setTimeout(() => {
            showAdminPanel();
            initializeAdmin();
        }, 1500);
        
    } else {
        console.log('❌ Admin girişi başarısız!');
        showLoginError();
    }
}

function showLoginSuccess() {
    const btn = document.querySelector('#admin-login-form button[type="submit"]');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = '<i class="fas fa-check"></i> Giriş Başarılı!';
    btn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
    btn.disabled = true;
    
    // Clear form
    document.getElementById('admin-username').value = '';
    document.getElementById('admin-password').value = '';
}

function showLoginError() {
    const form = document.getElementById('admin-login-form');
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    
    // Shake animation
    form.style.animation = 'shake 0.5s ease-in-out';
    
    // Error button
    btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Hatalı Giriş!';
    btn.style.background = 'linear-gradient(135deg, #dc3545, #c82333)';
    
    setTimeout(() => {
        form.style.animation = '';
        btn.innerHTML = originalText;
        btn.style.background = '';
    }, 2000);
    
    // Clear password field
    document.getElementById('admin-password').value = '';
}

function showLoginScreen() {
    document.getElementById('admin-login-screen').style.display = 'flex';
    document.getElementById('admin-main-container').style.display = 'none';
    console.log('🔒 Login ekranı gösteriliyor...');
}

function showAdminPanel() {
    document.getElementById('admin-login-screen').style.display = 'none';
    document.getElementById('admin-main-container').style.display = 'flex';
    console.log('📊 Admin panel gösteriliyor...');
    
    // Panel gösterildikten sonra navigation'ı başlat
    setTimeout(() => {
        initializeAdmin();
    }, 100);
}

function setupAdminLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            adminLogout();
        });
    }
}

function adminLogout() {
    if (confirm('Admin panelden çıkış yapmak istediğinizden emin misiniz?')) {
        console.log('🚪 Admin çıkış yapıyor...');
        
        // Clear login state
        localStorage.removeItem('admin-logged-in');
        localStorage.removeItem('admin-login-time');
        
        // Show logout message
        showAlert('Admin panelden başarıyla çıkış yaptınız!', 'success');
        
        // Redirect to login screen
        setTimeout(() => {
            showLoginScreen();
        }, 1000);
    }
}

function toggleAdminPassword() {
    const passwordInput = document.getElementById('admin-password');
    const toggleBtn = passwordInput.parentElement.querySelector('.password-toggle i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleBtn.className = 'fas fa-eye';
    }
}

// Session timeout (6 hours)
setInterval(() => {
    const loginTime = localStorage.getItem('admin-login-time');
    if (loginTime) {
        const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
        const loginDate = new Date(loginTime);
        
        if (loginDate < sixHoursAgo) {
            console.log('⏰ Session timeout!');
            showAlert('Oturumunuz güvenlik nedeniyle sonlandırıldı. Lütfen tekrar giriş yapın.', 'error');
            setTimeout(adminLogout, 2000);
        }
    }
}, 30000); // Check every 30 seconds

let currentSection = 'dashboard';

function initializeSectionSpecificFeatures(sectionName) {
    switch(sectionName) {
        case 'users':
            initializeUsersSection();
            break;
        case 'orders':
            initializeOrdersManagement();
            break;
        case 'live-chat':
            loadLiveChatData();
            initializeLiveChatSection();
            break;
        case 'ticket-management':
            initializeTicketManagement();
            break;
        case 'packages':
            initializePackagesSection();
            break;
        case 'seo-settings':
            initializeSeoSection();
            break;
        case 'page-management':
            initializePageManagement();
            break;
        case 'dashboard-integration':
            initializeDashboardManagement();
            break;
        case 'settings':
            initializeSettingsSection();
            break;
        default:
            console.log(`📄 ${sectionName} için özel yükleyici yok`);
    }
}

function initializeAdmin() {
    try {
        console.log('🚀 Admin panel başlatılıyor...');
        
        // DOM hazır olana kadar bekle
        const initWhenReady = () => {
            if (document.readyState === 'loading') {
                setTimeout(initWhenReady, 100);
                return;
            }
            
            console.log('🔄 DOM hazır, admin panel başlatılıyor...');
            
            // Sıralı başlatma
            setTimeout(() => {
                // 1. Navigation sistemi - en kritik
                setupNavigation();
            }, 100);
            
            setTimeout(() => {
                // 2. Mobile menu
                setupMobileMenu();
            }, 300);
            
            setTimeout(() => {
                // 3. Save işlevselliği
                setupSaveFunction();
            }, 500);
            
            setTimeout(() => {
                // 4. Admin verilerini yükle
                loadAdminData();
            }, 700);
            
            setTimeout(() => {
                // 5. Auto-save özelliği
                setupAutoSave();
            }, 900);
            
            setTimeout(() => {
                // 6. Dashboard yükle
                loadDashboard();
            }, 1100);
            
            setTimeout(() => {
                console.log('✅ Admin panel başarıyla yüklendi!');
                
                // Navigation'ı tekrar kontrol et
                const navLinks = document.querySelectorAll('.nav-link');
                if (navLinks.length === 0) {
                    console.log('⚠️ Navigation linkleri bulunamadı, tekrar kuruluyor...');
                    setupNavigation();
                }
            }, 1500);
        };
        
        initWhenReady();

    } catch (error) {
        console.error('❌ Admin panel başlatma hatası:', error);
        showAlert('Admin panel başlatılırken bir hata oluştu!', 'error');
        
        // Hata durumunda tekrar dene
        setTimeout(() => {
            console.log('🔄 Hata sonrası tekrar deneniyor...');
            initializeAdmin();
        }, 2000);
    }
}

function setupNavigation() {
    console.log('📋 Navigation kuruluyor...');
    
    // DOM tamamen yüklendiğinden emin olmak için
    const initNavigation = () => {
        const navLinks = document.querySelectorAll('.nav-link');
        const sections = document.querySelectorAll('.content-section');
        const pageTitle = document.getElementById('page-title');

        console.log('📋 Navigation elementleri:', {
            navLinks: navLinks.length,
            sections: sections.length,
            pageTitle: !!pageTitle
        });

        if (navLinks.length === 0) {
            console.error('❌ Nav linkler bulunamadı! DOM henüz hazır değil, tekrar denenecek...');
            setTimeout(initNavigation, 500);
            return;
        }

        // Mevcut tüm event listener'ları temizle
        navLinks.forEach(link => {
            const newLink = link.cloneNode(true);
            link.parentNode.replaceChild(newLink, link);
        });

        // Yeniden nav linklerini al
        const newNavLinks = document.querySelectorAll('.nav-link');

        // Her nav link için event listener ekle
        newNavLinks.forEach((link, index) => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                const targetSection = this.getAttribute('data-section');
                console.log(`🔄 Navigation tıklandı: ${targetSection}`);
                
                if (targetSection) {
                    // Tüm nav linklerden active sınıfını kaldır
                    newNavLinks.forEach(nav => nav.classList.remove('active'));
                    
                    // Tıklanan linki aktif et
                    this.classList.add('active');
                    
                    // Bölümü göster
                    showSection(targetSection);
                    
                    // Sayfa başlığını güncelle
                    if (pageTitle) {
                        const titleText = this.textContent.trim().replace(/^\s*[\d\.]+\s*/, '');
                        pageTitle.textContent = titleText;
                    }
                    
                    // Mobile menüyü kapat
                    const sidebar = document.querySelector('.sidebar');
                    if (sidebar && window.innerWidth <= 1024) {
                        sidebar.classList.remove('active');
                    }
                }
            });
            
            console.log(`🔗 Event listener eklendi: ${link.textContent.trim()} -> ${link.getAttribute('data-section')}`);
        });

        // İlk yükleme durumunda dashboard'ı aktif et
        const dashboardLink = document.querySelector('.nav-link[data-section="dashboard"]');
        if (dashboardLink && !document.querySelector('.nav-link.active')) {
            console.log('🏠 Dashboard varsayılan olarak aktif ediliyor...');
            setTimeout(() => {
                dashboardLink.click();
            }, 200);
        }
    };

    // Farklı zamanlarda dene
    initNavigation();
    setTimeout(initNavigation, 1000);
    setTimeout(initNavigation, 2000);
}

function handleNavClick(e) {
    e.preventDefault();
    e.stopPropagation();

    const targetSection = this.getAttribute('data-section');
    console.log(`🔄 Navigasyon: ${currentSection} → ${targetSection}`);

    if (!targetSection) {
        console.error('❌ data-section bulunamadı:', this);
        return;
    }

    // Tüm nav linklerinden active sınıfını kaldır
    document.querySelectorAll('.nav-link').forEach(nav => nav.classList.remove('active'));

    // Tüm content section'lardan active sınıfını kaldır
    document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));

    // Yeni linki aktif et
    this.classList.add('active');

    // Yeni section'ı göster
    const targetElement = document.getElementById(targetSection);
    if (targetElement) {
        targetElement.classList.add('active');
        console.log('✅ Bölüm başarıyla gösterildi:', targetSection);
        
        // Sayfa başlığını güncelle
        const pageTitle = document.getElementById('page-title');
        const sectionTitle = this.textContent.trim();
        if (pageTitle) {
            pageTitle.textContent = sectionTitle;
        }
        
        // Özel bölüm yükleyicileri çalıştır
        initializeSectionSpecificFeatures(targetSection);
        
    } else {
        console.error('❌ Hedef section bulunamadı:', targetSection);
        return;
    }

    // Mevcut bölümü güncelle
    currentSection = targetSection;

    // Mobile menüyü kapat
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && window.innerWidth <= 1024) {
        sidebar.classList.remove('active');
    }
}

function showSection(sectionName) {
    console.log('📱 Bölüm gösteriliyor:', sectionName);

    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.nav-link');
    const pageTitle = document.getElementById('page-title');

    // Tüm bölümleri gizle
    sections.forEach(section => {
        section.classList.remove('active');
        section.style.display = 'none';
    });

    // Section mapping - HTML'deki ID'ler ile nav data-section'ları eşleştir
    const sectionMapping = {
        'dashboard': 'dashboard',
        'dashboard-integration': 'dashboard-integration',
        'content': 'content',
        'users': 'users',
        'orders': 'orders', 
        'live-chat': 'live-chat',
        'ticket-management': 'ticket-management',
        'page-management': 'page-management',
        'seo-settings': 'seo-settings',
        'settings': 'settings',
        'packages': 'packages'
    };

    const actualSectionId = sectionMapping[sectionName] || sectionName;

    // Hedef bölümü göster
    const targetSection = document.getElementById(actualSectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        targetSection.style.display = 'block';
        console.log('✅ Bölüm başarıyla gösterildi:', actualSectionId);
        
        // Bölüme özel işlevleri başlat
        setTimeout(() => {
            initializeSectionSpecificFeatures(actualSectionId);
        }, 100);
    } else {
        console.error('❌ Hedef section bulunamadı:', actualSectionId);
        console.log('Mevcut section ID\'leri:', Array.from(sections).map(s => s.id));
        
        // Dashboard'ı fallback olarak göster
        const dashboardSection = document.getElementById('dashboard');
        if (dashboardSection) {
            dashboardSection.classList.add('active');
            dashboardSection.style.display = 'block';
            console.log('📋 Fallback olarak dashboard gösterildi');
        }
        return;
    }

    // İlgili nav linki aktif et
    const targetLink = document.querySelector(`[data-section="${sectionName}"]`);
    if (targetLink) {
        // Önce tüm linklerden active'i kaldır
        navLinks.forEach(link => link.classList.remove('active'));
        // Sonra hedef linki aktif et
        targetLink.classList.add('active');
        
        if (pageTitle) {
            const titleText = targetLink.textContent.trim().replace(/^\s*[\d\.]+\s*/, '');
            pageTitle.textContent = titleText;
        }
    }

    // Mevcut bölümü güncelle
    currentSection = actualSectionId;
}

function setupMobileMenu() {
    const mobileMenuBtns = document.querySelectorAll('.mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');

    if (mobileMenuBtns.length > 0 && sidebar) {
        console.log('📱 Mobile menu kuruluyor...', mobileMenuBtns.length, 'buton bulundu');

        mobileMenuBtns.forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                sidebar.classList.toggle('active');
                console.log('📱 Mobile menu toggle:', sidebar.classList.contains('active'));
            });
        });

        // Sidebar dışına tıklandığında kapat
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 1024) {
                if (!sidebar.contains(e.target) && !e.target.closest('.mobile-menu-btn')) {
                    sidebar.classList.remove('active');
                }
            }
        });

        // Escape tuşu ile kapat
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
            }
        });

        // Nav link'lere tıklandığında mobile menüyü kapat
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (window.innerWidth <= 1024) {
                    sidebar.classList.remove('active');
                }
            });
        });
    } else {
        console.error('❌ Mobile menu butonları veya sidebar bulunamadı!');
    }
}

function setupSaveFunction() {
    const saveBtn = document.getElementById('save-btn');

    if (saveBtn) {
        console.log('💾 Save fonksiyonu kuruluyor...');

        saveBtn.addEventListener('click', function(e) {
            e.preventDefault();
            saveAdminData();
        });
    }
}

function saveAdminData() {
    const saveBtn = document.getElementById('save-btn');

    if (!saveBtn) return;

    console.log('💾 Veriler kaydediliyor...');

    // Loading durumunu göster
    saveBtn.classList.add('loading');
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    saveBtn.disabled = true;

    // Form verilerini topla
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
        dashboard: {
            stats: {
                totalUsers: getValue('total-users'),
                totalOrders: getValue('total-orders'),
                totalRevenue: getValue('total-revenue'),
                activeComments: getValue('active-comments')
            },
            platforms: {
                etsy: getValue('etsy-percentage'),
                ebay: getValue('ebay-percentage'),
                fiverr: getValue('fiverr-percentage')
            },
            pricing: {
                pricePerComment: getValue('price-per-comment'),
                expressDeliveryFee: getValue('express-delivery-fee'),
                economyDeliveryDiscount: getValue('economy-delivery-discount')
            },
            messages: {
                welcome: getValue('welcome-message'),
                orderSuccess: getValue('order-success-message')
            }
        },
        lastUpdated: new Date().toISOString(),
        version: '2.1'
    };

    console.log('📝 Kaydedilecek veriler:', adminData);

    // Simülasyon gecikmes
    setTimeout(() => {
        try {
            localStorage.setItem('reviewboost-admin-data', JSON.stringify(adminData));

            // Başarı durumu
            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Başarıyla Kaydedildi!';
            saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            saveBtn.disabled = false;

            showAlert('Tüm değişiklikler başarıyla kaydedildi! 🎉', 'success');

            console.log('✅ Veriler başarıyla kaydedildi');

            // 3 saniye sonra normal duruma dön
            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
                markAsSaved();
            }, 3000);

        } catch (error) {
            console.error('❌ Kaydetme hatası:', error);

            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Hata Oluştu!';
            saveBtn.style.background = 'linear-gradient(135deg, #dc3545, #c82333)';
            saveBtn.disabled = false;

            showAlert('Kaydetme sırasında bir hata oluştu! Lütfen tekrar deneyin.', 'error');

            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
            }, 3000);
        }
    }, 2000);
}

function loadAdminData() {
    console.log('📂 Admin verileri yükleniyor...');

    try {
        const savedData = localStorage.getItem('reviewboost-admin-data');

        if (savedData) {
            const data = JSON.parse(savedData);
            console.log('📄 Kaydedilmiş veriler bulundu:', data);

            // Hero verilerini yükle
            if (data.hero) {
                setValue('hero-title', data.hero.title);
                setValue('hero-description', data.hero.description);
                setValue('hero-btn1', data.hero.btn1);
                setValue('hero-btn2', data.hero.btn2);
            }

            // Features verilerini yükle
            if (data.features) {
                setValue('features-title', data.features.title);
                setValue('features-description', data.features.description);
            }

            // Site verilerini yükle
            if (data.site) {
                setValue('site-title', data.site.title);
                setValue('site-description', data.site.description);
                setValue('contact-email', data.site.contactEmail);
                setValue('contact-phone', data.site.contactPhone);
            }

            // Dashboard verilerini yükle
            if (data.dashboard) {
                if (data.dashboard.stats) {
                    setValue('total-users', data.dashboard.stats.totalUsers);
                    setValue('total-orders', data.dashboard.stats.totalOrders);
                    setValue('total-revenue', data.dashboard.stats.totalRevenue);
                    setValue('active-comments', data.dashboard.stats.activeComments);
                }
                if (data.dashboard.platforms) {
                    setValue('etsy-percentage', data.dashboard.platforms.etsy);
                    setValue('ebay-percentage', data.dashboard.platforms.ebay);
                    setValue('fiverr-percentage', data.dashboard.platforms.fiverr);
                }
                if (data.dashboard.pricing) {
                    setValue('price-per-comment', data.dashboard.pricing.pricePerComment);
                    setValue('express-delivery-fee', data.dashboard.pricing.expressDeliveryFee);
                    setValue('economy-delivery-discount', data.dashboard.pricing.economyDeliveryDiscount);
                }
                if (data.dashboard.messages) {
                    setValue('welcome-message', data.dashboard.messages.welcome);
                    setValue('order-success-message', data.dashboard.messages.orderSuccess);
                }
            }

            markAsSaved();
            console.log('✅ Admin verileri başarıyla yüklendi');

        } else {
            console.log('📝 Kaydedilmiş veri bulunamadı, varsayılan veriler yükleniyor...');
            loadDefaultData();
        }
    } catch (error) {
        console.error('❌ Veri yükleme hatası:', error);
        showAlert('Veriler yüklenirken bir hata oluştu. Varsayılan veriler kullanılacak.', 'error');
        loadDefaultData();
    }
}

function loadDefaultData() {
    console.log('🔄 Varsayılan veriler yükleniyor...');

    const defaultData = {
        'hero-title': 'Yapay Zeka ile Tek Tıkla\nE-ticaret Başarısı',
        'hero-description': 'TrustReviewz ile Etsy, eBay ve Fiverr\'da satışlarınızı artırın!',
        'hero-btn1': 'Kayıt Ol',
        'hero-btn2': 'Giriş Yap',
        'features-title': 'Yapay Zeka Destekli Yorum Sistemi',
        'features-description': 'Tüm platformları tek panelde yönet. Yapay zekanın gücüyle satışlarını artır.',
        'site-title': 'TrustReviewz',
        'site-description': 'E-ticaret başarısı için güvenilir yorum hizmetleri',
        'contact-email': 'info@trustreviewz.com',
        'contact-phone': '+90 XXX XXX XX XX',
        'total-users': '1247',
        'total-orders': '856',
        'total-revenue': '45230',
        'active-comments': '3421',
        'etsy-percentage': '45',
        'ebay-percentage': '35',
        'fiverr-percentage': '20',
        'price-per-comment': '30',
        'express-delivery-fee': '50',
        'economy-delivery-discount': '25',
        'welcome-message': 'Merhaba! Size nasıl yardımcı olabilirim? 👋',
        'order-success-message': 'Siparişiniz başarıyla oluşturuldu! En kısa sürede işleme alınacaktır.',
        // SEO Ayarları
        'meta-title': 'TrustReviewz - E-ticaret Başarısı İçin Güvenilir Yorum Hizmetleri',
        'meta-description': 'Etsy, eBay ve Fiverr\'da satışlarınızı artırın! Yapay zeka destekli yorum sistemiyle e-ticaret başarısı.',
        'meta-keywords': 'e-ticaret, yorum hizmetleri, etsy, ebay, fiverr, yapay zeka, satış artışı',
        'canonical-url': 'https://trustreviewz.com',
        'og-title': 'TrustReviewz - E-ticaret Başarısı',
        'og-description': 'Yapay zeka ile e-ticaret satışlarınızı artırın',
        'og-image': 'https://trustreviewz.com/og-image.jpg',
        // Logo Ayarları
        'main-logo': 'https://trustreviewz.com/logo.png',
        'white-logo': 'https://trustreviewz.com/logo-white.png',
        'favicon-url': 'https://trustreviewz.com/favicon.ico',
        'apple-icon': 'https://trustreviewz.com/apple-touch-icon.png',
        'logo-alt': 'TrustReviewz Logo',
        // Teknik SEO
        'ga-tracking-id': '',
        'gtm-id': '',
        'fb-pixel-id': '',
        'robots-content': 'User-agent: *\nAllow: /\nSitemap: https://trustreviewz.com/sitemap.xml',
        'schema-json': '{"@context": "https://schema.org", "@type": "Organization", "name": "TrustReviewz"}',
        // Kod Alanları
        'head-code': '',
        'footer-code': '',
        'custom-css': ''
    };

    Object.keys(defaultData).forEach(key => {
        setValue(key, defaultData[key]);
    });

    markAsSaved();
    console.log('✅ Varsayılan veriler yüklendi');
}

// Chart initialization for admin dashboard
function initializeAdminCharts() {
    if (typeof Chart === 'undefined') {
        console.log('Chart.js not available in admin panel, retrying...');
        setTimeout(initializeAdminCharts, 1000);
        return;
    }

    // Initialize any charts in admin panel
    console.log('Admin charts initialized');
}

// Dashboard Management Functions
function initializeDashboardManagement() {
    console.log('🔄 Dashboard entegrasyonu başlatılıyor...');
    
    // Platform yüzde doğrulama
    const percentageInputs = ['etsy-percentage', 'ebay-percentage', 'fiverr-percentage'];
    percentageInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', validatePercentages);
        }
    });

    // Dashboard verilerini yükle ve senkronize et
    syncDashboardData();

    // Kullanıcı siparişlerini admin panele yükle
    loadUserOrdersToAdmin();

    // Live chat verilerini yükle
    loadLiveChatData();

    // Live chat verilerini her 5 saniyede bir güncelle
    setInterval(loadLiveChatData, 5000);
    
    // Dashboard-Admin senkronizasyonu için interval
    setInterval(syncDashboardData, 10000); // 10 saniyede bir
}

function validatePercentages() {
    const etsy = parseInt(getValue('etsy-percentage')) || 0;
    const ebay = parseInt(getValue('ebay-percentage')) || 0;
    const fiverr = parseInt(getValue('fiverr-percentage')) || 0;

    const total = etsy + ebay + fiverr;

    const hint = document.querySelector('.form-hint');
    if (hint) {
        if (total !== 100) {
            hint.textContent = `Toplam: ${total}% (100 olmalıdır)`;
            hint.style.color = '#dc3545';
        } else {
            hint.textContent = 'Toplam yüzde 100 olmalıdır';
            hint.style.color = '';
        }
    }
}

function loadLiveChatData() {
    try {
        const chatData = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');
        const container = document.getElementById('active-chats-container');
        const chatCount = document.getElementById('chat-count');
        const totalChats = document.getElementById('total-chats');
        const todayChats = document.getElementById('today-chats');
        const pendingChats = document.getElementById('pending-chats');

        if (!container) return;

        if (chatData.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comments"></i>
                    <p>Henüz aktif sohbet bulunmuyor</p>
                </div>
            `;
            if (chatCount) chatCount.textContent = '0';
            return;
        }

        // Active chats render
        container.innerHTML = chatData.map(chat => `
            <div class="chat-item">
                <div class="chat-info">
                    <div class="chat-user">${chat.customerName}</div>
                    <div class="chat-message">${chat.lastMessage}</div>
                    <div class="chat-time">${chat.startTime}</div>
                </div>
                <div class="chat-actions">
                    <span class="chat-status ${chat.status}">${chat.status === 'waiting' ? 'Bekliyor' : 'Aktif'}</span>
                    <button class="btn-icon" onclick="respondToChat('${chat.id}')">
                        <i class="fas fa-reply"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Update stats
        if (chatCount) chatCount.textContent = chatData.length;
        if (totalChats) totalChats.textContent = chatData.length;

        const today = new Date().toLocaleDateString('tr-TR');
        const todayCount = chatData.filter(chat => chat.startTime.includes(today)).length;
        if (todayChats) todayChats.textContent = todayCount;

        const pendingCount = chatData.filter(chat => chat.status === 'waiting').length;
        if (pendingChats) pendingChats.textContent = pendingCount;

    } catch (error) {
        console.error('Live chat verisi yüklenirken hata:', error);
    }
}

function respondToChat(chatId) {
    const response = prompt('Müşteriye cevabınızı yazın:');
    if (response && response.trim()) {
        try {
            let chatData = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');
            const chatIndex = chatData.findIndex(chat => chat.id === chatId);

            if (chatIndex !== -1) {
                if (!chatData[chatIndex].messages) chatData[chatIndex].messages = [];

                chatData[chatIndex].messages.push({
                    id: chatData[chatIndex].messages.length + 1,
                    author: 'Destek Ekibi',
                    type: 'support',
                    content: response.trim(),
                    timestamp: new Date().toLocaleString('tr-TR')
                });

                chatData[chatIndex].lastMessage = response.trim();
                chatData[chatIndex].status = 'active';
                chatData[chatIndex].unread = false;

                localStorage.setItem('adminLiveChats', JSON.stringify(chatData));
                loadLiveChatData();

                // Dashboard'daki chat widget'ına mesajı gönder
                syncChatToUserDashboard(chatId, response.trim());

                showAlert('Cevabınız başarıyla gönderildi!', 'success');
            }
        } catch (error) {
            console.error('Cevap gönderilirken hata:', error);
            showAlert('Cevap gönderilirken bir hata oluştu!', 'error');
        }
    }
}

function syncChatToUserDashboard(chatId, message) {
    // Dashboard chat verilerini güncelle
    const dashboardChatData = {
        id: chatId,
        message: message,
        timestamp: new Date().toISOString(),
        type: 'admin_response'
    };
    
    localStorage.setItem('dashboard-chat-response', JSON.stringify(dashboardChatData));
}

// Navigation event listener'ı güncelle
document.addEventListener('DOMContentLoaded', function() {
    const dashboardManagementNav = document.querySelector('[data-section="dashboard-management"]');
    if (dashboardManagementNav) {
        dashboardManagementNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeDashboardManagement();
            }, 100);
        });
    }
});

function setupAutoSave() {
    const inputs = document.querySelectorAll('.form-control');
    console.log('🔄 Auto-save kuruluyor...', inputs.length, 'input bulundu');

    inputs.forEach(input => {
        input.addEventListener('input', function() {
            markAsUnsaved();
        });

        input.addEventListener('change', function() {
            markAsUnsaved();
        });
    });
}

function markAsUnsaved() {
    const saveBtn = document.getElementById('save-btn');
    if (saveBtn && !saveBtn.classList.contains('loading')) {
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet *';
        saveBtn.style.color = '#ffc107';
        saveBtn.style.border = '2px solid #ffc107';
    }
}

function markAsSaved() {
    const saveBtn = document.getElementById('save-btn');
    if (saveBtn) {
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
        saveBtn.style.color = '';
        saveBtn.style.border = '';
    }
}

// Helper Functions
function getValue(id) {
    const element = document.getElementById(id);
    if (element) {
        return element.value || '';
    }
    console.warn('⚠️ Element bulunamadı:', id);
    return '';
}

function setValue(id, value) {
    const element = document.getElementById(id);
    if (element && value !== undefined && value !== null) {
        element.value = value;
        console.log('📝 Değer set edildi:', id, '=', value);
    } else if (!element) {
        console.warn('⚠️ Element bulunamadı:', id);
    }
}

function showAlert(message, type = 'success') {
    // Mevcut alertleri kaldır
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // Yeni alert oluştur
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;

    const icon = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-triangle';
    alert.innerHTML = `<i class="${icon}"></i> ${message}`;

    // Content area'ya ekle
    const contentArea = document.querySelector('.content-area');
    if (contentArea) {
        contentArea.insertBefore(alert, contentArea.firstChild);

        // 5 saniye sonra otomatik kaldır
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);

        console.log(`📢 Alert gösterildi: ${type} - ${message}`);
    }
}

function initializeSecuritySection() {
    // Security buttons
    const securityBtns = document.querySelectorAll('.security-item button');
    securityBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const actionText = this.textContent;
            alert(`${actionText} özelliği yakında aktif olacak!`);
        });
    });
}

// Users Section Functions
function initializeUsersSection() {
    // Load real user data
    loadRealUserData();

    // Add new user button
    const addUserBtn = document.querySelector('#users .btn-primary');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', function() {
            showAddUserModal();
        });
    }
}

function loadRealUserData() {
    const usersTableBody = document.querySelector('#users tbody');
    if (!usersTableBody) return;

    // Farklı localStorage anahtarlarından kullanıcıları yükle
    let users = [];
    
    // Ana kayıt sisteminden kullanıcıları al
    const mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
    const authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
    const dashboardUsers = JSON.parse(localStorage.getItem('dashboard-users') || '[]');
    
    // Tüm kaynaklardan kullanıcıları birleştir
    users = [...mainUsers, ...authUsers, ...dashboardUsers];
    
    // E-posta bazında tekrarları kaldır
    const uniqueUsers = users.filter((user, index, self) => 
        index === self.findIndex(u => u.email === user.email)
    );
    
    console.log('📊 Yüklenen kullanıcılar:', uniqueUsers.length, 'adet');
    
    // Clear existing table
    usersTableBody.innerHTML = '';

    if (uniqueUsers.length === 0) {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                    Henüz kayıtlı kullanıcı bulunmuyor
                </td>
            </tr>
        `;
        updateTotalUserCount(0);
        return;
    }

    // Add each user to table
    uniqueUsers.forEach(user => {
        const row = document.createElement('tr');
        
        // Kullanıcı verilerini normalize et
        const userName = user.fullName || user.firstName + ' ' + user.lastName || user.name || 'Bilinmiyor';
        const userEmail = user.email || 'Bilinmiyor';
        const userPlan = user.plan || 'Basic';
        const userStatus = user.status || 'Aktif';
        const userDate = user.registrationDate || user.createdAt || new Date().toLocaleDateString('tr-TR');
        const userId = user.id || user.email || Date.now();
        
        const planClass = userPlan.toLowerCase();
        const statusClass = userStatus === 'Aktif' ? 'active' : userStatus === 'Askıda' ? 'pending' : 'inactive';

        row.innerHTML = `
            <td>${userName}</td>
            <td>${userEmail}</td>
            <td><span class="plan ${planClass}">${userPlan}</span></td>
            <td>${userDate}</td>
            <td><span class="status ${statusClass}">${userStatus}</span></td>
            <td>
                <button class="btn-icon edit-user-btn" data-user-id="${userId}">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete-user-btn" data-user-id="${userId}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        usersTableBody.appendChild(row);
    });

    // Add event listeners to new buttons
    attachUserButtonEvents();

    // Update total user count in dashboard
    updateTotalUserCount(uniqueUsers.length);
    
    // Ana localStorage'a birleştirilmiş kullanıcıları kaydet
    localStorage.setItem('trustreviewz-users', JSON.stringify(uniqueUsers));
}

function attachUserButtonEvents() {
    const editBtns = document.querySelectorAll('.edit-user-btn');
    const deleteBtns = document.querySelectorAll('.delete-user-btn');

    editBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const userId = this.getAttribute('data-user-id');
            const users = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
            const user = users.find(u => u.id === userId);
            if (user) {
                const userData = {
                    id: user.id,
                    name: user.fullName,
                    email: user.email,
                    plan: user.plan,
                    status: user.status
                };
                editUser(userData, this.closest('tr'));
            }
        });
    });

    deleteBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const userId = this.getAttribute('data-user-id');
            const users = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
            const user = users.find(u => u.id === userId);
            if (user) {
                deleteUser(user.fullName, user.email, this.closest('tr'), userId);
            }
        });
    });
}

function updateTotalUserCount(count) {
    const totalUsersElement = document.getElementById('total-users');
    if (totalUsersElement) {
        totalUsersElement.value = count.toString();
    }
}

function showAddUserModal() {
    const modalHTML = `
        <div class="user-modal-overlay" id="userModalOverlay">
            <div class="user-modal">
                <div class="modal-header">
                    <h3>Yeni Kullanıcı Ekle</h3>
                    <button class="modal-close" onclick="closeUserModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Ad Soyad</label>
                        <input type="text" id="userFullName" class="form-control" placeholder="Kullanıcının tam adı">
                    </div>
                    <div class="form-group">
                        <label>E-posta</label>
                        <input type="email" id="userEmail" class="form-control" placeholder="kullanici@email.com">
                    </div>
                    <div class="form-group">
                        <label>Plan</label>
                        <select id="userPlan" class="form-control">
                            <option value="Basic">Basic</option>
                            <option value="Pro">Pro</option>
                            <option value="Premium">Premium</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Durum</label>
                        <select id="userStatus" class="form-control">
                            <option value="Aktif">Aktif</option>
                            <option value="Pasif">Pasif</option>
                            <option value="Askıda">Askıda</option>
                        </select>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="closeUserModal()">İptal</button>
                    <button class="btn btn-primary" onclick="saveNewUser()">Kullanıcı Ekle</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function editUser(userData, row) {
    const modalHTML = `
        <div class="user-modal-overlay" id="userModalOverlay">
            <div class="user-modal">
                <div class="modal-header">
                    <h3>Kullanıcı Düzenle</h3>
                    <button class="modal-close" onclick="closeUserModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Ad Soyad</label>
                        <input type="text" id="userFullName" class="form-control" value="${userData.name}">
                    </div>
                    <div class="form-group">
                        <label>E-posta</label>
                        <input type="email" id="userEmail" class="form-control" value="${userData.email}">
                    </div>
                    <div class="form-group">
                        <label>Plan</label>
                        <select id="userPlan" class="form-control">
                            <option value="Basic" ${userData.plan === 'Basic' ? 'selected' : ''}>Basic</option>
                            <option value="Pro" ${userData.plan === 'Pro' ? 'selected' : ''}>Pro</option>
                            <option value="Premium" ${userData.plan === 'Premium' ? 'selected' : ''}>Premium</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Durum</label>
                        <select id="userStatus" class="form-control">
                            <option value="Aktif" ${userData.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
                            <option value="Pasif" ${userData.status === 'Pasif' ? 'selected' : ''}>Pasif</option>
                            <option value="Askıda" ${userData.status === 'Askıda' ? 'selected' : ''}>Askıda</option>
                        </select>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="closeUserModal()">İptal</button>
                    <button class="btn btn-primary" onclick="updateUser('${userData.email}')">Güncelle</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function deleteUser(userName, userEmail, row, userId) {
    if (confirm(`${userName} kullanıcısını silmek istediğinizden emin misiniz?\n\nE-posta: ${userEmail}\n\nBu işlem geri alınamaz!`)) {
        // Remove from localStorage
        const users = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
        const filteredUsers = users.filter(user => user.id !== userId);
        localStorage.setItem('trustreviewz-users', JSON.stringify(filteredUsers));

        // Animate row removal
        row.style.transition = 'all 0.3s ease';
        row.style.opacity = '0';
        row.style.transform = 'translateX(-100%)';

        setTimeout(() => {
            row.remove();
            showAlert(`${userName} kullanıcısı başarıyla silindi!`, 'success');

            // Update user count
            updateTotalUserCount(filteredUsers.length);
        }, 300);
    }
}

function saveNewUser() {
    const fullName = document.getElementById('userFullName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const plan = document.getElementById('userPlan').value;
    const status = document.getElementById('userStatus').value;

    // Validation
    if (!fullName) {
        alert('Lütfen kullanıcının tam adını girin!');
        return;
    }

    if (!email || !isValidEmail(email)) {
        alert('Lütfen geçerli bir e-posta adresi girin!');
        return;
    }

    // Check if email already exists
    const existingEmails = Array.from(document.querySelectorAll('#users tbody tr')).map(row => row.cells[1].textContent);
    if (existingEmails.includes(email)) {
        alert('Bu e-posta adresi zaten kullanılıyor!');
        return;
    }

    // Add new user to table
    const usersTable = document.querySelector('#users tbody');
    const newRow = document.createElement('tr');
    newRow.style.opacity = '0';
    newRow.style.transform = 'translateY(-20px)';

    const planClass = plan.toLowerCase();
    const statusClass = status === 'Aktif' ? 'active' : status === 'Askıda' ? 'pending' : 'inactive';
    const currentDate = new Date().toLocaleDateString('tr-TR');

    newRow.innerHTML = `
        <td>${fullName}</td>
        <td>${email}</td>
        <td><span class="plan ${planClass}">${plan}</span></td>
        <td>${currentDate}</td>
        <td><span class="status ${statusClass}">${status}</span></td>
        <td>
            <button class="btn-icon edit-user-btn">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn-icon delete-user-btn">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;

    usersTable.appendChild(newRow);

    // Add event listeners to new buttons
    const editBtn = newRow.querySelector('.edit-user-btn');
    const deleteBtn = newRow.querySelector('.delete-user-btn');

    editBtn.addEventListener('click', function() {
        const userData = {
            name: fullName,
            email: email,
            plan: plan,
            status: status
        };
        editUser(userData, newRow);
    });

    deleteBtn.addEventListener('click', function() {
        deleteUser(fullName, email, newRow);
    });

    // Animate in
    setTimeout(() => {
        newRow.style.transition = 'all 0.3s ease';
        newRow.style.opacity = '1';
        newRow.style.transform = 'translateY(0)';
    }, 100);

    closeUserModal();
    showAlert(`${fullName} kullanıcısı başarıyla eklendi!`, 'success');

    // Update user count in dashboard if available
    const totalUsersElement = document.getElementById('total-users');
    if (totalUsersElement) {
        const currentCount = parseInt(totalUsersElement.value) || 0;
        totalUsersElement.value = currentCount + 1;
    }
}

function updateUser(originalEmail) {
    const fullName = document.getElementById('userFullName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const plan = document.getElementById('userPlan').value;
    const status = document.getElementById('userStatus').value;

    // Validation
if (!fullName) {
        alert('Lütfen kullanıcının tam adını girin!');
        return;
    }

    if (!email || !isValidEmail(email)) {
        alert('Lütfen geçerli bir e-posta adresi girin!');
        return;
    }

    // Find the user row to update
    const userRows = document.querySelectorAll('#users tbody tr');
    let targetRow = null;

    userRows.forEach(row => {
        if (row.cells[1].textContent === originalEmail) {
            targetRow = row;
        }
    });

    if (targetRow) {
        const planClass = plan.toLowerCase();
        const statusClass = status === 'Aktif' ? 'active' : status === 'Askıda' ? 'pending' : 'inactive';

        // Update row data
        targetRow.cells[0].textContent = fullName;
        targetRow.cells[1].textContent = email;
        targetRow.cells[2].innerHTML = `<span class="plan ${planClass}">${plan}</span>`;
        targetRow.cells[4].innerHTML = `<span class="status ${statusClass}">${status}</span>`;

        // Update event listeners
        const editBtn = targetRow.querySelector('.btn-icon .fa-edit').parentElement;
        const deleteBtn = targetRow.querySelector('.btn-icon .fa-trash').parentElement;

        // Remove old listeners and add new ones
        editBtn.replaceWith(editBtn.cloneNode(true));
        deleteBtn.replaceWith(deleteBtn.cloneNode(true));

        const newEditBtn = targetRow.querySelector('.btn-icon .fa-edit').parentElement;
        const newDeleteBtn = targetRow.querySelector('.btn-icon .fa-trash').parentElement;

        newEditBtn.addEventListener('click', function() {
            const userData = {
                name: fullName,
                email: email,
                plan: plan,
                status: status
            };
            editUser(userData, targetRow);
        });

        newDeleteBtn.addEventListener('click', function() {
            deleteUser(fullName, email, targetRow);
        });

        // Highlight updated row
        targetRow.style.background = 'rgba(0, 212, 170, 0.1)';
        setTimeout(() => {
            targetRow.style.background = '';
        }, 2000);

        closeUserModal();
        showAlert(`${fullName} kullanıcısı başarıyla güncellendi!`, 'success');
    }
}

function closeUserModal() {
    const modal = document.getElementById('userModalOverlay');
    if (modal) {
        modal.remove();
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Users section navigation event listener
document.addEventListener('DOMContentLoaded', function() {
    const usersNav = document.querySelector('[data-section="users"]');
    if (usersNav) {
        usersNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeUsersSection();
            }, 100);
        });
    }
});

// Initialize when orders section is loaded
document.addEventListener('DOMContentLoaded', function() {
    const ordersNav = document.querySelector('[data-section="orders"]');
    if (ordersNav) {
        ordersNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeOrdersManagement();
            }, 100);
        });
    }
}
);

// Function to initialize the orders management section
function initializeOrdersManagement() {
    // Fetch orders data
    fetchOrdersData();
}

// Function to fetch orders data (placeholder)
function fetchOrdersData() {
    // Simulate fetching data from an API
    setTimeout(() => {
        const orders = [
            {
                id: 1,
                customer: 'Ahmet Yılmaz',
                date: '2024-07-20',
                amount: 150,
                status: 'Hazırlanıyor'
            },
            {
                id: 2,
                customer: 'Ayşe Demir',
                date: '2024-07-21',
                amount: 200,
                status: 'Kargoya Verildi'
            },
            {
                id: 3,
                customer: 'Mehmet Can',
                date: '2024-07-22',
                amount: 100,
                status: 'Teslim Edildi'
            }
        ];

        // Display orders data
        displayOrders(orders);
    }, 500);
}

// Function to display orders data (placeholder)
function displayOrders(orders) {
    const ordersTable = document.getElementById('orders-table');
    if (ordersTable) {
        // Clear existing table rows
        ordersTable.innerHTML = '';

        // Create table header
        const tableHeader = `
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Müşteri</th>
                    <th>Tarih</th>
                    <th>Tutar</th>
                    <th>Durum</th>
                    <th>İşlemler</th>
                </tr>
            </thead>
        `;
        ordersTable.innerHTML = tableHeader;

        // Create table body
        const tableBody = document.createElement('tbody');
        orders.forEach(order => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.date}</td>
                <td>${order.amount}</td>
                <td>${order.status}</td>
                <td>
                    <button class="btn-icon edit-order-btn">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete-order-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);

            // Add event listeners to new buttons
            const editBtn = row.querySelector('.edit-order-btn');
            const deleteBtn = row.querySelector('.delete-order-btn');

            editBtn.addEventListener('click', function() {
                editOrder(order);
            });

            deleteBtn.addEventListener('click', function() {
                deleteOrder(order);
            });
        });

        ordersTable.appendChild(tableBody);
    }
}

// Function to edit order (placeholder)
function editOrder(order) {
    // Implement edit order functionality
    alert(`Edit order ${order.id}`);
}

// Function to delete order (placeholder)
function deleteOrder(order) {
    // Implement delete order functionality
    alert(`Delete order ${order.id}`);
}

function viewOrderDetails(orderId) {
    try {
        const customerOrders = JSON.parse(localStorage.getItem('reviewboost-admin-orders') || '[]');
        const order = customerOrders.find(o => o.id === orderId);

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        const photoSection = order.photos && order.photos.length > 0 ? `
            <div class="order-detail-section">
                <h4>📸 Müşteri Fotoğrafları (${order.photos.length} adet)</h4>
                <div class="photos-preview" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 10px; margin-top: 10px;">
                    ${order.photos.slice(0, 4).map(photo => `
                        <img src="${photo.data}" alt="${photo.name}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 8px; cursor: pointer;" onclick="viewOrderPhotos('${orderId}')">
                    `).join('')}
                    ${order.photos.length > 4 ? `<div style="width: 100px; height: 100px; background: rgba(255, 107, 53, 0.2); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: var(--primary-color); cursor: pointer;" onclick="viewOrderPhotos('${orderId}')">+${order.photos.length - 4}</div>` : ''}
                </div>
                <button class="btn btn-outline" onclick="viewOrderPhotos('${orderId}')" style="margin-top: 10px;">
                    <i class="fas fa-images"></i>
                    Tüm Fotoğrafları Görüntüle
                </button>
            </div>
        ` : '<p>Bu siparişte fotoğraf bulunmuyor.</p>';

        const modalHTML = `
            <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
                <div class="order-details-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--border-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 600px; max-height: 90vh; overflow: auto;">
                    <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(255, 107, 53, 0.05);">
                        <h3 style="color: var(--text-primary); margin: 0;">Sipariş Detayları - ${order.id}</h3>
                        <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body" style="padding: 2rem; color: var(--text-primary);">
                        <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(255, 107, 53, 0.05); border-radius: 8px;">
                            <h4>📋 Genel Bilgiler</h4>
                            <p><strong>Müşteri:</strong> ${order.customerName}</p>
                            <p><strong>E-posta:</strong> ${order.customerEmail}</p>
                            <p><strong>Platform:</strong> ${order.platform}</p>
                            <p><strong>Tarih:</strong> ${order.date}</p>
                            <p><strong>Durum:</strong> ${getStatusText(order.status)}</p>
                            <p><strong>Tutar:</strong> ₺${order.amount}</p>
                        </div>

                        <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(255, 107, 53, 0.05); border-radius: 8px;">
                            <h4>🎯 Sipariş İçeriği</h4>
                            <p><strong>Yorum Sayısı:</strong> ${order.commentCount}</p>
                            <p><strong>Rating:</strong> ${order.rating} ⭐</p>
                            <p><strong>Teslimat:</strong> ${order.delivery}</p>
                            <p><strong>Ürün URL:</strong> <a href="${order.productUrl}" target="_blank" style="color: var(--primary-color);">${order.productUrl}</a></p>
                        </div>

                        ${order.customComment ? `
                            <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(255, 107, 53, 0.05); border-radius: 8px;">
                                <h4>💬 Özel Yorum</h4>
                                <p style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 6px; margin: 0;">${order.customComment}</p>
                            </div>
                        ` : ''}

                        ${order.keywords ? `
                            <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(255, 107, 53, 0.05); border-radius: 8px;">
                                <h4>🔑 Anahtar Kelimeler</h4>
                                <p>${order.keywords}</p>
                            </div>
                        ` : ''}

                        <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(255, 107, 53, 0.05); border-radius: 8px;">
                            ${photoSection}
                        </div>
                    </div>
                    <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color); display: flex; gap: 1rem; justify-content: flex-end;">
                        <button class="btn btn-primary" onclick="closeOrderDetailsModal()">Kapat</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

    } catch (error) {
        console.error('❌ Sipariş detay görüntüleme hatası:', error);
        showAlert('Sipariş detayları görüntülenirken bir hata oluştu!', 'error');
    }
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

// Window resize handler
window.addEventListener('resize', function() {
    const sidebar = document.querySelector('.sidebar');

    if (window.innerWidth > 1024 && sidebar) {
        sidebar.classList.remove('active');
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+S veya Cmd+S ile kaydet
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveAdminData();
    }

    // Ctrl+Shift+D ile dashboard'a git
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        showSection('dashboard');
    }
});

// Page visibility API - sayfa odaklandığında verileri yenile
document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        console.log('👁️ Sayfa odaklandı, veriler kontrol ediliyor...');
        // İsteğe bağlı: verileri yenile
    }
});

console.log('📦 Admin.js tamamen yüklendi ve hazır!');

// Data reset function
function resetAllData() {
    if (confirm('Tüm admin verileri silinecek! Bu işlem geri alınamaz. Emin misiniz?')) {
        // Clear all ReviewBoost related localStorage data
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.includes('reviewboost')) {
                keysToRemove.push(key);
            }
        }

        keysToRemove.forEach(key => localStorage.removeItem(key));

        // Also clear admin specific keys
        localStorage.removeItem('adminLiveChats');
        localStorage.removeItem('adminData');

        showAlert('Tüm veriler temizlendi! Sayfa yenileniyor...', 'success');

        setTimeout(() => {
            window.location.reload();
        }, 2000);
    }
}

// The following code initializes different sections of the admin panel
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all sections
    // initializeDashboard();
    // initializeUsersSection();
    // initializeOrdersSection();
    // initializePackagesSection();
});

// Packages Section Functions
function initializePackagesSection() {
    console.log('📦 Paketler bölümü başlatılıyor...');

    // Add package form submit handler
    const addPackageForm = document.getElementById('add-package-form');
    if (addPackageForm) {
        addPackageForm.addEventListener('submit', function(e) {
            e.preventDefault();
            addNewPackage();
        });
    }

    // Edit package buttons
    const editBtns = document.querySelectorAll('.edit-package');
    editBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const packageId = this.getAttribute('data-id');
            editPackage(packageId);
        });
    });

    // Delete package buttons
    const deleteBtns = document.querySelectorAll('.delete-package');
    deleteBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const packageId = this.getAttribute('data-id');
            const row = this.closest('tr');
            const packageName = row.cells[0].textContent;
            deletePackage(packageId, packageName);
        });
    });

    // Toggle package status buttons
    const toggleBtns = document.querySelectorAll('.toggle-package');
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const packageId = this.getAttribute('data-id');
            const isActive = this.getAttribute('data-active') === 'true';
            togglePackageStatus(packageId, isActive);
        });
    });
}

function addNewPackage() {
    const packageName = getValue('package-name');
    const packagePrice = getValue('package-price');
    const packageComments = getValue('package-comments');
    const packageDelivery = getValue('package-delivery');
    const packageDescription = getValue('package-description');
    const packageFeatures = getValue('package-features');

    // Validation
    if (!packageName.trim()) {
        showAlert('Paket adı boş olamaz!', 'error');
        return;
    }
    if (!packagePrice || packagePrice <= 0) {
        showAlert('Geçerli bir fiyat girin!', 'error');
        return;
    }
    if (!packageComments || packageComments <= 0) {
        showAlert('Geçerli bir yorum sayısı girin!', 'error');
        return;
    }
    if (!packageDelivery) {
        showAlert('Teslimat süresi seçin!', 'error');
        return;
    }

    // Add to table
    const tableBody = document.getElementById('packages-table-body');
    if (tableBody) {
        const newRow = document.createElement('tr');

        // Generate delivery status
        let deliveryStatus = '';
        let deliveryClass = '';
        switch(packageDelivery) {
            case '24h':
                deliveryStatus = '24 Saat';
                deliveryClass = 'completed';
                break;
            case '3days':
                deliveryStatus = '3 Gün';
                deliveryClass = 'pending';
                break;
            case '7days':
                deliveryStatus = '7 Gün';
                deliveryClass = 'processing';
                break;
        }

        const newId = Date.now();
        newRow.innerHTML = `
            <td><strong>${packageName}</strong></td>
            <td>₺${packagePrice}</td>
            <td>${packageComments} yorum</td>
            <td><span class="status ${deliveryClass}">${deliveryStatus}</span></td>
            <td>0</td>
            <td><span class="status active">Aktif</span></td>
            <td>
                <button class="btn-icon edit-package" data-id="${newId}" title="Düzenle">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete-package" data-id="${newId}" title="Sil">
                    <i class="fas fa-trash"></i>
                </button>
                <button class="btn-icon toggle-package" data-id="${newId}" data-active="true" title="Durumu Değiştir">
                    <i class="fas fa-toggle-on"></i>
                </button>
            </td>
        `;

        tableBody.appendChild(newRow);

        // Clear form
        setValue('package-name', '');
        setValue('package-price', '');
        setValue('package-comments', '');
        setValue('package-delivery', '');
        setValue('package-description', '');
        setValue('package-features', '');

        // Reinitialize event listeners for new buttons
        initializePackagesSection();

        showAlert(`${packageName} paketi başarıyla eklendi!`, 'success');
    }
}

function editPackage(packageData, row) {
    const modalHTML = `
        <div class="package-modal-overlay" id="packageModalOverlay">
            <div class="package-modal">
                <div class="modal-header">
                    <h3>Paket Düzenle</h3>
                    <button class="modal-close" onclick="closePackageModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Paket Adı</label>
                        <input type="text" id="packageName" class="form-control" value="${packageData.name}">
                    </div>
                    <div class="form-group">
                        <label>Açıklama</label>
                        <textarea id="packageDescription" class="form-control">${packageData.description}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Fiyat</label>
                        <input type="number" id="packagePrice" class="form-control" value="${packageData.price}">
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="closePackageModal()">İptal</button>
                    <button class="btn btn-primary" onclick="updatePackage('${packageData.name}')">Güncelle</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function deletePackage(packageName, row) {
    if (confirm(`${packageName} paketini silmek istediğinizden emin misiniz?\n\nBu işlem geri alınamaz!`)) {
        // Animate row removal
        row.style.transition = 'all 0.3s ease';
        row.style.opacity = '0';
        row.style.transform = 'translateX(-100%)';

        setTimeout(() => {
            row.remove();
            showAlert(`${packageName} paketi başarıyla silindi!`, 'success');

        }, 300);
    }
}

function saveNewPackage() {
    const packageName = document.getElementById('packageName').value.trim();
    const packageDescription = document.getElementById('packageDescription').value.trim();
    const packagePrice = document.getElementById('packagePrice').value;

    // Validation
    if (!packageName) {
        alert('Lütfen paket adını girin!');
        return;
    }

    if (!packageDescription) {
        alert('Lütfen paket açıklamasını girin!');
        return;
    }

    if (!packagePrice) {
        alert('Lütfen paket fiyatını girin!');
        return;
    }

    // Add new package to table
    const packagesTable = document.querySelector('#packages tbody');
    const newRow = document.createElement('tr');
    newRow.style.opacity = '0';
    newRow.style.transform = 'translateY(-20px)';

    newRow.innerHTML = `
        <td>${packageName}</td>
        <td>${packageDescription}</td>
        <td>${packagePrice}</td>
        <td>
            <button class="btn-icon edit-package-btn">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn-icon delete-package-btn">
                <i class="fas fa-trash"></i>
            </button>
        </td>
    `;

    packagesTable.appendChild(newRow);

    // Add event listeners to new buttons
    const editBtn = newRow.querySelector('.edit-package-btn');
    const deleteBtn = newRow.querySelector('.delete-package-btn');

    editBtn.addEventListener('click', function() {
        const packageData = {
            name: packageName,
            description: packageDescription,
            price: packagePrice,
        };
        editPackage(packageData, newRow);
    });

    deleteBtn.addEventListener('click', function() {
        deletePackage(packageName, newRow);
    });

    // Animate in
    setTimeout(() => {
        newRow.style.transition = 'all 0.3s ease';
        newRow.style.opacity = '1';
        newRow.style.transform = 'translateY(0)';
    }, 100);

    closePackageModal();
    showAlert(`${packageName} paketi başarıyla eklendi!`, 'success');
}

function updatePackage(originalName) {
    const packageName = document.getElementById('packageName').value.trim();
    const packageDescription = document.getElementById('packageDescription').value.trim();
    const packagePrice = document.getElementById('packagePrice').value;

    // Validation
    if (!packageName) {
        alert('Lütfen paket adını girin!');
        return;
    }

    if (!packageDescription) {
        alert('Lütfen paket açıklamasını girin!');
        return;
    }

    if (!packagePrice) {
        alert('Lütfen paket fiyatını girin!');
        return;
    }

    // Find the package row to update
    const packageRows = document.querySelectorAll('#packages tbody tr');
    let targetRow = null;

    packageRows.forEach(row => {
        if (row.cells[0].textContent === originalName) {
            targetRow = row;
        }
    });

    if (targetRow) {

        // Update row data
        targetRow.cells[0].textContent = packageName;
        targetRow.cells[1].textContent = packageDescription;
        targetRow.cells[2].textContent = packagePrice;

        // Update event listeners
        const editBtn = targetRow.querySelector('.btn-icon .fa-edit').parentElement;
        const deleteBtn = targetRow.querySelector('.btn-icon .fa-trash').parentElement;

        // Remove old listeners and add new ones
        editBtn.replaceWith(editBtn.cloneNode(true));
        deleteBtn.replaceWith(deleteBtn.cloneNode(true));

        const newEditBtn = targetRow.querySelector('.btn-icon .fa-edit').parentElement;
        const newDeleteBtn = targetRow.querySelector('.btn-icon .fa-trash').parentElement;

        newEditBtn.addEventListener('click', function() {
            const packageData = {
                name: packageName,
                description: packageDescription,
                price: packagePrice,
            };
            editPackage(packageData, targetRow);
        });

        newDeleteBtn.addEventListener('click', function() {
            deletePackage(packageName, targetRow);
        });

        // Highlight updated row
        targetRow.style.background = 'rgba(0, 212, 170, 0.1)';
        setTimeout(() => {
            targetRow.style.background = '';
        }, 2000);

        closePackageModal();
        showAlert(`${packageName} paketi başarıyla güncellendi!`, 'success');
    }
}

function editPackage(packageId) {
    const row = document.querySelector(`[data-id="${packageId}"]`).closest('tr');
    const packageName = row.cells[0].textContent.replace('<strong>', '').replace('</strong>', '');
    const packagePrice = row.cells[1].textContent.replace('₺', '');

    // Simple edit - prompt for new values
    const newName = prompt('Yeni paket adı:', packageName);
    const newPrice = prompt('Yeni fiyat (₺):', packagePrice);

    if (newName && newPrice && !isNaN(newPrice)) {
        row.cells[0].innerHTML = `<strong>${newName}</strong>`;
        row.cells[1].textContent = `₺${newPrice}`;

        showAlert(`${newName} paketi güncellendi!`, 'success');
    }
}

function deletePackage(packageId, packageName) {
    if (confirm(`${packageName} paketini silmek istediğinizden emin misiniz?`)) {
        const row = document.querySelector(`[data-id="${packageId}"]`).closest('tr');
        row.style.transition = 'all 0.3s ease';
        row.style.opacity = '0';
        row.style.transform = 'translateX(-100%)';

        setTimeout(() => {
            row.remove();
            showAlert(`${packageName} paketi silindi!`, 'success');
        }, 300);
    }
}

function togglePackageStatus(packageId, isActive) {
    const row = document.querySelector(`[data-id="${packageId}"]`).closest('tr');
    const statusCell = row.cells[5];
    const toggleBtn = document.querySelector(`[data-id="${packageId}"].toggle-package`);

    if (isActive) {
        // Pasif yap
        statusCell.innerHTML = '<span class="status inactive">Pasif</span>';
        toggleBtn.innerHTML = '<i class="fas fa-toggle-off"></i>';
        toggleBtn.setAttribute('data-active', 'false');
        showAlert('Paket pasif duruma getirildi!', 'success');
    } else {
        // Aktif yap
        statusCell.innerHTML = '<span class="status active">Aktif</span>';
        toggleBtn.innerHTML = '<i class="fas fa-toggle-on"></i>';
        toggleBtn.setAttribute('data-active', 'true');
        showAlert('Paket aktif duruma getirildi!', 'success');
    }
}

// Packages section navigation event listener
document.addEventListener('DOMContentLoaded', function() {
    const packagesNav = document.querySelector('[data-section="packages"]');
    if (packagesNav) {
        packagesNav.addEventListener('click', function() {
            setTimeout(() => {
                initializePackagesSection();
            }, 100);
        });
    }

    // Initialize packages section immediately if it's active
    if (document.getElementById('packages')) {
        initializePackagesSection();
    }

    // SEO section navigation event listener
    const seoNav = document.querySelector('[data-section="seo-settings"]');
    if (seoNav) {
        seoNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeSeoSection();
            }, 100);
        });
    }

    // Page Management section navigation event listener
    const pageManagementNav = document.querySelector('[data-section="page-management"]');
    if (pageManagementNav) {
        pageManagementNav.addEventListener('click', function() {
            setTimeout(() => {
                initializePageManagement();
            }, 100);
        });
    }
});

// SEO Section Functions
function initializeSeoSection() {
    console.log('🔍 SEO bölümü başlatılıyor...');

    // SEO önizleme güncellemeleri için event listener'lar
    const seoInputs = [
        'meta-title', 'meta-description', 'og-title', 'og-description', 'og-image', 'canonical-url'
    ];

    seoInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', updateSeoPreview);
        }
    });

    // İlk yükleme için önizlemeyi güncelle
    updateSeoPreview();
}

function updateSeoPreview() {
    console.log('🔍 SEO önizleme güncelleniyor...');

    // Google Search Preview
    const previewTitle = document.getElementById('preview-title');
    const previewDescription = document.getElementById('preview-description');
    const previewUrl = document.getElementById('preview-url');

    // Social Media Preview
    const previewOgTitle = document.getElementById('preview-og-title');
    const previewOgDescription = document.getElementById('preview-og-description');
    const previewOgImage = document.getElementById('preview-og-image');

    // Değerleri al
    const metaTitle = getValue('meta-title') || 'TrustReviewz - E-ticaret Başarısı';
    const metaDescription = getValue('meta-description') || 'Yapay zeka ile e-ticaret satışlarınızı artırın...';
    const canonicalUrl = getValue('canonical-url') || 'trustreviewz.com';
    const ogTitle = getValue('og-title') || metaTitle;
    const ogDescription = getValue('og-description') || metaDescription;
    const ogImage = getValue('og-image');

    // Google Preview güncellemesi
    if (previewTitle) {
        previewTitle.textContent = truncateText(metaTitle, 60);
        previewTitle.style.color = metaTitle.length > 60 ? '#ea4335' : '#1a0dab';
    }

    if (previewDescription) {
        previewDescription.textContent = truncateText(metaDescription, 160);
        previewDescription.style.color = metaDescription.length > 160 ? '#ea4335' : '#545454';
    }

    if (previewUrl) {
        const cleanUrl = canonicalUrl.replace(/^https?:\/\//, '');
        previewUrl.textContent = cleanUrl;
    }

    // Social Media Preview güncellemesi
    if (previewOgTitle) {
        previewOgTitle.textContent = truncateText(ogTitle, 40);
    }

    if (previewOgDescription) {
        previewOgDescription.textContent = truncateText(ogDescription, 60);
    }

    if (previewOgImage) {
        if (ogImage && ogImage.trim()) {
            previewOgImage.innerHTML = `<img src="${ogImage}" alt="OG Image" style="width:100%;height:100%;object-fit:cover;" onerror="this.parentElement.innerHTML='🖼️'">`;
        } else {
            previewOgImage.innerHTML = '🖼️';
        }
    }
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) {
        return text;
    }
    return text.substring(0, maxLength - 3) + '...';}

function generateMetaTags() {
    const seoData = {
        title: getValue('meta-title'),
        description: getValue('meta-description'),
        keywords: getValue('meta-keywords'),
        canonical: getValue('canonical-url'),
        ogTitle: getValue('og-title'),
        ogDescription: getValue('og-description'),
        ogImage: getValue('og-image'),
        favicon: getValue('favicon-url'),
        appleIcon: getValue('apple-icon'),
        gaId: getValue('ga-tracking-id'),
        gtmId: getValue('gtm-id'),
        fbPixelId: getValue('fb-pixel-id'),
        headCode: getValue('head-code'),
        footerCode: getValue('footer-code'),
        customCss: getValue('custom-css')
    };

    console.log('📝 Meta etiketler oluşturuluyor:', seoData);

    // Bu veriler ana sayfaya uygulanabilir
    localStorage.setItem('trustreviewz-seo-data', JSON.stringify(seoData));
    showAlert('SEO ayarları kaydedildi! Ana sayfaya uygulanması için sayfayı yenileyin.', 'success');
}

// SEO verilerini kaydetme fonksiyonunu save işlemine dahil et
const originalSaveFunction = saveAdminData;
saveAdminData = function() {
    // Önce orijinal save işlemini yap
    originalSaveFunction();

    // Sonra SEO verilerini de kaydet
    generateMetaTags();
};

// Page Management Functions
let currentEditingPage = null;
let pagesData = {};

function initializePageManagement() {
    console.log('📄 Sayfa yönetimi başlatılıyor...');

    // Load pages data
    loadPagesData();

    // Setup event listeners
    setupPageManagementEvents();

    // Update pages table
    updatePagesTable();
}

function setupPageManagementEvents() {
    const addNewPageBtn = document.getElementById('add-new-page-btn');
    const savePageBtn = document.getElementById('save-page-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    const closePreviewBtn = document.getElementById('close-preview-btn');

    if (addNewPageBtn) {
        addNewPageBtn.addEventListener('click', function() {
            showPageEditor();
        });
    }

    if (savePageBtn) {
        savePageBtn.addEventListener('click', function() {
            savePage();
        });
    }

    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', function() {
            hidePageEditor();
        });
    }

    if (closePreviewBtn) {
        closePreviewBtn.addEventListener('click', function() {
            hidePagePreview();
        });
    }

    // Real-time URL generation
    const pageNameInput = document.getElementById('page-name');
    const pageUrlInput = document.getElementById('page-url');

    if (pageNameInput && pageUrlInput) {
        pageNameInput.addEventListener('input', function() {
            if (!currentEditingPage) {
                const url = generateUrlFromName(this.value);
                pageUrlInput.value = url;
            }
        });
    }
}

function loadPagesData() {
    try {
        const savedPages = localStorage.getItem('trustreviewz-pages-data');
        if (savedPages) {
            pagesData = JSON.parse(savedPages);
            console.log('📄 Sayfa verileri yüklendi:', Object.keys(pagesData).length, 'sayfa');
        } else {
            // Initialize with default pages
            pagesData = {
                'index.html': {
                    name: 'Ana Sayfa',
                    title: 'TrustReviewz - Ana Sayfa',
                    metaDescription: 'E-ticaret başarısı için güvenilir yorum hizmetleri',
                    content: getDefaultPageContent('index'),
                    customCSS: '',
                    customJS: '',
                    status: 'active',
                    showInMenu: 'yes',
                    lastUpdated: new Date().toLocaleDateString('tr-TR')
                },
                'dashboard.html': {
                    name: 'Dashboard',
                    title: 'TrustReviewz - Kullanıcı Paneli',
                    metaDescription: 'Kullanıcı dashboard paneli',
                    content: getDefaultPageContent('dashboard'),
                    customCSS: '',
                    customJS: '',
                    status: 'active',
                    showInMenu: 'no',
                    lastUpdated: new Date().toLocaleDateString('tr-TR')
                }
            };
            savePagesData();
        }
    } catch (error) {
        console.error('❌ Sayfa verileri yüklenirken hata:', error);
        showAlert('Sayfa verileri yüklenirken bir hata oluştu!', 'error');
    }
}

function savePagesData() {
    try {
        localStorage.setItem('trustreviewz-pages-data', JSON.stringify(pagesData));
        console.log('✅ Sayfa verileri kaydedildi');
    } catch (error) {
        console.error('❌ Sayfa verileri kaydedilirken hata:', error);
        showAlert('Sayfa verileri kaydedilemedi!', 'error');
    }
}

function updatePagesTable() {
    const tableBody = document.getElementById('pages-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    Object.keys(pagesData).forEach(url => {
        const page = pagesData[url];
        const row = document.createElement('tr');

        const statusClass = page.status === 'active' ? 'active' : page.status === 'draft' ? 'pending' : 'inactive';

        row.innerHTML = `
            <td><strong>${page.name}</strong></td>
            <td>/${url}</td>
            <td><span class="status ${statusClass}">${getStatusText(page.status)}</span></td>
            <td>${page.lastUpdated}</td>
            <td>
                <button class="btn-icon" onclick="editPage('${url}')" title="Düzenle">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon" onclick="previewPage('${url}')" title="Önizle">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn-icon" onclick="downloadPage('${url}')" title="İndir">
                    <i class="fas fa-download"></i>
                </button>
                ${url !== 'index.html' && url !== 'dashboard.html' ? `
                <button class="btn-icon" onclick="deletePage('${url}')" title="Sil">
                    <i class="fas fa-trash"></i>
                </button>
                ` : ''}
            </td>
        `;

        tableBody.appendChild(row);
    });
}

function showPageEditor(pageUrl = null) {
    const editor = document.getElementById('page-editor');
    const title = document.getElementById('page-editor-title');

    if (!editor) return;

    currentEditingPage = pageUrl;

    if (pageUrl && pagesData[pageUrl]) {
        // Edit existing page
        const page = pagesData[pageUrl];
        title.textContent = `"${page.name}" Sayfasını Düzenle`;

        setValue('page-name', page.name);
        setValue('page-url', pageUrl);
        setValue('page-title', page.title);
        setValue('page-meta-description', page.metaDescription);
        setValue('page-content', page.content);
        setValue('page-custom-css', page.customCSS);
        setValue('page-custom-js', page.customJS);
        setValue('page-status', page.status);
        setValue('page-show-in-menu', page.showInMenu);

        // Disable URL editing for system pages
        const urlInput = document.getElementById('page-url');
        if (urlInput) {
            urlInput.disabled = (pageUrl === 'index.html' || pageUrl === 'dashboard.html');
        }
    } else {
        // Create new page
        title.textContent = 'Yeni Sayfa Oluştur';

        setValue('page-name', '');
        setValue('page-url', '');
        setValue('page-title', '');
        setValue('page-meta-description', '');
        setValue('page-content', getDefaultPageContent('new'));
        setValue('page-custom-css', '');
        setValue('page-custom-js', '');
        setValue('page-status', 'active');
        setValue('page-show-in-menu', 'no');

        const urlInput = document.getElementById('page-url');
        if (urlInput) {
            urlInput.disabled = false;
        }
    }

    editor.style.display = 'block';
    editor.scrollIntoView({ behavior: 'smooth' });
}

function hidePageEditor() {
    const editor = document.getElementById('page-editor');
    if (editor) {
        editor.style.display = 'none';
    }
    currentEditingPage = null;
}

function savePage() {
    const pageName = getValue('page-name').trim();
    const pageUrl = getValue('page-url').trim();
    const pageTitle = getValue('page-title').trim();
    const pageMetaDescription = getValue('page-meta-description').trim();
    const pageContent = getValue('page-content');
    const pageCustomCSS = getValue('page-custom-css');
    const pageCustomJS = getValue('page-custom-js');
    const pageStatus = getValue('page-status');
    const pageShowInMenu = getValue('page-show-in-menu');

    // Validation
    if (!pageName) {
        showAlert('Sayfa adı boş olamaz!', 'error');
        return;
    }

    if (!pageUrl) {
        showAlert('URL boş olamaz!', 'error');
        return;
    }

    if (!pageUrl.endsWith('.html')) {
        showAlert('URL .html ile bitmelidir!', 'error');
        return;
    }


// Dashboard Senkronizasyon Fonksiyonları
function syncDashboardData() {
    console.log('🔄 Dashboard verileri senkronize ediliyor...');
    
    try {
        // Dashboard'tan kullanıcı siparişlerini al
        const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        const dashboardUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
        
        // Admin panelde kullanmak için sipariş verilerini dönüştür
        const adminOrders = userOrders.map(order => ({
            id: order.id,
            customerName: 'Dashboard Kullanıcısı',
            customerEmail: 'dashboard@user.com',
            platform: order.platform,
            commentCount: order.commentCount,
            rating: order.rating,
            status: order.status,
            amount: order.totalPrice,
            date: new Date(order.createdAt || order.timestamp).toLocaleDateString('tr-TR'),
            productUrl: order.productUrl,
            customComment: order.customComment,
            keywords: order.keywords,
            delivery: order.delivery,
            photos: order.photos || [],
            progress: order.progress || 0,
            createdAt: order.createdAt || order.timestamp
        }));
        
        // Admin panelin sipariş verisini güncelle
        const existingAdminOrders = JSON.parse(localStorage.getItem('reviewboost-admin-orders') || '[]');
        const mergedOrders = [...existingAdminOrders];
        
        // Dashboard siparişlerini admin panele ekle (eğer yoksa)
        adminOrders.forEach(dashOrder => {
            const exists = mergedOrders.find(adminOrder => adminOrder.id === dashOrder.id);
            if (!exists) {
                mergedOrders.push(dashOrder);
            }
        });
        
        localStorage.setItem('reviewboost-admin-orders', JSON.stringify(mergedOrders));
        
        // Dashboard istatistiklerini güncelle
        updateDashboardStats(userOrders, dashboardUsers);
        
        console.log('✅ Dashboard verileri senkronize edildi');
        
    } catch (error) {
        console.error('❌ Dashboard senkronizasyon hatası:', error);
    }
}

function loadUserOrdersToAdmin() {
    console.log('📦 Kullanıcı siparişleri admin panele yükleniyor...');
    
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const ordersTableBody = document.getElementById('orders-table-body');
    
    if (!ordersTableBody || userOrders.length === 0) return;
    
    // Mevcut admin siparişlerini al
    let adminOrdersHTML = ordersTableBody.innerHTML;
    
    // Dashboard siparişlerini admin tablosuna ekle
    userOrders.forEach(order => {
        const statusClass = getOrderStatusClass(order.status);
        const statusText = getOrderStatusText(order.status);
        const progress = order.progress || 0;
        
        adminOrdersHTML += `
            <tr class="dashboard-order">
                <td>${order.id}</td>
                <td>Dashboard Kullanıcı</td>
                <td><span class="platform ${order.platform}">${order.platform.toUpperCase()}</span></td>
                <td>${order.commentCount}</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
                <td>
                    <div class="progress-bar-mini">
                        <div class="progress-fill-mini" style="width: ${progress}%"></div>
                    </div>
                    <small>${progress}%</small>
                </td>
                <td>$${order.totalPrice}</td>
                <td>${new Date(order.createdAt || order.timestamp).toLocaleDateString('tr-TR')}</td>
                <td>
                    <button class="btn-icon" onclick="viewDashboardOrderDetails('${order.id}')"><i class="fas fa-eye"></i></button>
                    <button class="btn-icon" onclick="updateOrderProgress('${order.id}')"><i class="fas fa-edit"></i></button>
                </td>
            </tr>
        `;
    });
    
    ordersTableBody.innerHTML = adminOrdersHTML;
}

function getOrderStatusClass(status) {
    const statusMap = {
        'pending': 'pending',
        'processing': 'processing',
        'completed': 'completed',
        'cancelled': 'cancelled'
    };
    return statusMap[status] || 'pending';
}

function getOrderStatusText(status) {
    const statusMap = {
        'pending': 'Beklemede',
        'processing': 'İşlemde', 
        'completed': 'Tamamlandı',
        'cancelled': 'İptal Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function viewDashboardOrderDetails(orderId) {
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const order = userOrders.find(o => o.id === orderId);
    
    if (!order) {
        showAlert('Sipariş bulunamadı!', 'error');
        return;
    }
    
    // Dashboard sipariş detaylarını göster
    viewOrderDetails(orderId);
}

function updateOrderProgress(orderId) {
    const newProgress = prompt('Yeni ilerleme yüzdesi girin (0-100):');
    
    if (newProgress === null) return;
    
    const progress = parseInt(newProgress);
    if (isNaN(progress) || progress < 0 || progress > 100) {
        alert('Geçerli bir yüzde değeri girin (0-100)');
        return;
    }
    
    // Dashboard siparişini güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const orderIndex = userOrders.findIndex(o => o.id === orderId);
    
    if (orderIndex !== -1) {
        userOrders[orderIndex].progress = progress;
        
        // Durumu da güncelle
        if (progress === 100) {
            userOrders[orderIndex].status = 'completed';
        } else if (progress > 0) {
            userOrders[orderIndex].status = 'processing';
        }
        
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        showAlert(`Sipariş ${orderId} ilerleme durumu ${progress}% olarak güncellendi!`, 'success');
        
        // Tabloyu yenile
        loadUserOrdersToAdmin();
    }
}

function updateDashboardStats(orders, users) {
    // İstatistikleri hesapla
    const totalUsers = users.length;
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + (parseFloat(order.totalPrice) || 0), 0);
    const totalComments = orders.reduce((sum, order) => sum + (parseInt(order.commentCount) || 0), 0);
    
    // Admin panel istatistiklerini güncelle
    const totalUsersElement = document.getElementById('total-users');
    const totalOrdersElement = document.getElementById('total-orders');
    const totalRevenueElement = document.getElementById('total-revenue');
    const activeCommentsElement = document.getElementById('active-comments');
    
    if (totalUsersElement) totalUsersElement.value = totalUsers.toString();
    if (totalOrdersElement) totalOrdersElement.value = totalOrders.toString();
    if (totalRevenueElement) totalRevenueElement.value = Math.round(totalRevenue).toString();
    if (activeCommentsElement) activeCommentsElement.value = totalComments.toString();
}

// Dashboard ile admin panel arasında real-time bağlantı
function establishDashboardConnection() {
    console.log('🔗 Dashboard bağlantısı kuruluyor...');
    
    // Dashboard'tan veri değişikliklerini dinle
    window.addEventListener('storage', function(e) {
        if (e.key === 'userOrders' || e.key === 'trustreviewz-users') {
            console.log('📊 Dashboard veri değişikliği tespit edildi, senkronize ediliyor...');
            syncDashboardData();
            loadUserOrdersToAdmin();
        }
    });
    
    // Admin panelden dashboard'a veri gönder
    const adminData = localStorage.getItem('reviewboost-admin-data');
    if (adminData) {
        localStorage.setItem('admin-dashboard-sync', JSON.stringify({
            timestamp: new Date().toISOString(),
            data: JSON.parse(adminData)
        }));
    }
}

// Admin panel başlatıldığında dashboard bağlantısını kur
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        establishDashboardConnection();
        syncDashboardData();
    }, 2000);
});



    if (!pageTitle) {
        showAlert('Sayfa başlığı boş olamaz!', 'error');
        return;
    }

    if (!pageContent) {
        showAlert('Sayfa içeriği boş olamaz!', 'error');
        return;
    }

    // Check if URL already exists (for new pages)
    if (!currentEditingPage && pagesData[pageUrl]) {
        showAlert('Bu URL zaten kullanılıyor!', 'error');
        return;
    }

    // Save page data
    const pageData = {
        name: pageName,
        title: pageTitle,
        metaDescription: pageMetaDescription,
        content: pageContent,
        customCSS: pageCustomCSS,
        customJS: pageCustomJS,
        status: pageStatus,
        showInMenu: pageShowInMenu,
        lastUpdated: new Date().toLocaleDateString('tr-TR')
    };

    // If editing and URL changed, remove old entry
    if (currentEditingPage && currentEditingPage !== pageUrl) {
        delete pagesData[currentEditingPage];
    }

    pagesData[pageUrl] = pageData;
    savePagesData();

    // Generate actual HTML file
    generateHtmlFile(pageUrl, pageData);

    updatePagesTable();
    hidePageEditor();

    showAlert(`"${pageName}" sayfası başarıyla kaydedildi!`, 'success');
}

function generateHtmlFile(url, pageData) {
    const htmlContent = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageData.title}</title>
    <meta name="description" content="${pageData.metaDescription}">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    ${pageData.customCSS ? `<style>\n${pageData.customCSS}\n</style>` : ''}
</head>
<body>
    ${pageData.content}

    <script src="script.js"></script>
    ${pageData.customJS ? `<script>\n${pageData.customJS}\n</script>` : ''}
</body>
</html>`;

    // Save to localStorage for demo (in real app, would save to server)
    localStorage.setItem(`trustreviewz-page-${url}`, htmlContent);
    console.log(`📄 ${url} dosyası oluşturuldu`);
}

function previewPage(url) {
    const page = pagesData[url];
    if (!page) return;

    const preview = document.getElementById('page-preview');
    const frame = document.getElementById('page-preview-frame');

    if (!preview || !frame) return;

    // Generate preview HTML
    const previewHtml = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${page.title}</title>
    <meta name="description" content="${page.metaDescription}">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    ${page.customCSS ? `<style>\n${page.customCSS}\n</style>` : ''}
</head>
<body>
    ${page.content}

    <script src="script.js"></script>
    ${page.customJS ? `<script>\n${page.customJS}\n</script>` : ''}
</body>
</html>`;

    // Create blob URL for iframe
    const blob = new Blob([previewHtml], { type: 'text/html' });
    const blobUrl = URL.createObjectURL(blob);

    frame.src = blobUrl;
    preview.style.display = 'block';
    preview.scrollIntoView({ behavior: 'smooth' });
}

function hidePagePreview() {
    const preview = document.getElementById('page-preview');
    if (preview) {
        preview.style.display = 'none';
    }
}

function downloadPage(url) {
    const savedHtml = localStorage.getItem(`trustreviewz-page-${url}`);
    if (!savedHtml) {
        showAlert('Sayfa dosyası bulunamadı!', 'error');
        return;
    }

    const blob = new Blob([savedHtml], { type: 'text/html' });
    const downloadUrl = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = url;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(downloadUrl);

    showAlert(`${url} dosyası indirildi!`, 'success');
}

function deletePage(url) {
    if (url === 'index.html' || url === 'dashboard.html') {
        showAlert('Sistem sayfaları silinemez!', 'error');
        return;
    }

    const page = pagesData[url];
    if (!page) return;

    if (confirm(`"${page.name}" sayfasını silmek istediğinizden emin misiniz?\n\nBu işlem geri alınamaz!`)) {
        delete pagesData[url];
        localStorage.removeItem(`trustreviewz-page-${url}`);
        savePagesData();
        updatePagesTable();
        showAlert(`"${page.name}" sayfası silindi!`, 'success');
    }
}

function editPage(url) {
    showPageEditor(url);
}

function generateUrlFromName(name) {
    if (!name) return '';

    return name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
        + '.html';
}

function getStatusText(status) {
    switch (status) {
        case 'active': return 'Aktif';
        case 'draft': return 'Taslak';
        case 'inactive': return 'Pasif';
        default: return 'Bilinmiyor';
    }
}

function getDefaultPageContent(type) {
    switch (type) {
        case 'new':
            return `<div class="container">
    <header class="header">
        <h1>Yeni Sayfa</h1>
        <p>Bu yeni oluşturulan sayfanız. İçeriği dilediğiniz gibi düzenleyebilirsiniz.</p>
    </header>

    <main class="main-content">
        <section class="content-section">
            <h2>İçerik Başlığı</h2>
            <p>Buraya istediğiniz içeriği ekleyebilirsiniz. HTML, CSS ve JavaScript kullanabilirsiniz.</p>

            <div class="feature-grid">
                <div class="feature-item">
                    <i class="fas fa-star"></i>
                    <h3>Özellik 1</h3>
                    <p>Özellik açıklaması</p>
                </div>
                <div class="feature-item">
                    <i class="fas fa-heart"></i>
                    <h3>Özellik 2</h3>
                    <p>Özellik açıklaması</p>
                </div>
            </div>
        </section>
    </main>
</div>`;

        case 'index':
            return `<div class="hero">
    <h1>TrustReviewz</h1>
    <p>E-ticaret başarısı için güvenilir yorum hizmetleri</p>
</div>`;

        case 'dashboard':
            return `<div class="dashboard-container">
    <h1>Kullanıcı Dashboard</h1>
    <p>Hoş geldiniz! Bu dashboard sayfanızdır.</p>
</div>`;

        default:
            return '';
    }
}

function viewOrderPhotos(orderId) {
    try {
        const customerOrders = JSON.parse(localStorage.getItem('trustreviewz-admin-orders') || '[]');
        const order = customerOrders.find(o => o.id === orderId);

        if (!order || !order.photos || order.photos.length === 0) {
            showAlert('Bu siparişte fotoğraf bulunmuyor!', 'error');
            return;
        }

        const photosHTML = order.photos.map(photo => `
            <div class="photo-item" style="margin-bottom: 1rem;">
                <img src="${photo.data}" alt="${photo.name}" style="width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);">
                <p style="text-align: center; color: var(--text-secondary); margin-top: 0.5rem;">${photo.name}</p>
            </div>
        `).join('');

        const modalHTML = `
            <div class="photos-modal-overlay" id="photosModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10001;">
                <div class="photos-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--border-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 800px; max-height: 90vh; overflow: auto;">
                    <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(255, 107, 53, 0.05);">
                        <h3 style="color: var(--text-primary); margin: 0;">Sipariş Fotoğrafları - ${order.id}</h3>
                        <button onclick="closePhotosModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body" style="padding: 2rem; color: var(--text-primary); display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem;">
                        ${photosHTML}
                    </div>
                    <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color); display: flex; gap: 1rem; justify-content: flex-end;">
                        <button class="btn btn-primary" onclick="closePhotosModal()">Kapat</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

    } catch (error) {
        console.error('❌ Fotoğraf görüntüleme hatası:', error);
        showAlert('Fotoğraflar görüntülenirken bir hata oluştu!', 'error');
    }
}

function closePhotosModal() {
    const modal = document.getElementById('photosModal');
    if (modal) {
        modal.remove();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Initialize admin panel
    loadDashboard();

    // Initialize charts
    setTimeout(initializeAdminCharts, 1000);

    // Set up auto-refresh
    setInterval(loadDashboard, 30000);

    // Initialize forms
    initializeForms();
});

function loadSupportTickets() {
    // Kullanıcı dashboard'ından gelen ticket verilerini de dahil et
    const userTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const adminTickets = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');

    // Tüm ticketları birleştir
    const allTickets = [...userTickets];

    // Admin chat verilerini ticket formatına çevir
    adminTickets.forEach(chat => {
        allTickets.push({
            id: chat.id || 'CHAT-' + Date.now(),
            subject: 'Canlı Destek: ' + (chat.subject || 'Genel Sorular'),
            category: 'general',
            priority: 'medium',
            message: chat.lastMessage || 'Müşteri destek talep etti',
            status: chat.status === 'waiting' ? 'open' : 'replied',
            createdAt: chat.startTime || new Date().toISOString(),
            customerName: chat.customerName,
            responses: chat.messages || []
        });
    });

    const ticketsContainer = document.querySelector('.tickets-container');
    const emptyTickets = document.querySelector('.empty-tickets');

    if (allTickets.length === 0) {
        if (emptyTickets) emptyTickets.style.display = 'block';
        if (ticketsContainer) ticketsContainer.innerHTML = '';
        return;
    }

    if (emptyTickets) emptyTickets.style.display = 'none';

    let ticketsHTML = '';
    allTickets.forEach(ticket => {
        const statusClass = getTicketStatusClass(ticket.status);
        const statusText = getTicketStatusText(ticket.status);
        const priorityClass = getPriorityClass(ticket.priority);
        const priorityText = getPriorityText(ticket.priority);
        const categoryText = getCategoryText(ticket.category);
        const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR');
        const createdTime = new Date(ticket.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

        ticketsHTML += `
            <div class="ticket-card">
                <div class="ticket-header">
                    <div class="ticket-info">
                        <h4>Ticket #${ticket.id}</h4>
                        <p class="ticket-subject">${ticket.subject}</p>
                        ${ticket.customerName ? `<p style="color: var(--text-secondary); font-size: 0.875rem;">Müşteri: ${ticket.customerName}</p>` : ''}
                        <div class="ticket-meta">
                            <span class="ticket-category">${categoryText}</span>
                            <span class="ticket-priority ${priorityClass}">${priorityText}</span>
                        </div>
                    </div>
                    <div class="ticket-status">
                        <span class="status ${statusClass}">${statusText}</span>
                    </div>
                </div>

                <div class="ticket-preview">
                    <p>${ticket.message.substring(0, 150)}${ticket.message.length > 150 ? '...' : ''}</p>
                </div>

                <div class="ticket-footer">
                    <div class="ticket-date">
                        <i class="fas fa-clock"></i>
                        <span>${createdDate} ${createdTime}</span>
                    </div>
                    <div class="ticket-actions">
                        <button class="btn btn-outline btn-small" onclick="viewAdminTicketDetails('${ticket.id}')">
                            <i class="fas fa-eye"></i>
                            Görüntüle
                        </button>
                        <button class="btn btn-outline btn-small" onclick="adminReplyToTicket('${ticket.id}')">
                            <i class="fas fa-reply"></i>
                            Yanıtla
                        </button>
                        <button class="btn btn-outline btn-small" onclick="resolveTicket('${ticket.id}')">
                            <i class="fas fa-check"></i>
                            Çöz
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    if (ticketsContainer) {
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

function closePackageModal() {
    const modal = document.getElementById('packageModalOverlay');
    if (modal) {
        modal.remove();
    }
}

// Admin Ticket Management Functions
function viewAdminTicketDetails(ticketId) {
    const userTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const adminTickets = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');

    let ticket = userTickets.find(t => t.id === ticketId);

    if (!ticket) {
        // Chat verilerinden ara
        const chat = adminTickets.find(c => c.id === ticketId || `CHAT-${c.id}` === ticketId);
        if (chat) {
            ticket = {
                id: chat.id || ticketId,
                subject: 'Canlı Destek: ' + (chat.subject || 'Genel Sorular'),
                category: 'general',
                priority: 'medium',
                message: chat.lastMessage || 'Müşteri destek talep etti',
                status: chat.status === 'waiting' ? 'open' : 'replied',
                createdAt: chat.startTime || new Date().toISOString(),
                customerName: chat.customerName,
                responses: chat.messages || []
            };
        }
    }

    if (!ticket) {
        showAlert('Ticket bulunamadı!', 'error');
        return;
    }

    const modalHTML = `
        <div class="admin-ticket-modal-overlay" id="adminTicketModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="admin-ticket-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 700px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(255, 107, 53, 0.05);">
                    <h3 style="color: var(--text-primary); margin: 0;">🎫 Admin Ticket #${ticket.id}</h3>
                    <button onclick="closeAdminTicketModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="ticket-details-content">
                        <div class="ticket-detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem;">📋 Ticket Bilgileri</h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
                                <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem;">
                                    <strong>Konu:</strong> <span>${ticket.subject}</span>
                                    ${ticket.customerName ? `<strong>Müşteri:</strong> <span>${ticket.customerName}</span>` : ''}
                                    <strong>Kategori:</strong> <span>${getCategoryText(ticket.category)}</span>
                                    <strong>Öncelik:</strong> <span class="ticket-priority ${getPriorityClass(ticket.priority)}">${getPriorityText(ticket.priority)}</span>
                                    <strong>Durum:</strong> <span class="status ${getTicketStatusClass(ticket.status)}">${getTicketStatusText(ticket.status)}</span>
                                    <strong>Oluşturma:</strong> <span>${new Date(ticket.createdAt).toLocaleString('tr-TR')}</span>
                                </div>
                            </div>
                        </div>

                        <div class="ticket-detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem;">💬 Orijinal Mesaj</h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem; border-left: 4px solid var(--primary-color);">
                                <p style="color: var(--text-primary); line-height: 1.6; margin: 0;">${ticket.message}</p>
                            </div>
                        </div>

                        ${ticket.responses && ticket.responses.length > 0 ? `
                        <div class="ticket-detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem;">📝 Tüm Yanıtlar (${ticket.responses.length})</h4>
                            <div style="max-height: 300px; overflow-y: auto;">
                                ${ticket.responses.map(response => `
                                    <div style="background: ${response.type === 'support' ? 'rgba(255, 107, 53, 0.05)' : 'rgba(51, 51, 68, 0.3)'}; border: 1px solid ${response.type === 'support' ? 'rgba(255, 107, 53, 0.2)' : 'var(--border-color)'}; border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                            <strong style="color: var(--text-primary);">${response.author || 'Bilinmiyor'} ${response.type === 'support' ? '(Destek)' : '(Müşteri)'}</strong>
                                            <span style="color: var(--text-secondary); font-size: 0.875rem;">${new Date(response.timestamp || response.createdAt).toLocaleString('tr-TR')}</span>
                                        </div>
                                        <p style="color: var(--text-primary); margin: 0; line-height: 1.4;">${response.content || response.message}</p>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        <div class="ticket-detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem;">💬 Hızlı Yanıt Gönder</h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <textarea id="adminQuickReply" class="form-control" rows="3" placeholder="Müşteriye yanıtınızı yazın..." style="width: 100%; margin-bottom: 1rem;"></textarea>
                                <div style="display: flex; gap: 1rem;">
                                    <button onclick="sendAdminQuickReply('${ticket.id}')" class="btn btn-primary">
                                        <i class="fas fa-paper-plane"></i> Yanıtla
                                    </button>
                                    <button onclick="resolveTicket('${ticket.id}')" class="btn btn-outline">
                                        <i class="fas fa-check"></i> Ticket'ı Çöz
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeAdminTicketModal() {
    const modal = document.getElementById('adminTicketModal');
    if (modal) {
        modal.remove();
    }
}

function adminReplyToTicket(ticketId) {
    const response = prompt('Müşteriye yanıtınızı yazın:');
    if (response && response.trim()) {
        sendAdminTicketReply(ticketId, response.trim());
    }
}

function sendAdminQuickReply(ticketId) {
    const replyText = document.getElementById('adminQuickReply').value.trim();
    if (!replyText) {
        showAlert('Lütfen bir yanıt yazın!', 'error');
        return;
    }

    sendAdminTicketReply(ticketId, replyText);
    document.getElementById('adminQuickReply').value = '';
}

function sendAdminTicketReply(ticketId, replyText) {
    try {
        // Kullanıcı ticketlarını güncelle
        let userTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        const ticketIndex = userTickets.findIndex(t => t.id === ticketId);

        if (ticketIndex !== -1) {
            if (!userTickets[ticketIndex].responses) userTickets[ticketIndex].responses = [];

            userTickets[ticketIndex].responses.push({
                id: userTickets[ticketIndex].responses.length + 1,
                author: 'Destek Ekibi',
                type: 'support',
                content: replyText,
                timestamp: new Date().toISOString()
            });

            userTickets[ticketIndex].status = 'replied';
            userTickets[ticketIndex].updatedAt = new Date().toISOString();

            localStorage.setItem('supportTickets', JSON.stringify(userTickets));
        }

        // Admin chat verilerini de güncelle
        let adminChats = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');
        const chatIndex = adminChats.findIndex(c => c.id === ticketId || `CHAT-${c.id}` === ticketId);

        if (chatIndex !== -1) {
            if (!adminChats[chatIndex].messages) adminChats[chatIndex].messages = [];

            adminChats[chatIndex].messages.push({
                id: adminChats[chatIndex].messages.length + 1,
                author: 'Destek Ekibi',
                type: 'support',
                content: replyText,
                timestamp: new Date().toLocaleString('tr-TR')
            });

            adminChats[chatIndex].lastMessage = replyText;
            adminChats[chatIndex].status = 'active';

            localStorage.setItem('adminLiveChats', JSON.stringify(adminChats));
        }

        loadSupportTickets();
        showAlert('Yanıtınız başarıyla gönderildi!', 'success');

        // Modal'ı kapat ve yeniden aç (güncel verilerle)
        closeAdminTicketModal();
        setTimeout(() => viewAdminTicketDetails(ticketId), 500);

    } catch (error) {
        console.error('Yanıt gönderilirken hata:', error);
        showAlert('Yanıt gönderilirken bir hata oluştu!', 'error');
    }
}

function resolveTicket(ticketId) {
    if (confirm('Bu ticket\'ı çözüldü olarak işaretlemek istediğinizden emin misiniz?')) {
        try {
            // Kullanıcı ticketlarını güncelle
            let userTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
            const ticketIndex = userTickets.findIndex(t => t.id === ticketId);

            if (ticketIndex !== -1) {
                userTickets[ticketIndex].status = 'resolved';
                userTickets[ticketIndex].updatedAt = new Date().toISOString();
                localStorage.setItem('supportTickets', JSON.stringify(userTickets));
            }

            // Admin chat verilerini güncelle
            let adminChats = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');
            const chatIndex = adminChats.findIndex(c => c.id === ticketId || `CHAT-${c.id}` === ticketId);

            if (chatIndex !== -1) {
                adminChats[chatIndex].status = 'resolved';
                localStorage.setItem('adminLiveChats', JSON.stringify(adminChats));
            }

            loadSupportTickets();
            closeAdminTicketModal();
            showAlert('Ticket başarıyla çözüldü olarak işaretlendi!', 'success');

        } catch (error) {
            console.error('Ticket çözüm hatası:', error);
            showAlert('Ticket çözülürken bir hata oluştu!', 'error');
        }
    }
}

// Ticket Status Functions
function getTicketStatusClass(status) {
    switch (status) {
        case 'open': return 'pending';
        case 'replied': return 'processing';
        case 'resolved': return 'completed';
        case 'closed': return 'inactive';
        default: return 'inactive';
    }
}

function getTicketStatusText(status) {
    switch (status) {
        case 'open': return 'Açık';
        case 'replied': return 'Yanıtlandı';
        case 'resolved': return 'Çözüldü';
        case 'closed': return 'Kapalı';
        default: return 'Bilinmiyor';
    }
}

// Ticket Priority Functions
function getPriorityClass(priority) {
    switch (priority) {
        case 'high': return 'high';
        case 'medium': return 'medium';
        case 'low': return 'low';
        default: return 'medium';
    }
}

function getPriorityText(priority) {
    switch (priority) {
        case 'high': return 'Yüksek';
        case 'medium': return 'Orta';
        case 'low': return 'Düşük';
        default: return 'Orta';
    }
}

// Ticket Category Functions
function getCategoryText(category) {
    switch (category) {
        case 'technical': return 'Teknik Destek';
        case 'billing': return 'Fatura';
        case 'sales': return 'Satış';
        case 'general': return 'Genel';
        default: return 'Genel';
    }
}

// Ticket Section Functions
function initializeTicketsSection() {
    console.log('🎫 Ticket bölümü başlatılıyor...');

    // Load tickets
    loadSupportTickets();

    // Set up event listeners
    setupTicketsEvents();
}

function setupTicketsEvents() {
    // Refresh tickets
    const refreshBtn = document.querySelector('.tickets-header .btn-refresh');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            loadSupportTickets();
            showAlert('Ticketlar yenilendi!', 'success');
        });
    }
}

// Initialize Live Chat Section
function initializeLiveChatSection() {
    console.log('💬 Canlı Destek bölümü başlatılıyor...');
    loadLiveChatData();
    loadSupportTickets();
    
    // Auto-refresh every 10 seconds
    setInterval(() => {
        loadLiveChatData();
        loadSupportTickets();
    }, 10000);
}

// Initialize Settings Section
function initializeSettingsSection() {
    console.log('⚙️ Ayarlar bölümü başlatılıyor...');
    // Settings specific initialization
}

// Tickets section navigation event listener
document.addEventListener('DOMContentLoaded', function() {
    const ticketsNav = document.querySelector('[data-section="tickets"]');
    if (ticketsNav) {
        ticketsNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeTicketsSection();
            }, 100);
        });
    }

    // Initialize tickets section immediately if it's active
    if (document.getElementById('tickets')) {
        initializeTicketsSection();
    }
});

function initializeForms() {
    // Tüm formları al
    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
        // Form gönderme olayını dinle
        form.addEventListener('submit', function(event) {
            // Gönderme işlemini engelle
            event.preventDefault();

            // Form verilerini al
            const formData = new FormData(this);

            // Form verilerini bir nesneye dönüştür
            const data = {};
            formData.forEach((value, key) => {
                data[key] = value;
            });

            // Verileri konsola yazdır
            console.log('Form Verileri:', data);

            // Burada verileri gönderme işlemini gerçekleştirebilirsiniz
            // Örneğin: fetch API kullanarak sunucuya gönderme
            // fetch('/api/gonder', { method: 'POST', body: JSON.stringify(data) })
            //     .then(response => response.json())
            //     .then(data => console.log('Sunucu Yanıtı:', data));

            // İsteğe bağlı: Formu sıfırla
            // this.reset();
        });
    });
}
// Ticket Management Functions
function initializeTicketManagement() {
    console.log('🎫 Ticket yönetimi başlatılıyor...');
    loadAllTickets();

    // Auto-refresh every 30 seconds
    setInterval(loadAllTickets, 30000);
}

function loadAllTickets() {
    try {
        const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        displayTicketsInAdmin(tickets);
        updateTicketStats(tickets);
        console.log('📋 Ticketlar yüklendi:', tickets.length, 'adet');
    } catch (error) {
        console.error('❌ Ticket yükleme hatası:', error);
        showAlert('Ticketlar yüklenirken bir hata oluştu!', 'error');
    }
}

function displayTicketsInAdmin(tickets) {
    const container = document.getElementById('admin-tickets-container');
    const emptyState = document.getElementById('empty-tickets-admin');

    if (!container) return;

    if (tickets.length === 0) {
        if (emptyState) emptyState.style.display = 'block';
        container.innerHTML = '<div class="empty-state"><i class="fas fa-ticket-alt"></i><p>Henüz destek talebi bulunmuyor</p></div>';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    const ticketsHTML = tickets.map(ticket => {
        const statusClass = getTicketStatusClass(ticket.status);
        const statusText = getTicketStatusText(ticket.status);
        const priorityClass = getTicketPriorityClass(ticket.priority);
        const priorityText = getTicketPriorityText(ticket.priority);
        const categoryText = getTicketCategoryText(ticket.category);
        const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR');
        const createdTime = new Date(ticket.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
        const responseCount = ticket.responses ? ticket.responses.length : 0;

        return `
            <div class="ticket-admin-card" data-ticket-id="${ticket.id}" data-status="${ticket.status}" data-category="${ticket.category}" data-priority="${ticket.priority}">
                <div class="ticket-admin-header">
                    <div class="ticket-admin-info">
                        <h4>Ticket #${ticket.id}</h4>
                        <p class="ticket-admin-subject">${ticket.subject}</p>
                        <div class="ticket-admin-meta">
                            <span class="ticket-admin-category">${categoryText}</span>
                            <span class="ticket-admin-priority ${priorityClass}">${priorityText}</span>
                            <span class="ticket-admin-responses">${responseCount} yanıt</span>
                        </div>
                    </div>
                    <div class="ticket-admin-status">
                        <span class="status ${statusClass}">${statusText}</span>
                    </div>
                </div>

                <div class="ticket-admin-preview">
                    <p>${ticket.message.substring(0, 150)}${ticket.message.length > 150 ? '...' : ''}</p>
                </div>

                <div class="ticket-admin-footer">
                    <div class="ticket-admin-date">
                        <i class="fas fa-clock"></i>
                        <span>${createdDate} ${createdTime}</span>
                    </div>
                    <div class="ticket-admin-actions">
                        <button class="btn btn-outline btn-small" onclick="viewTicketDetailsAdmin('${ticket.id}')">
                            <i class="fas fa-eye"></i>
                            Görüntüle
                        </button>
                        <button class="btn btn-primary btn-small" onclick="replyToTicketAdmin('${ticket.id}')">
                            <i class="fas fa-reply"></i>
                            Yanıtla
                        </button>
                        <button class="btn btn-outline btn-small" onclick="changeTicketStatus('${ticket.id}')">
                            <i class="fas fa-edit"></i>
                            Durum
                        </button>
                        <button class="btn btn-icon" onclick="deleteTicketAdmin('${ticket.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = ticketsHTML;
}

function updateTicketStats(tickets) {
    const totalTickets = tickets.length;
    const openTickets = tickets.filter(t => t.status === 'open').length;
    const pendingTickets = tickets.filter(t => t.status === 'replied').length;
    const resolvedTickets = tickets.filter(t => t.status === 'resolved').length;

    // Today's tickets
    const today = new Date().toDateString();
    const todayTickets = tickets.filter(t => new Date(t.createdAt).toDateString() === today).length;

    // Urgent tickets
    const urgentTickets = tickets.filter(t => t.priority === 'urgent').length;

    // Update stat elements
    const elements = {
        'total-tickets': totalTickets,
        'open-tickets': openTickets,
        'pending-tickets': pendingTickets,
        'resolved-tickets': resolvedTickets,
        'today-tickets': todayTickets,
        'urgent-tickets': urgentTickets
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    });
}

function getTicketStatusClass(status) {
    const statusMap = {
        'open': 'processing',
        'replied': 'pending',
        'resolved': 'completed',
        'closed': 'cancelled'
    };
    return statusMap[status] || 'pending';
}

function getTicketStatusText(status) {
    const statusMap = {
        'open': 'Açık',
        'replied': 'Yanıtlandı',
        'resolved': 'Çözüldü',
        'closed': 'Kapatıldı'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getTicketPriorityClass(priority) {
    const classMap = {
        'low': 'priority-low',
        'medium': 'priority-medium',
        'high': 'priority-high',
        'urgent': 'priority-urgent'
    };
    return classMap[priority] || 'priority-medium';
}

function getTicketPriorityText(priority) {
    const textMap = {
        'low': 'Düşük',
        'medium': 'Orta',
        'high': 'Yüksek',
        'urgent': 'Acil'
    };
    return textMap[priority] || 'Orta';
}

function getTicketCategoryText(category) {
    const categoryMap = {
        'technical': 'Teknik Sorun',
        'billing': 'Fatura/Ödeme',
        'order': 'Sipariş Sorunu',
        'account': 'Hesap Ayarları',
        'general': 'Genel Sorular'
    };
    return categoryMap[category] || 'Genel';
}

function viewTicketDetailsAdmin(ticketId) {
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticket = tickets.find(t => t.id === ticketId);

    if (!ticket) {
        showAlert('Ticket bulunamadı!', 'error');
        return;
    }

    const modalHTML = `
        <div class="admin-ticket-modal-overlay" id="adminTicketModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="admin-ticket-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 800px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(255, 107, 53, 0.05);">
                    <h3 style="color: var(--text-primary); margin: 0;">🎫 Admin - Ticket #${ticket.id}</h3>
                    <button onclick="closeAdminTicketModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="admin-ticket-details">
                        <div class="admin-ticket-section" style="margin-bottom: 2rem;">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem;">📋 Ticket Bilgileri</h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1.5rem;">
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                                    <div><strong>Konu:</strong> ${ticket.subject}</div>
                                    <div><strong>Kategori:</strong> ${getTicketCategoryText(ticket.category)}</div>
                                    <div><strong>Öncelik:</strong> <span class="ticket-priority ${getTicketPriorityClass(ticket.priority)}">${getTicketPriorityText(ticket.priority)}</span></div>
                                    <div><strong>Durum:</strong> <span class="status ${getTicketStatusClass(ticket.status)}">${getTicketStatusText(ticket.status)}</span></div>
                                    <div><strong>Oluşturma:</strong> ${new Date(ticket.createdAt).toLocaleString('tr-TR')}</div>
                                    <div><strong>Son Güncelleme:</strong> ${new Date(ticket.updatedAt || ticket.createdAt).toLocaleString('tr-TR')}</div>
                                </div>
                            </div>
                        </div>

                        <div class="admin-ticket-section" style="margin-bottom: 2rem;">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem;">💬 Orijinal Mesaj</h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1.5rem; border-left: 4px solid var(--primary-color);">
                                <p style="color: var(--text-primary); line-height: 1.6; margin: 0;">${ticket.message}</p>
                            </div>
                        </div>

                        ${ticket.responses && ticket.responses.length > 0 ? `
                        <div class="admin-ticket-section" style="margin-bottom: 2rem;">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem;">📝 Yanıtlar (${ticket.responses.length})</h4>
                            ${ticket.responses.map(response => `
                                <div style="background: ${response.type === 'support' ? 'rgba(40, 167, 69, 0.05)' : 'rgba(255, 107, 53, 0.05)'}; border: 1px solid ${response.type === 'support' ? 'rgba(40, 167, 69, 0.2)' : 'rgba(255, 107, 53, 0.2)'}; border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                        <strong style="color: var(--text-primary);">${response.author} ${response.type === 'support' ? '(Destek Ekibi)' : '(Müşteri)'}</strong>
                                        <span style="color: var(--text-secondary); font-size: 0.875rem;">${new Date(response.timestamp || response.createdAt).toLocaleString('tr-TR')}</span>
                                    </div>
                                    <p style="color: var(--text-primary); margin: 0; line-height: 1.5;">${response.content || response.message}</p>
                                </div>
                            `).join('')}
                        </div>
                        ` : ''}

                        <div class="admin-ticket-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem;">✉️ Yanıt Gönder</h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1.5rem;">
                                <textarea id="adminReplyMessage" style="width: 100%; min-height: 120px; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; color: var(--text-primary); resize: vertical;" placeholder="Müşteriye yanıtınızı yazın..."></textarea>
                                <div style="margin-top: 1rem; display: flex; gap: 1rem;">
                                    <select id="adminReplyStatus" style="width: auto; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; padding: 0.5rem; color: var(--text-primary);">
                                        <option value="replied">Yanıtlandı</option>
                                        <option value="resolved">Çözüldü</option>
                                        <option value="closed">Kapatıldı</option>
                                    </select>
                                    <button onclick="sendAdminReply('${ticket.id}')" class="btn btn-primary">
                                        <i class="fas fa-paper-plane"></i> Yanıt Gönder
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function sendAdminReply(ticketId) {
    const message = document.getElementById('adminReplyMessage').value.trim();
    const newStatus = document.getElementById('adminReplyStatus').value;

    if (!message) {
        showAlert('Lütfen bir yanıt yazın!', 'error');
        return;
    }

    try {
        let tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        const ticketIndex = tickets.findIndex(t => t.id === ticketId);

        if (ticketIndex === -1) {
            showAlert('Ticket bulunamadı!', 'error');
            return;
        }

        // Add response
        if (!tickets[ticketIndex].responses) tickets[ticketIndex].responses = [];

        tickets[ticketIndex].responses.push({
            id: tickets[ticketIndex].responses.length + 1,
            author: 'Destek Ekibi',
            type: 'support',
            content: message,
            timestamp: new Date().toISOString()
        });

        // Update ticket status and timestamp
        tickets[ticketIndex].status = newStatus;
        tickets[ticketIndex].updatedAt = new Date().toISOString();

        localStorage.setItem('supportTickets', JSON.stringify(tickets));

        showAlert('Yanıt başarıyla gönderildi!', 'success');
        closeAdminTicketModal();
        loadAllTickets(); // Refresh tickets list

    } catch (error) {
        console.error('❌ Yanıt gönderme hatası:', error);
        showAlert('Yanıt gönderilirken bir hata oluştu!', 'error');
    }
}

function closeAdminTicketModal() {
    const modal = document.getElementById('adminTicketModal');
    if (modal) {
        modal.remove();
    }
}

function replyToTicketAdmin(ticketId) {
    viewTicketDetailsAdmin(ticketId);
}

function changeTicketStatus(ticketId) {
    const newStatus = prompt('Yeni durum seçin:\n\nopen - Açık\nreplied - Yanıtlandı\nresolved - Çözüldü\nclosed - Kapatıldı');

    if (!newStatus || !['open', 'replied', 'resolved', 'closed'].includes(newStatus)) {
        showAlert('Geçersiz durum!', 'error');
        return;
    }

    try {
        let tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        const ticketIndex = tickets.findIndex(t => t.id === ticketId);

        if (ticketIndex === -1) {
            showAlert('Ticket bulunamadı!', 'error');
            return;
        }

        tickets[ticketIndex].status = newStatus;
        tickets[ticketIndex].updatedAt = new Date().toISOString();

        localStorage.setItem('supportTickets', JSON.stringify(tickets));
        loadAllTickets();
        showAlert('Ticket durumu güncellendi!', 'success');

    } catch (error) {
        console.error('❌ Durum güncelleme hatası:', error);
        showAlert('Durum güncellenirken bir hata oluştu!', 'error');
    }
}

function deleteTicketAdmin(ticketId) {
    if (confirm('Bu ticket\'ı silmek istediğinizden emin misiniz?\n\nBu işlem geri alınamaz!')) {
        try {
            let tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
            tickets = tickets.filter(t => t.id !== ticketId);

            localStorage.setItem('supportTickets', JSON.stringify(tickets));
            loadAllTickets();
            showAlert('Ticket başarıyla silindi!', 'success');

        } catch (error) {
            console.error('❌ Ticket silme hatası:', error);
            showAlert('Ticket silinirken bir hata oluştu!', 'error');
        }
    }
}

function refreshTickets() {
    loadAllTickets();
    showAlert('Ticketlar yenilendi!', 'success');
}

function filterTickets() {
    const statusFilter = document.getElementById('ticket-status-filter').value;
    const categoryFilter = document.getElementById('ticket-category-filter').value;
    const priorityFilter = document.getElementById('ticket-priority-filter').value;

    const ticketCards = document.querySelectorAll('.ticket-admin-card');

    ticketCards.forEach(card => {
        const status = card.getAttribute('data-status');
        const category = card.getAttribute('data-category');
        const priority = card.getAttribute('data-priority');

        let show = true;

        if (statusFilter !== 'all' && status !== statusFilter) show = false;
        if (categoryFilter !== 'all' && category !== categoryFilter) show = false;
        if (priorityFilter !== 'all' && priority !== priorityFilter) show = false;

        card.style.display = show ? 'block' : 'none';
    });
}

function searchTickets() {
    const searchTerm = document.getElementById('ticket-search').value.toLowerCase();
    const ticketCards = document.querySelectorAll('.ticket-admin-card');

    ticketCards.forEach(card => {
        const ticketContent = card.textContent.toLowerCase();
        card.style.display = ticketContent.includes(searchTerm) ? 'block' : 'none';
    });
}

function loadDashboard() {
    // Support tickets stats
    const allTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    updateTicketStats(allTickets);

    // Load users - Stat card'lardaki değerleri güncelle
    const totalUsers = getValue('total-users') || '1247';
    const totalOrders = getValue('total-orders') || '856';
    const totalRevenue = getValue('total-revenue') || '45230';
    const activeComments = getValue('active-comments') || '3421';

    // Dashboard stat cards'ları güncelle
    const statCards = document.querySelectorAll('.stat-card .stat-number');
    if (statCards.length >= 4) {
        statCards[0].textContent = totalUsers;
        statCards[1].textContent = totalOrders;
        statCards[2].textContent = `₺${totalRevenue}`;
        statCards[3].textContent = activeComments;
    }

    // Input elementlerini de güncelle (varsa)
    const totalUsersInput = document.getElementById('total-users');
    const totalOrdersInput = document.getElementById('total-orders');
    const totalRevenueInput = document.getElementById('total-revenue');
    const activeCommentsInput = document.getElementById('active-comments');

    if (totalUsersInput) totalUsersInput.value = totalUsers;
    if (totalOrdersInput) totalOrdersInput.value = totalOrders;
    if (totalRevenueInput) totalRevenueInput.value = totalRevenue;
    if (activeCommentsInput) activeCommentsInput.value = activeComments;

    console.log('📊 Dashboard güncellendi');
}