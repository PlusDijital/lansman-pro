
// Admin Panel JavaScript - Tamamen yeniden yazılmış
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Admin panel başlatılıyor...');
    initializeAdmin();
});

let currentSection = 'dashboard';

function initializeAdmin() {
    try {
        // Navigation sistemi
        setupNavigation();
        
        // Mobile menu
        setupMobileMenu();
        
        // Save işlevselliği
        setupSaveFunction();
        
        // Admin verilerini yükle
        loadAdminData();
        
        // Auto-save özelliği
        setupAutoSave();
        
        console.log('✅ Admin panel başarıyla yüklendi!');
        
        // İlk bölümü göster
        showSection('dashboard');
        
    } catch (error) {
        console.error('❌ Admin panel başlatma hatası:', error);
        showAlert('Admin panel başlatılırken bir hata oluştu!', 'error');
    }
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('page-title');

    console.log('📋 Navigation kuruluyor...', {
        navLinks: navLinks.length,
        sections: sections.length
    });

    navLinks.forEach((link, index) => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetSection = this.getAttribute('data-section');
            console.log(`🔄 Bölüm değiştiriliyor: ${currentSection} → ${targetSection}`);
            
            if (!targetSection) {
                console.error('❌ data-section bulunamadı:', this);
                return;
            }

            // Tüm nav linklerinden active sınıfını kaldır
            navLinks.forEach(nav => nav.classList.remove('active'));
            
            // Tüm content section'lardan active sınıfını kaldır
            sections.forEach(section => section.classList.remove('active'));

            // Yeni linki aktif et
            this.classList.add('active');
            
            // Yeni section'ı göster
            const targetElement = document.getElementById(targetSection);
            if (targetElement) {
                targetElement.classList.add('active');
                console.log('✅ Bölüm başarıyla gösterildi:', targetSection);
            } else {
                console.error('❌ Hedef section bulunamadı:', targetSection);
                return;
            }

            // Sayfa başlığını güncelle
            const sectionTitle = this.textContent.trim();
            if (pageTitle) {
                pageTitle.textContent = sectionTitle;
            }

            // Mevcut bölümü güncelle
            currentSection = targetSection;
            
            // Mobile menüyü kapat
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) {
                sidebar.classList.remove('active');
            }
        });
    });

    // İlk yükleme durumunda dashboard'ı aktif et
    const firstLink = document.querySelector('.nav-link[data-section="dashboard"]');
    if (firstLink && !document.querySelector('.nav-link.active')) {
        firstLink.click();
    }
}

function showSection(sectionName) {
    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.nav-link');
    const pageTitle = document.getElementById('page-title');
    
    console.log('📱 Bölüm gösteriliyor:', sectionName);
    
    // Tüm bölümleri gizle
    sections.forEach(section => section.classList.remove('active'));
    
    // Tüm nav linklerini pasif et
    navLinks.forEach(link => link.classList.remove('active'));
    
    // Hedef bölümü göster
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // İlgili nav linki aktif et
    const targetLink = document.querySelector(`[data-section="${sectionName}"]`);
    if (targetLink) {
        targetLink.classList.add('active');
        if (pageTitle) {
            pageTitle.textContent = targetLink.textContent.trim();
        }
    }
    
    currentSection = sectionName;
}

function setupMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');

    if (mobileMenuBtn && sidebar) {
        console.log('📱 Mobile menu kuruluyor...');
        
        mobileMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            sidebar.classList.toggle('active');
            console.log('📱 Mobile menu toggle:', sidebar.classList.contains('active'));
        });

        // Sidebar dışına tıklandığında kapat
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 1024) {
                if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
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
        'hero-description': 'ReviewBoost ile Etsy, eBay ve Fiverr\'da satışlarınızı artırın!',
        'hero-btn1': 'Kayıt Ol',
        'hero-btn2': 'Giriş Yap',
        'features-title': 'Yapay Zeka Destekli Yorum Sistemi',
        'features-description': 'Tüm platformları tek panelde yönet. Yapay zekanın gücüyle satışlarını artır.',
        'site-title': 'ReviewBoost',
        'site-description': 'E-ticaret başarısı için güvenilir yorum hizmetleri',
        'contact-email': 'info@reviewboost.com',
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
        'order-success-message': 'Siparişiniz başarıyla oluşturuldu! En kısa sürede işleme alınacaktır.'
    };

    Object.keys(defaultData).forEach(key => {
        setValue(key, defaultData[key]);
    });

    markAsSaved();
    console.log('✅ Varsayılan veriler yüklendi');
}

// Dashboard Management Functions
function initializeDashboardManagement() {
    // Platform yüzde doğrulama
    const percentageInputs = ['etsy-percentage', 'ebay-percentage', 'fiverr-percentage'];
    percentageInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', validatePercentages);
        }
    });

    // Live chat verilerini yükle
    loadLiveChatData();
    
    // Live chat verilerini her 5 saniyede bir güncelle
    setInterval(loadLiveChatData, 5000);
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
                
                showAlert('Cevabınız başarıyla gönderildi!', 'success');
            }
        } catch (error) {
            console.error('Cevap gönderilirken hata:', error);
            showAlert('Cevap gönderilirken bir hata oluştu!', 'error');
        }
    }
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
