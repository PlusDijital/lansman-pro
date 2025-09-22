// Dashboard.js - Kullanıcı Dashboard Yönetimi

// Configuration
const CONFIG = {
    API_BASE_URL: "/api",
    TOKEN_KEY: "trustreviewz_token",
    USER_KEY: "trustreviewz_user",
};

// Global değişkenler
let currentSection = "rating-maker";
let currentView = "orders";
let selectedPlatform = null;
let selectedRating = 5;
let selectedDelivery = "3days";


// Chart instances
let salesChart = null;
let platformChart = null;
let satisfactionChart = null;

// Global initialization flag
let dashboardInitialized = false;

// Dashboard bildirim sistemi
let dashboardNotifications = JSON.parse(localStorage.getItem('dashboard-notifications') || '[]');

// Real-time data update flags
let dataUpdateInterval = null;

// Font loading helper
function ensureFontsLoaded() {
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready
            .then(() => {
                console.log("✅ Fonts loaded successfully");
            })
            .catch(() => {
                console.log("⚠️ Font loading fallback activated");
                document.body.style.fontFamily = "Arial, Helvetica, sans-serif";
            });
    }
}

// Fix for button event handlers
function setupQuickActionButtons() {
    console.log('🔧 Setting up quick action buttons...');

    // Quick action buttons
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');
    quickActionBtns.forEach(btn => {
        // Remove existing listeners
        btn.removeEventListener('click', handleQuickAction);
        // Add new listener
        btn.addEventListener('click', handleQuickAction);
        console.log('✅ Quick action button listener added:', btn.getAttribute('data-section'));
    });

    // Yeni Sipariş Ver buttons
    const newOrderBtns = document.querySelectorAll('button[data-section="rating-maker"]');
    newOrderBtns.forEach(btn => {
        btn.removeEventListener('click', handleNewOrderClick);
        btn.addEventListener('click', handleNewOrderClick);
        console.log('✅ Yeni Sipariş Ver button listener added');
    });

    // Section buttons
    const sectionBtns = document.querySelectorAll('[data-section]');
    sectionBtns.forEach(btn => {
        if (!btn.classList.contains('quick-action-btn') && btn.tagName === 'BUTTON') {
            btn.removeEventListener('click', handleSectionButton);
            btn.addEventListener('click', handleSectionButton);
            console.log('✅ Section button listener added:', btn.getAttribute('data-section'));
        }
    });
}

function handleQuickAction(e) {
    e.preventDefault();
    const section = this.getAttribute('data-section');
    console.log('🔧 Quick action clicked:', section);
    if (section) {
        showSection(section);
        updateActiveNavItem();
    }
}

function handleNewOrderClick(e) {
    e.preventDefault();
    console.log('🔧 Yeni Sipariş Ver clicked');
    showSection('rating-maker');
    updateActiveNavItem();
}

function handleSectionButton(e) {
    e.preventDefault();
    const section = this.getAttribute('data-section');
    console.log('🔧 Section button clicked:', section);
    if (section) {
        showSection(section);
        updateActiveNavItem();
    }
}

function updateActiveNavItem() {
    const navItems = document.querySelectorAll('.nav-item');
    const currentSectionNav = document.querySelector(`.nav-item[data-section="${currentSection}"]`);

    navItems.forEach(item => item.classList.remove('active'));
    if (currentSectionNav) {
        currentSectionNav.classList.add('active');
    }

    // Update mobile navigation active state
    updateMobileNavActiveState();
}

function setupMobileBottomNavigation() {
    console.log('📱 Setting up mobile bottom navigation...');

    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    console.log('📱 Found mobile nav items:', mobileNavItems.length);

    mobileNavItems.forEach(item => {
        // Remove existing listeners
        item.removeEventListener('click', handleMobileNavClick);

        // Add click event listener
        item.addEventListener('click', handleMobileNavClick);

        // Add touch event for better mobile responsiveness
        item.addEventListener('touchend', function(e) {
            e.preventDefault();
            handleMobileNavClick.call(this, e);
        });

        console.log('📱 Mobile nav item listener added:', item.getAttribute('data-section'));
    });

    console.log('✅ Mobile bottom navigation setup complete');
}

function handleMobileNavClick(e) {
    e.preventDefault();
    const section = this.getAttribute('data-section');
    console.log('📱 Mobile nav clicked:', section);

    if (section) {
        showSection(section);
        updateMobileNavActiveState();

        // Update desktop nav as well
        const desktopNavItem = document.querySelector(`.nav-item[data-section="${section}"]`);
        if (desktopNavItem) {
            const allNavItems = document.querySelectorAll('.nav-item');
            updateActiveNavItem(desktopNavItem, allNavItems);
        }
    }
}

function updateMobileNavActiveState() {
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    const currentSectionMobileNav = document.querySelector(`.mobile-nav-item[data-section="${currentSection}"]`);

    // Remove active from all mobile nav items
    mobileNavItems.forEach(item => item.classList.remove('active'));

    // Add active to current section
    if (currentSectionMobileNav) {
        currentSectionMobileNav.classList.add('active');
        console.log('📱 Mobile nav active state updated:', currentSection);
    }
}

// DOM yüklendiğinde çalış
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Dashboard initializing...');

    // Check authentication
    if (!checkAuthStatus()) {
        console.log('❌ User not authenticated, redirecting...');
        redirectToAuth();
        return;
    }

    // Demo siparişleri yükle (geliştirme amaçlı)
    loadDemoOrders();

    // Initialize dashboard
    initializeDashboard();

    // Load user data
    loadUserData();

    // Setup navigation
    setupNavigation();

    // Setup quick action buttons
    setupQuickActionButtons();

    // Setup mobile bottom navigation
    setupMobileBottomNavigation();

    // Initialize forms
    initializeRatingForm();



    // Load initial data - force reload from backend/localStorage
    loadDashboardData();
    loadOrdersData();

    // Real-time data update her 30 saniyede bir
    if (dataUpdateInterval) {
        clearInterval(dataUpdateInterval);
    }
    dataUpdateInterval = setInterval(() => {
        console.log('🔄 Periyodik veri güncelleme...');
        updateDashboardStats();
    }, 30000); // 30 saniye

    // Setup real-time sync with admin panel
    setupAdminPanelSync();

    // Initialize notification system
    loadDashboardNotifications();
    updateNotificationBadge();

    // İlk yüklemede admin ayarlarını senkronize et
    setTimeout(() => {
        syncAdminPricingSettings();
    }, 500);

    // Force update stats after initialization
    setTimeout(() => {
        console.log('🔄 Force updating dashboard stats...');
        updateDashboardStats();
    }, 1000);

    // Rate limiting için debounce ve throttle mekanizması
    let lastSyncTime = 0;
    let syncTimeout = null;
    const SYNC_COOLDOWN = 10000; // 10 saniye minimum bekleme

    // Admin ayarları kontrol et (rate limiting ile)
    setInterval(() => {
        const now = Date.now();

        // Rate limiting kontrolü
        if (now - lastSyncTime < SYNC_COOLDOWN) {
            return;
        }

        const adminOrderSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');
        if (adminOrderSettings && Object.keys(adminOrderSettings).length > 0) {
            const lastUpdate = adminOrderSettings.lastUpdated;
            const lastStoredSyncTime = localStorage.getItem('dashboard-last-sync-time');

            if (!lastStoredSyncTime || new Date(lastUpdate) > new Date(lastStoredSyncTime)) {
                console.log('🔄 Admin ayarları değişmiş, yeniden senkronize ediliyor...');

                // Debounce mekanizması
                if (syncTimeout) {
                    clearTimeout(syncTimeout);
                }

                syncTimeout = setTimeout(() => {
                    syncAdminPricingSettings();
                    localStorage.setItem('dashboard-last-sync-time', new Date().toISOString());
                    lastSyncTime = Date.now();

                    // Anında bildirim göster
                    showInfoToast('Admin panelden güncelleme alındı! Veriler senkronize ediliyor...', '🔄 Güncelleme');
                }, 1000); // 1 saniye debounce
            }
        }
    }, 30000); // 30 saniyede bir kontrol et (2 saniye yerine)

    console.log('✅ Dashboard initialized successfully');

    // Test bildirim sistemi
    setTimeout(() => {
        console.log('🧪 Testing notification system...');
        showAlert('Dashboard başarıyla yüklendi! Bildirim sistemi çalışıyor.', 'success', '🎉 Hoş Geldiniz');
    }, 2000);
});

function checkAuthStatus() {
    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    const user = localStorage.getItem(CONFIG.USER_KEY);
    return token && user;
}

// Token validation function
async function validateToken() {
    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    if (!token) {
        redirectToAuth();
        return false;
    }

    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/users/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            console.log('🔐 Token invalid, redirecting to auth...');
            localStorage.removeItem(CONFIG.TOKEN_KEY);
            localStorage.removeItem(CONFIG.USER_KEY);
            redirectToAuth();
            return false;
        }

        return response.ok;
    } catch (error) {
        console.log('🔐 Token validation failed:', error);
        return true; // Don't redirect on network errors
    }
}

function redirectToAuth() {
    showAlert('Oturum süresi dolmuş. Lütfen tekrar giriş yapın.', 'warning');
    setTimeout(() => {
        window.location.href = 'auth.html';
    }, 2000);
}

// Demo siparişleri yükle
function loadDemoOrders() {
    const demoOrders = [
        {
            id: 1,
            platform: 'etsy',
            product_url: 'https://www.etsy.com/listing/990762977/personalized-name-necklace-by-caitlyn',
            comment_count: 5,
            rating: 5,
            custom_comment: 'Harika bir ürün! Kalitesi gerçekten çok iyi, herkese tavsiye ederim.',
            keywords: 'kalite, hızlı, güvenilir',
            delivery_option: '3days',
            total_price: '61.25',
            status: 'pending',
            progress: 25,
            created_at: '2025-09-21T23:43:08.575Z',
            updated_at: '2025-09-21T23:43:08.575Z'
        },
        {
            id: 2,
            platform: 'fiverr',
            product_url: 'https://www.fiverr.com/example-gig',
            comment_count: 3,
            rating: 5,
            custom_comment: 'Profesyonel hizmet, çok memnun kaldım.',
            keywords: 'profesyonel, hızlı, kaliteli',
            delivery_option: '1day',
            total_price: '35.00',
            status: 'completed',
            progress: 100,
            created_at: '2025-09-21T23:43:08.575Z',
            updated_at: '2025-09-21T23:43:08.575Z'
        },
        {
            id: 3,
            platform: 'ebay',
            product_url: 'https://www.ebay.com/itm/example-item',
            comment_count: 7,
            rating: 4,
            custom_comment: 'Ürün beklentilerimi karşıladı, teşekkürler.',
            keywords: 'kaliteli, hızlı kargo, memnun',
            delivery_option: '1week',
            total_price: '89.50',
            status: 'processing',
            progress: 60,
            created_at: '2025-09-20T15:30:00.000Z',
            updated_at: '2025-09-22T10:15:00.000Z'
        }
    ];
    
    localStorage.setItem('userOrders', JSON.stringify(demoOrders));
    console.log('📦 Demo siparişleri localStorage\'a yüklendi:', demoOrders.length, 'sipariş');
}

function initializeDashboard() {
    if (dashboardInitialized) return;

    ensureFontsLoaded();
    setupMobileMenu();
    setupSidebar();
    showSection('rating-maker'); // Default section

    dashboardInitialized = true;
}

// Admin panel senkronizasyonu için setup
function setupAdminPanelSync() {
    console.log('🔄 Admin panel senkronizasyonu kuruluyor...');

    // Storage event listener (cross-tab communication)
    window.addEventListener('storage', function(e) {
        console.log('📡 Storage event received:', e.key);

        if (e.key === 'admin-order-update' || e.key === 'admin-progress-update' || e.key === 'admin-comment-details-update') {
            console.log('📊 Admin panelden güncelleme sinyali alındı:', e.key, e.newValue);

            try {
                const updateData = JSON.parse(e.newValue || '{}');
                console.log('📊 Update data parsed:', updateData);

                if (updateData.action === 'progress-update' || updateData.action === 'order-progress') {
                    console.log(`📈 Sipariş ${updateData.orderId} progress güncelleniyor: ${updateData.progress}%`);

                    // Anında dashboard bildirimi göster
                    showAlert(`Sipariş #${updateData.orderId} ilerlemesi güncellendi: %${updateData.progress}`, 'success', '📈 Sipariş Güncellendi');

                    // Hemen siparişleri yenile (bekleme süresini azalt)
                    if (currentSection === 'orders') {
                        setTimeout(() => {
                            loadOrdersData();
                        }, 200); // 500ms'den 200ms'ye düşürüldü
                    }

                    // Dashboard stats'ları anında güncelle
                    updateDashboardStats();

                    // Başarı sesi efekti (opsiyonel)
                    console.log('🔔 Progress güncelleme bildirimi gönderildi!');
                }

                if (updateData.action === 'comment-details-updated') {
                    console.log(`📝 Sipariş ${updateData.orderId} yorum detayları güncellendi`);

                    // Anında dashboard bildirimi göster
                    const filledCount = updateData.filledCount || 0;
                    const totalCount = updateData.totalCount || 0;
                    showAlert(
                        `Sipariş #${updateData.orderId} için ${filledCount}/${totalCount} yorum detayı girildi!`,
                        'success',
                        '📝 Yorum Detayları Güncellendi'
                    );

                    // Ek başarı bildirimi
                    setTimeout(() => {
                        showSuccessToast(`${filledCount} yorum detayı başarıyla kaydedildi! 🎉`, '✅ Kayıt Tamamlandı');
                    }, 1000);

                    // Order details modalı açık mı kontrol et
                    const detailsModal = document.getElementById('orderDetailsModal');
                    if (detailsModal && updateData.orderId) {
                        // Modalı anında yeniden yükle
                        setTimeout(() => {
                            closeOrderDetailsModal();
                            viewOrderDetails(updateData.orderId);
                        }, 800); // 1000ms'den 800ms'ye düşürüldü
                    }

                    // Siparişleri anında yenile
                    if (currentSection === 'orders') {
                        setTimeout(() => {
                            loadOrdersData();
                        }, 200); // 500ms'den 200ms'ye düşürüldü
                    }

                    console.log('🔔 Yorum detayları güncelleme bildirimi gönderildi!');
                }

                if (updateData.action === 'order-started') {
                    console.log(`🚀 Sipariş ${updateData.orderId} başlatıldı`);
                    showAlert(`Sipariş #${updateData.orderId} başarıyla başlatıldı ve işleme alındı!`, 'success', '🚀 Sipariş Başlatıldı');

                    if (currentSection === 'orders') {
                        setTimeout(() => {
                            loadOrdersData();
                        }, 500);
                    }
                    updateDashboardStats();
                }

                if (updateData.action === 'order-completed') {
                    console.log(`✅ Sipariş ${updateData.orderId} tamamlandı`);
                    showAlert(`Sipariş #${updateData.orderId} başarıyla tamamlandı! 🎉`, 'success', '✅ Sipariş Tamamlandı');

                    if (currentSection === 'orders') {
                        setTimeout(() => {
                            loadOrdersData();
                        }, 500);
                    }
                    updateDashboardStats();
                }
            } catch (error) {
                console.error('❌ Admin sync parse error:', error);
                showAlert('Senkronizasyon verisi işlenirken hata oluştu', 'error');
            }
        }

        // Admin ayarları güncellemesi
        if (e.key === 'admin-settings-sync') {
            console.log('⚙️ Admin ayarları güncelleme sinyali alındı');

            try {
                const settingsData = JSON.parse(e.newValue || '{}');
                if (settingsData.action === 'settings-updated') {
                    console.log('📝 Sipariş ayarları güncelleniyor...');
                    updateOrderFormSettings(settingsData.settings);
                }
            } catch (error) {
                console.error('❌ Settings sync parse error:', error);
            }
        }

        // Admin dashboard sync sinyallerini dinle
        if (e.key === 'admin-dashboard-sync') {
            console.log('📡 Admin dashboard sync sinyali alındı');

            try {
                const syncData = JSON.parse(e.newValue || '{}');
                console.log('📊 Sync data:', syncData);

                if (syncData.action === 'order-status-updated') {
                    console.log(`📊 Sipariş ${syncData.data.orderId} durumu güncellendi: ${syncData.data.status}`);
                    
                    // Anında bildirim göster
                    showAlert(`Sipariş #${syncData.data.orderId} durumu "${getStatusText(syncData.data.status)}" olarak güncellendi!`, 'success', '📊 Admin Güncellemesi');

                    // UI'yi güncelle
                    if (currentSection === 'orders') {
                        setTimeout(() => {
                            loadOrdersData();
                        }, 200);
                    }
                    updateDashboardStats();
                }

                if (syncData.action === 'order-started') {
                    console.log(`🚀 Sipariş ${syncData.data.orderId} başlatıldı`);
                    showAlert(`Sipariş #${syncData.data.orderId} admin tarafından başlatıldı ve işleme alındı!`, 'success', '🚀 Sipariş Başlatıldı');

                    if (currentSection === 'orders') {
                        setTimeout(() => {
                            loadOrdersData();
                        }, 200);
                    }
                    updateDashboardStats();
                }
            } catch (error) {
                console.error('❌ Admin dashboard sync parse error:', error);
            }
        }

        // Admin order settings değişikliklerini dinle
        if (e.key === 'admin-order-settings') {
            console.log('💰 Admin fiyat ayarları değişikliği tespit edildi');

            try {
                const newSettings = JSON.parse(e.newValue || '{}');
                console.log('🔄 Yeni admin ayarları alındı:', newSettings);

                // Hemen senkronize et
                setTimeout(() => {
                    syncAdminPricingSettings();
                }, 500);
            } catch (error) {
                console.error('❌ Admin order settings parse error:', error);
            }
        }

        // Dashboard order settings değişikliklerini dinle
        if (e.key === 'dashboard-order-settings') {
            console.log('📊 Dashboard ayarları değişikliği tespit edildi');

            try {
                const newSettings = JSON.parse(e.newValue || '{}');
                updateOrderFormSettings(newSettings);
            } catch (error) {
                console.error('❌ Dashboard order settings parse error:', error);
            }
        }

        // Admin pricing sync sinyalini dinle
        if (e.key === 'admin-pricing-sync') {
            console.log('💰 Admin fiyat senkronizasyon sinyali alındı');

            try {
                const pricingData = JSON.parse(e.newValue || '{}');
                if (pricingData.action === 'pricing-updated') {
                    console.log('🔄 Fiyat ayarları güncelleniyor...', pricingData);

                    // Global değişkenleri hemen güncelle
                    window.adminPerCommentPrice = pricingData.perCommentPrice;
                    window.adminDiscountRates = pricingData.discountRates;

                    // Form seçeneklerini güncelle
                    if (pricingData.commentOptions && pricingData.commentOptions.length > 0) {
                        updateCommentCountOptions(pricingData.commentOptions);
                    }

                    if (pricingData.deliveryOptions && pricingData.deliveryOptions.length > 0) {
                        updateDeliveryOptions(pricingData.deliveryOptions);
                    }

                    // Fiyat hesaplamasını hemen güncelle
                    updatePriceDisplay();

                    // Başarı mesajı göster
                    showSuccessToast(`Fiyat ayarları güncellendi! Yorum başına: $${pricingData.perCommentPrice}`, '💰 Fiyat Güncellendi');
                }
            } catch (error) {
                console.error('❌ Admin pricing sync parse error:', error);
            }
        }

        // Order sync signals
        if (e.key === 'admin-order-sync' || e.key === 'order-progress-sync' || e.key === 'admin-comment-sync') {
            console.log('🔄 Order sync signal received:', e.key);

            try {
                const syncData = JSON.parse(e.newValue || '{}');

                if (syncData.action === 'comment-details-updated' || syncData.action === 'order-progress') {
                    showInfoToast('Siparişinizde güncellemeler yapıldı. Veriler yenileniyor...', '🔄 Senkronizasyon');
                }
            } catch (error) {
                console.log('⚠️ Sync data parse error:', error);
            }

            setTimeout(() => {
                loadOrdersData();
                updateDashboardStats();
            }, 500);
        }
    });

    // Custom event listeners for same-tab updates
    window.addEventListener('adminProgressUpdate', function(event) {
        console.log('📊 Admin progress update event received:', event.detail);

        // Dashboard bildirimi göster
        if (event.detail.orderId && event.detail.progress !== undefined) {
            showSuccessToast(`Sipariş #${event.detail.orderId} ilerlemesi: %${event.detail.progress}`, '📊 Progress Güncellendi');
        }

        if (currentSection === 'orders') {
            loadOrdersData();
        }
        updateDashboardStats();
    });

    // Yorum detayları güncelleme eventi
    window.addEventListener('adminCommentDetailsUpdate', function(event) {
        console.log('📝 Admin comment details update event received:', event.detail);

        if (event.detail.orderId && event.detail.filledCount !== undefined) {
            showSuccessToast(
                `Sipariş #${event.detail.orderId} için ${event.detail.filledCount} yorum detayı güncellendi!`,
                '📝 Yorum Detayları'
            );
        }

        if (currentSection === 'orders') {
            loadOrdersData();
        }
        updateDashboardStats();
    });

    // Periodic sync check - rate limiting ile
    let lastApiSyncTime = 0;
    const API_SYNC_COOLDOWN = 30000; // 30 saniye API cooldown

    setInterval(() => {
        const now = Date.now();
        if (now - lastApiSyncTime >= API_SYNC_COOLDOWN) {
            syncWithAdminPanel();
            lastApiSyncTime = now;
        }
    }, 30000); // Her 30 saniyede bir sync kontrolü

    console.log('✅ Admin panel senkronizasyonu kuruldu');
}

// Admin panel ile senkronizasyon fonksiyonu (rate limiting ile)
async function syncWithAdminPanel() {
    try {
        // Rate limiting kontrolü
        const lastSyncCheck = localStorage.getItem('last-api-sync-check');
        const now = Date.now();

        if (lastSyncCheck && (now - parseInt(lastSyncCheck)) < 30000) {
            console.log('⏰ API sync rate limited, skipping...');
            return;
        }

        localStorage.setItem('last-api-sync-check', now.toString());

        // Backend'den güncel verileri al
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);
        if (!token) return;

        const response = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.status === 429) {
            console.log('⚠️ Rate limited by server, will retry later');
            return;
        }

        if (response.ok) {
            const orders = await response.json();

            // LocalStorage'daki orders ile karşılaştır
            const localOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');

            // Eğer backend'den gelen veriler farklıysa güncelle
            if (orders.length !== localOrders.length || hasOrderChanges(orders, localOrders)) {
                console.log('📊 Backend ile senkronizasyon gerekli, güncelleniyor...');

                // LocalStorage'ı güncelle
                localStorage.setItem('userOrders', JSON.stringify(orders));

                // UI'yi yenile
                if (currentSection === 'orders') {
                    displayOrders(orders);
                }
                updateDashboardStats();
            }
        }

        // Admin ayarlarını da sync et (ancak rate limiting ile)
        const lastPricingSync = localStorage.getItem('last-pricing-sync');
        if (!lastPricingSync || (now - parseInt(lastPricingSync)) >= 60000) { // 1 dakika
            syncAdminPricingSettings();
            localStorage.setItem('last-pricing-sync', now.toString());
        }
    } catch (error) {
        if (error.message?.includes('429')) {
            console.log('⚠️ Rate limited, backing off...');
        } else {
            console.log('⚠️ Admin sync error (normal during development):', error);
        }
    }
}

// Admin panel fiyat ayarlarını senkronize et
async function syncAdminPricingSettings() {
    try {
        console.log('💰 Admin fiyat ayarları senkronize ediliyor...');

        // Admin ayarlarını localStorage'dan al
        const adminOrderSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');
        const dashboardOrderSettings = JSON.parse(localStorage.getItem('dashboard-order-settings') || '{}');

        console.log('📊 Admin ayarları:', adminOrderSettings);
        console.log('📊 Dashboard ayarları:', dashboardOrderSettings);

        // Admin ayarları varsa ve geçerliyse kullan
        if (adminOrderSettings && Object.keys(adminOrderSettings).length > 0) {
            console.log('🔄 Admin ayarları aktarılıyor...');

            // Global değişkenleri güncelle
            if (adminOrderSettings.perCommentPrice) {
                window.adminPerCommentPrice = parseFloat(adminOrderSettings.perCommentPrice);
                localStorage.setItem('admin-per-comment-price', adminOrderSettings.perCommentPrice);
                console.log(`💰 Per comment price: $${adminOrderSettings.perCommentPrice}`);
            } else {
                window.adminPerCommentPrice = 8.0; // Fallback
            }

            if (adminOrderSettings.discountRates) {
                window.adminDiscountRates = adminOrderSettings.discountRates;
                console.log('🎯 Discount rates:', adminOrderSettings.discountRates);
            } else {
                window.adminDiscountRates = { fifteen: 5, twentyFive: 10, thirty: 15 }; // Fallback
            }

            // Form seçeneklerini güncelle
            let optionsUpdated = false;
            if (adminOrderSettings.commentOptions && Array.isArray(adminOrderSettings.commentOptions) && adminOrderSettings.commentOptions.length > 0) {
                console.log('📝 Admin comment options güncelleniyor:', adminOrderSettings.commentOptions.length);
                updateCommentCountOptions(adminOrderSettings.commentOptions);
                optionsUpdated = true;
            }

            if (adminOrderSettings.deliveryOptions && Array.isArray(adminOrderSettings.deliveryOptions) && adminOrderSettings.deliveryOptions.length > 0) {
                console.log('🚚 Admin delivery options güncelleniyor:', adminOrderSettings.deliveryOptions.length);
                updateDeliveryOptions(adminOrderSettings.deliveryOptions);
            }

            // Eğer comment options güncellenmemişse varsayılan seçenekleri yükle
            if (!optionsUpdated) {
                console.log('⚠️ Admin comment options boş, varsayılan değerler yükleniyor');
                loadDefaultCommentOptions();
            }

            // Dashboard ayarlarını senkronize et
            localStorage.setItem('dashboard-order-settings', JSON.stringify(adminOrderSettings));

            console.log('✅ Admin ayarları başarıyla senkronize edildi');

        } else {
            console.log('⚠️ Admin ayarları bulunamadı, varsayılan ayarlar yükleniyor');
            loadDefaultSettings();
        }

        // Fiyat displayini güncelle (hata olsa bile)
        setTimeout(() => {
            try {
                updatePriceDisplay();
            } catch (displayError) {
                console.error('⚠️ Price display update error:', displayError);
            }
        }, 300);

    } catch (error) {
        console.error('❌ Admin pricing sync error:', error);
        // Hata durumunda varsayılan ayarları yükle
        loadDefaultSettings();
    }
}

function loadDefaultSettings() {
    console.log('🔧 Varsayılan ayarlar yükleniyor...');

    window.adminPerCommentPrice = 8.0;
    window.adminDiscountRates = { fifteen: 5, twentyFive: 10, thirty: 15 };

    loadDefaultCommentOptions();
}

function loadDefaultCommentOptions() {
    const defaultOptions = [
        { count: 5, price: 41.25 },   // 5 * 8 + 5 * 1.25 = 46.25
        { count: 10, price: 82.5 },   // 10 * 8 + 10 * 1.25 = 92.5
        { count: 15, price: 123.75 }, // 15 * 8 + 15 * 1.25 = 138.75
        { count: 20, price: 165 },    // 20 * 8 + 20 * 1.25 = 185
        { count: 25, price: 206.25 }, // 25 * 8 + 25 * 1.25 = 231.25
        { count: 30, price: 247.5 }   // 30 * 8 + 30 * 1.25 = 277.5
    ];

    try {
        updateCommentCountOptions(defaultOptions);
        console.log('📝 Varsayılan comment options yüklendi');
    } catch (error) {
        console.error('❌ Default comment options yükleme hatası:', error);
    }
}

// Order değişikliklerini kontrol et
function hasOrderChanges(backendOrders, localOrders) {
    for (let backendOrder of backendOrders) {
        const localOrder = localOrders.find(o => o.id === backendOrder.id);
        if (!localOrder ||
            localOrder.status !== backendOrder.status ||
            localOrder.progress !== backendOrder.progress) {
            return true;
        }
    }
    return false;
}

function loadUserData() {
    try {
        const userData = JSON.parse(localStorage.getItem(CONFIG.USER_KEY));
        if (userData) {
            // Update user info in sidebar
            const userName = document.querySelector('.user-name');
            const userPlan = document.querySelector('.user-plan');

            if (userName) {
                userName.textContent = `${userData.first_name || userData.firstName || 'User'} ${userData.last_name || userData.lastName || ''}`;
            }

            if (userPlan) {
                userPlan.textContent = userData.plan || 'Basic Plan';
            }
        }
    } catch (error) {
        console.error('❌ Error loading user data:', error);
    }
}

function setupNavigation() {
    console.log('🔧 Setting up navigation...');

    const navItems = document.querySelectorAll('.nav-item');
    console.log('📍 Found nav items:', navItems.length);

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            console.log('📍 Nav item clicked:', section);
            if (section) {
                showSection(section);
                updateActiveNavItem(this, navItems);
            }
        });
    });

    // Setup all data-section buttons
    const allSectionButtons = document.querySelectorAll('[data-section]');
    console.log('📍 Found all section buttons:', allSectionButtons.length);

    allSectionButtons.forEach(btn => {
        // Skip nav items as they're already handled
        if (!btn.classList.contains('nav-item')) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const section = this.getAttribute('data-section');
                console.log('📍 Section button clicked:', section);
                if (section) {
                    showSection(section);
                    // Update nav item as well
                    const targetNavItem = document.querySelector(`.nav-item[data-section="${section}"]`);
                    if (targetNavItem) {
                        updateActiveNavItem(targetNavItem, navItems);
                    }
                }
            });
        }
    });

    // Setup mobile bottom navigation
    setupMobileBottomNavigation();

    console.log('✅ Navigation setup complete');
}

function showSection(sectionName) {
    // Check if modal is open - don't change sections if modal is visible
    const orderModal = document.getElementById('orderDetailsModal');
    if (orderModal && orderModal.style.display !== 'none' && orderModal.style.display !== '') {
        console.log('⚠️ Modal açık, section değişimi engellendi:', sectionName);
        return;
    }

    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));

    // Show target section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionName;

        // Update page title
        updatePageTitle(sectionName);

        // Handle section specific tasks
        handleSectionSpecificTasks(sectionName);

        console.log('📄 Section changed to:', sectionName);
    }
}

function updateActiveNavItem(activeItem, allItems) {
    allItems.forEach(item => item.classList.remove('active'));
    activeItem.classList.add('active');
}

function updatePageTitle(sectionName) {
    const pageTitle = document.querySelector('.page-title');
    const titles = {
        dashboard: "Ana Sayfa",
        "rating-maker": "Yorum & Rating Yap",
        orders: "Siparişlerim",
        profile: "Profil Ayarları",
        support: "Destek Merkezi",
        "analytics-dashboard": "Analitikler"
    };

    if (pageTitle && titles[sectionName]) {
        pageTitle.textContent = titles[sectionName];
    }
}

function handleSectionSpecificTasks(sectionName) {
    switch (sectionName) {
        case "dashboard":
            updateDashboardStats();
            break;
        case "rating-maker":
            resetRatingForm();
            break;
        case "orders":
            loadOrdersData();
            break;
        case "profile":
            loadProfileData();
            break;
        case "support":
            loadSupportData();
            break;

    }
}

function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');

    if (mobileMenuBtn && sidebar) {
        mobileMenuBtn.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });

        // Close sidebar when clicking outside
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 768) {
                if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            }
        });
    }
}

function setupSidebar() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
        });
    }
}

// Rating Form Functions
function initializeRatingForm() {
    setupPlatformSelector();
    setupRatingSelector();
    setupDeliverySelector();
    setupOrderForm();
    // Setup price calculation
    setupPriceCalculation();
}

function setupPlatformSelector() {
    const platformOptions = document.querySelectorAll('.platform-option');

    platformOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove active from all
            platformOptions.forEach(opt => opt.classList.remove('active'));

            // Add active to clicked
            this.classList.add('active');

            // Update selected platform
            selectedPlatform = this.getAttribute('data-platform');

            // Update URL placeholder
            updateUrlPlaceholder();

            console.log('Platform selected:', selectedPlatform);
        });
    });
}

function updateUrlPlaceholder() {
    const urlInput = document.getElementById('productUrl');
    if (!urlInput) return;

    const placeholders = {
        etsy: 'https://www.etsy.com/listing/123456789/your-product-name',
        ebay: 'https://www.ebay.com/itm/123456789',
        fiverr: 'https://www.fiverr.com/username/gig-title'
    };

    urlInput.placeholder = placeholders[selectedPlatform] || 'Platform seçin...';
    urlInput.disabled = !selectedPlatform;
}

function setupRatingSelector() {
    const stars = document.querySelectorAll('.star-rating i');
    const ratingText = document.querySelector('.rating-text');

    stars.forEach((star, index) => {
        star.addEventListener('click', function() {
            selectedRating = index + 1;

            // Update star display
            stars.forEach((s, i) => {
                if (i < selectedRating) {
                    s.classList.add('active');
                    s.classList.remove('fa-star-o');
                    s.classList.add('fa-star');
                } else {
                    s.classList.remove('active');
                    s.classList.remove('fa-star');
                    s.classList.add('fa-star-o');
                }
            });

            // Update rating text
            if (ratingText) {
                ratingText.textContent = `${selectedRating} Yıldız`;
            }

            console.log('Rating selected:', selectedRating);
        });
    });
}

function setupDeliverySelector() {
    const deliveryOptions = document.querySelectorAll('.delivery-option');
    const deliveryRadios = document.querySelectorAll('input[name="delivery"]');

    // Radio button değişikliklerini dinle
    deliveryRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.checked) {
                selectedDelivery = this.value;
                console.log('Delivery selected:', selectedDelivery);

                // Fiyatı güncelle
                updatePriceDisplay();
            }
        });
    });

    // Eğer delivery options elementleri varsa onları da dinle
    deliveryOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove active from all
            deliveryOptions.forEach(opt => opt.classList.remove('selected'));

            // Add selected to clicked
            this.classList.add('selected');

            // Update selected delivery
            selectedDelivery = this.getAttribute('data-delivery');

            // Radyo butonunu da güncelle
            const radioValue = selectedDelivery === '24hours' ? '24h' : selectedDelivery;
            const targetRadio = document.querySelector(`input[value="${radioValue}"]`);
            if (targetRadio) {
                targetRadio.checked = true;
            }

            console.log('Delivery selected:', selectedDelivery);
            updatePriceDisplay();
        });
    });

    // Varsayılan değeri ayarla
    const defaultRadio = document.querySelector('input[name="delivery"]:checked');
    if (defaultRadio) {
        selectedDelivery = defaultRadio.value === '24h' ? '24hours' : defaultRadio.value;
    }
}









function setupOrderForm() {
    const orderForm = document.getElementById('orderForm');
    if (!orderForm) return;

    orderForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        await submitOrder();
    });
}

async function submitOrder() {
    try {
        console.log('🚀 Sipariş gönderimi başlıyor...');

        // Form validasyonu - detaylı kontrol
        if (!selectedPlatform) {
            showWarningToast('Lütfen önce bir platform seçin (Etsy, eBay veya Fiverr)', '⚠️ Platform Seçimi');
            return;
        }

        const productUrl = document.getElementById('productUrl')?.value?.trim();
        if (!productUrl) {
            showWarningToast('Lütfen ürün veya hizmet URL\'sini girin', '📎 URL Gerekli');
            return;
        }

        // URL formatını kontrol et
        if (!isValidUrl(productUrl)) {
            showErrorToast('Girdiğiniz URL geçerli değil. Lütfen doğru bir URL formatı kullanın.', '🔗 Geçersiz URL');
            return;
        }

        // Comment count kontrolü
        const commentCountSelect = document.getElementById('commentCount');
        const commentCount = commentCountSelect ? parseInt(commentCountSelect.value) : 5;
        if (!commentCount || commentCount < 1) {
            showErrorToast('Geçerli bir yorum sayısı seçin', '📝 Yorum Sayısı Hatası');
            return;
        }

        // Delivery seçimi kontrolü
        const deliveryRadio = document.querySelector('input[name="delivery"]:checked');
        if (!deliveryRadio && !selectedDelivery) {
            showWarningToast('Lütfen teslimat seçeneği belirleyin', '🚚 Teslimat Seçimi');
            return;
        }

        const finalDeliveryOption = deliveryRadio ?
            (deliveryRadio.value === '24h' ? '24hours' : deliveryRadio.value) :
            (selectedDelivery || '3days');

        // Ürün fiyatı kontrolü
        const productPriceInput = document.getElementById('productPriceInput');
        const productPrice = productPriceInput ? (parseFloat(productPriceInput.value) || 0) : 0;

        console.log('💰 Ürün fiyatı kontrol:', productPrice, 'Input value:', productPriceInput?.value);

        // Ürün fiyatı 0 ise varsayılan değer olarak kabul et (zorunlu değil)
        if (productPrice > 15) {
            showErrorToast('Ürün fiyatı maksimum $15 olabilir', '🚫 Maksimum Fiyat Aşıldı');
            return;
        }

        // Minimum fiyat kontrolünü kaldır - 0 değeri kabul edilebilir
        if (productPrice < 0) {
            showErrorToast('Ürün fiyatı negatif olamaz', '⚠️ Geçersiz Fiyat');
            return;
        }

        // Toplam fiyat hesapla
        const calculatedTotalPrice = calculateOrderPrice();
        const totalPrice = parseFloat(calculatedTotalPrice);

        if (isNaN(totalPrice) || totalPrice <= 0) {
            showErrorToast('Fiyat hesaplanırken hata oluştu. Sayfayı yenileyin.', '💰 Fiyat Hatası');
            return;
        }

        // Sipariş verilerini hazırla
        const orderData = {
            platform: selectedPlatform,
            productUrl: productUrl,
            customComment: document.getElementById('customComment')?.value?.trim() || '',
            keywords: document.getElementById('keywords')?.value?.trim() || '',
            rating: selectedRating || 5,
            commentCount: commentCount,
            deliveryOption: finalDeliveryOption,
            productPrice: productPrice,
            totalPrice: totalPrice
        };

        console.log('📦 Sipariş verileri hazırlandı:', orderData);

        // Loading toast göster
        const loadingToastId = showLoadingToast('Sipariş oluşturuluyor, lütfen bekleyin...', '🚀 İşleniyor');

        // Backend'e gönder
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);
        if (!token) {
            removeToast(loadingToastId);
            showErrorToast('Oturum süresi dolmuş. Lütfen tekrar giriş yapın.', '🔐 Oturum Hatası');
            window.location.href = 'auth.html';
            return;
        }

        const response = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();
        removeToast(loadingToastId);

        console.log('📦 API Response:', response.status, result);

        if (response.ok && (result.success && result.order)) {
            console.log('✅ Sipariş başarıyla oluşturuldu:', result.order);

            // Success alert göster
            showAlert('Sipariş başarıyla oluşturuldu! Siparişlerim sayfasına yönlendiriliyorsunuz...', 'success', '🎉 Sipariş Oluşturuldu');

            // Order notification removed

            // Dashboard bildirim sistemine ekle
            addDashboardNotification({
                type: 'success',
                title: '🎉 Sipariş Başarıyla Oluşturuldu',
                message: `Sipariş #${result.order.id} - ${selectedPlatform?.toUpperCase()} platformu için ${commentCount} yorum siparişi oluşturuldu. Toplam tutar: $${totalPrice}`,
                orderId: result.order.id,
                timestamp: new Date().toISOString(),
                read: false
            });

            // LocalStorage güncelle (admin sync için)
            try {
                const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                userOrders.unshift(result.order);
                localStorage.setItem('userOrders', JSON.stringify(userOrders));
                console.log('📊 LocalStorage güncellendi');
            } catch (storageError) {
                console.error('⚠️ LocalStorage güncelleme hatası:', storageError);
            }

            // Admin panel sync sinyalleri
            localStorage.setItem('admin-order-sync', JSON.stringify({
                action: 'order-created',
                order: result.order,
                timestamp: Date.now()
            }));

            localStorage.setItem('admin-progress-update', JSON.stringify({
                action: 'order-progress',
                orderId: result.order.id,
                progress: 0,
                status: 'pending',
                timestamp: Date.now()
            }));

            // Event dispatch
            try {
                const event = new CustomEvent('orderCreated', {
                    detail: { order: result.order }
                });
                document.dispatchEvent(event);
            } catch (eventError) {
                console.error('⚠️ Event dispatch hatası:', eventError);
            }

            // Form'u sıfırla
            resetRatingForm();

            // Dashboard güncelle
            setTimeout(() => {
                try {
                    updateDashboardStats();
                    if (currentSection === 'orders') {
                        loadOrdersData();
                    }
                } catch (updateError) {
                    console.error('⚠️ Dashboard güncelleme hatası:', updateError);
                }
            }, 500);

            // Siparişler sayfasına yönlendir
            setTimeout(() => {
                try {
                    showSection('orders');
                    const ordersNavItem = document.querySelector('[data-section="orders"]');
                    if (ordersNavItem) {
                        const allNavItems = document.querySelectorAll('.nav-item');
                        updateActiveNavItem(ordersNavItem, allNavItems);
                    }
                } catch (navError) {
                    console.error('⚠️ Navigation hatası:', navError);
                }
            }, 1500);

        } else {
            console.error('❌ Sipariş oluşturma başarısız:', result);
            const errorMessage = result.error || result.message || result.details || 'Sipariş oluşturulamadı. Lütfen tekrar deneyin.';
            showErrorToast(errorMessage, '❌ Sipariş Hatası');

            // Log detailed error info
            if (result.details) {
                console.error('📋 Hata detayları:', result.details);
            }
        }

    } catch (error) {
        console.error('❌ Sipariş gönderimi sırasında hata:', error);

        if (window.loadingToastId) {
            removeToast(window.loadingToastId);
        }

        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            showErrorToast('İnternet bağlantınızı kontrol edin ve tekrar deneyin.', '🔌 Bağlantı Hatası');
        } else {
            showErrorToast('Beklenmeyen bir hata oluştu. Lütfen sayfayı yenileyip tekrar deneyin.', '⚠️ Sistem Hatası');
        }
    }
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function calculateOrderPrice() {
    try {
        const commentCountSelect = document.getElementById('commentCount');
        const commentCount = commentCountSelect ? parseInt(commentCountSelect.value) || 5 : 5;

        console.log(`💰 TOPLAM FİYAT HESAPLAMA - ${commentCount} yorum için`);

        // Admin ayarlarını al
        const currentAdminSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');
        const currentDashboardSettings = JSON.parse(localStorage.getItem('dashboard-order-settings') || '{}');

        let activeSettings = Object.keys(currentAdminSettings).length > 0 ? currentAdminSettings : currentDashboardSettings;

        let basePrice = 0;

        // Admin panel özel fiyatlarını kontrol et
        if (activeSettings.commentOptions && Array.isArray(activeSettings.commentOptions)) {
            const matchingOption = activeSettings.commentOptions.find(option =>
                parseInt(option.count) === commentCount
            );
            if (matchingOption && matchingOption.price) {
                basePrice = parseFloat(matchingOption.price);
                console.log(`💰 Özel fiyat kullanıldı: ${commentCount} yorum = $${basePrice}`);
            }
        }

        // Yoksa per comment price ile hesapla
        if (basePrice === 0) {
            const perCommentPrice = parseFloat(activeSettings.perCommentPrice) || 8.0;
            basePrice = commentCount * perCommentPrice;
            console.log(`💰 Per comment hesaplama: ${commentCount} × $${perCommentPrice} = $${basePrice}`);
        }

        // Tax Free - her yorum için $1.25
        const taxFreeTotal = commentCount * 1.25;
        let totalPrice = basePrice + taxFreeTotal;

        console.log(`🏷️ Tax Free eklendi: ${commentCount} × $1.25 = $${taxFreeTotal}`);

        // İndirim hesaplama
        const discountRates = activeSettings.discountRates || { fifteen: 5, twentyFive: 10, thirty: 15 };

        let discount = 0;
        if (commentCount >= 30) {
            discount = totalPrice * (discountRates.thirty / 100);
        } else if (commentCount >= 25) {
            discount = totalPrice * (discountRates.twentyFive / 100);
        } else if (commentCount >= 15) {
            discount = totalPrice * (discountRates.fifteen / 100);
        }

        if (discount > 0) {
            totalPrice -= discount;
            console.log(`🎯 İndirim uygulandı: -$${discount.toFixed(2)}`);
        }

        // Ürün fiyatı
        const productPriceInput = document.getElementById('productPriceInput');
        const productPrice = productPriceInput ? (parseFloat(productPriceInput.value) || 0) : 0;

        // Teslimat ücreti
        let deliveryPrice = 0;
        const currentDelivery = selectedDelivery || '3days';

        // Admin teslimat seçeneklerini kontrol et
        if (activeSettings.deliveryOptions && Array.isArray(activeSettings.deliveryOptions)) {
            const selectedDeliveryOption = activeSettings.deliveryOptions.find(option =>
                option.value === currentDelivery
            );
            if (selectedDeliveryOption) {
                deliveryPrice = parseFloat(selectedDeliveryOption.price) || 0;
            }
        } else {
            // Fallback teslimat fiyatları
            deliveryPrice = (currentDelivery === '24h' || currentDelivery === '24hours') ? 20 : 0;
        }

        const finalPrice = totalPrice + productPrice + deliveryPrice;

        console.log(`💵 FİNAL FİYAT HESAPLAMA:
            Base: $${basePrice}
            Tax Free: $${taxFreeTotal}
            İndirim: -$${discount.toFixed(2)}
            Ürün: $${productPrice}
            Teslimat: $${deliveryPrice}
            TOPLAM: $${finalPrice.toFixed(2)}`);

        return finalPrice.toFixed(2);

    } catch (error) {
        console.error('❌ Fiyat hesaplama hatası:', error);
        // Fallback - basit hesaplama
        const commentCount = 5;
        const basePrice = 40;
        const taxFree = 6.25;
        return (basePrice + taxFree).toFixed(2);
    }
}

function updatePriceDisplay() {
    try {
        const commentCountSelect = document.getElementById('commentCount');
        if (!commentCountSelect) {
            console.error('❌ Comment count select element bulunamadı');
            return;
        }

        const commentCount = parseInt(commentCountSelect.value) || 5;

        console.log(`🔄 FİYAT GÜNCELLEME - ${commentCount} yorum için hesaplama başlıyor...`);

        // Admin ayarlarını al (senkronizasyon yapmadan)
        const currentAdminSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');
        const currentDashboardSettings = JSON.parse(localStorage.getItem('dashboard-order-settings') || '{}');

        // Aktif ayarları belirle
        let activeSettings = Object.keys(currentAdminSettings).length > 0 ? currentAdminSettings : currentDashboardSettings;

        let basePrice = 0;
        let perCommentPrice = 8.0; // Default fallback

        console.log(`📊 Kullanılan ayarlar:`, activeSettings);

        // Admin panel'den özel yorum fiyatlarını kontrol et
        if (activeSettings.commentOptions && Array.isArray(activeSettings.commentOptions)) {
            const matchingOption = activeSettings.commentOptions.find(option =>
                parseInt(option.count) === commentCount
            );
            if (matchingOption && matchingOption.price) {
                basePrice = parseFloat(matchingOption.price);
                console.log(`💰 Admin panel özel fiyat: ${commentCount} yorum = $${basePrice}`);
            }
        }

        // Eğer özel fiyat bulunamazsa per comment price ile hesapla
        if (basePrice === 0) {
            perCommentPrice = parseFloat(activeSettings.perCommentPrice) ||
                             parseFloat(window.adminPerCommentPrice) || 8.0;
            basePrice = commentCount * perCommentPrice;
            console.log(`💰 Per comment hesaplama: ${commentCount} × $${perCommentPrice} = $${basePrice}`);
        }

        // Tax Free hesaplama - her yorum için $1.25
        const taxFreePrice = commentCount * 1.25;
        const basePriceWithTax = basePrice + taxFreePrice;

        console.log(`🏷️ Tax Free: ${commentCount} × $1.25 = $${taxFreePrice}`);

        // Display elementlerini güncelle
        updatePriceDisplayElements(commentCount, basePrice, taxFreePrice, basePriceWithTax, perCommentPrice);

    } catch (error) {
        console.error('❌ Fiyat güncelleme hatası:', error);
        // Fallback değerlerle devam et
        const commentCount = 5;
        const basePrice = 40;
        const taxFreePrice = 6.25;
        updatePriceDisplayElements(commentCount, basePrice, taxFreePrice, basePrice + taxFreePrice, 8.0);
    }
}

function updatePriceDisplayElements(commentCount, basePrice, taxFreePrice, basePriceWithTax, perCommentPrice) {
    const productPriceInput = document.getElementById('productPriceInput');
    const productPrice = productPriceInput ? parseFloat(productPriceInput.value) || 0 : 0;
    const totalPrice = parseFloat(calculateOrderPrice());

    // Teslimat fiyatını dinamik olarak al
    const currentAdminSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');
    let deliveryPrice = 0;
    const currentDelivery = selectedDelivery || '3days';

    if (currentAdminSettings.deliveryOptions && currentAdminSettings.deliveryOptions.length > 0) {
        const selectedDeliveryOption = currentAdminSettings.deliveryOptions.find(option =>
            option.value === currentDelivery
        );
        if (selectedDeliveryOption) {
            deliveryPrice = parseFloat(selectedDeliveryOption.price) || 0;
        }
    } else {
        deliveryPrice = (currentDelivery === '24h' || currentDelivery === '24hours') ? 20 : 0;
    }

    const discount = basePriceWithTax - (totalPrice - productPrice - deliveryPrice);

    // Fiyat elemanlarını güncelle
    const basePriceElement = document.getElementById('basePrice');
    const basePriceLabelElement = document.getElementById('basePriceLabel');
    const discountRow = document.getElementById('discountRow');
    const discountPriceElement = document.getElementById('discountPrice');
    const productPriceElement = document.getElementById('productPrice');
    const deliveryPriceElement = document.getElementById('deliveryPrice');
    const totalPriceElement = document.getElementById('totalPrice');

    // Base price etiketini güncel fiyat ile güncelle
    if (basePriceLabelElement) {
        const displayPrice = perCommentPrice || (basePrice / commentCount);
        basePriceLabelElement.textContent = `Yorum Ücreti (${commentCount} yorum × $${displayPrice.toFixed(2)})`;
    }

    if (basePriceElement) {
        basePriceElement.textContent = `$${basePrice.toFixed(2)}`;
    }

    // Tax Free etiket ve fiyatını güncelle
    const taxFreeLabelElement = document.getElementById('taxFreeLabel');
    const taxFreePriceElement = document.getElementById('taxFreePrice');

    if (taxFreeLabelElement) {
        taxFreeLabelElement.textContent = `Tax Free (${commentCount} yorum × $1.25)`;
    }

    if (taxFreePriceElement) {
        taxFreePriceElement.textContent = `$${taxFreePrice.toFixed(2)}`;
    }

    // İndirim gösterimi
    if (discount > 0 && discountRow && discountPriceElement) {
        discountRow.style.display = 'flex';
        discountPriceElement.textContent = `-$${discount.toFixed(2)}`;
    } else if (discountRow) {
        discountRow.style.display = 'none';
    }

    if (productPriceElement) {
        productPriceElement.textContent = `$${productPrice.toFixed(2)}`;
    }

    if (deliveryPriceElement) {
        deliveryPriceElement.textContent = deliveryPrice > 0 ? `+$${deliveryPrice}` : '$0';
    }

    if (totalPriceElement) {
        totalPriceElement.textContent = `$${totalPrice}`;
    }

    // Dashboard'daki toplam fiyat göstergesini de güncelle
    const totalPriceDisplay = document.getElementById('totalPriceDisplay');
    if (totalPriceDisplay) {
        totalPriceDisplay.textContent = `$${totalPrice}`;
    }

    console.log(`🎨 FİYAT GÖRÜNÜMÜ GÜNCELLENDİ:
        Base: $${basePrice.toFixed(2)} (${commentCount} × $${(perCommentPrice || basePrice/commentCount).toFixed(2)})
        Tax Free: $${taxFreePrice.toFixed(2)}
        Ürün: $${productPrice.toFixed(2)}
        Teslimat: $${deliveryPrice.toFixed(2)}
        TOPLAM: $${totalPrice}`);
}

function setupPriceCalculation() {
    const commentCountSelect = document.getElementById('commentCount');
    const deliveryRadios = document.querySelectorAll('input[name="delivery"]');
    const productPriceInput = document.getElementById('productPriceInput');

    if (commentCountSelect) {
        commentCountSelect.addEventListener('change', updatePriceDisplay);
    }

    deliveryRadios.forEach(radio => {
        radio.addEventListener('change', updatePriceDisplay);
    });

    // Product price input validation
    if (productPriceInput) {
        productPriceInput.addEventListener('input', function() {
            validateProductPrice(this);
            updatePriceDisplay();
        });

        productPriceInput.addEventListener('blur', function() {
            // Round to 2 decimal places on blur
            const value = parseFloat(this.value);
            if (!isNaN(value)) {
                this.value = Math.min(15, Math.max(0.01, value)).toFixed(2);
                updatePriceDisplay();
            }
        });
    }

    // Initial price calculation
    setTimeout(() => {
        loadOrderFormSettings();
        updatePriceDisplay();
    }, 100);
}

function validateProductPrice(input) {
    const value = parseFloat(input.value);
    const maxPrice = 15;

    // Remove any existing error styling
    input.parentElement.classList.remove('error');

    // Remove any existing error message
    const existingError = input.parentElement.parentElement.querySelector('.price-error');
    if (existingError) {
        existingError.remove();
    }

    // Allow empty or 0 values
    if (isNaN(value) || input.value === '') {
        input.value = '0';
        return true;
    }

    if (value < 0) {
        input.value = '0';
        showWarningToast('Ürün fiyatı negatif olamaz', '⚠️ Geçersiz Fiyat');
        return false;
    }

    if (value > maxPrice) {
        input.value = maxPrice.toFixed(2);
        input.parentElement.classList.add('error');

        // Add error message
        const errorMsg = document.createElement('div');
        errorMsg.className = 'price-error';
        errorMsg.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Maksimum $${maxPrice} girebilirsiniz`;
        input.parentElement.parentElement.appendChild(errorMsg);

        showErrorToast(`Ürün fiyatı maksimum $${maxPrice} olabilir`, '🚫 Maksimum Fiyat Aşıldı');
        return false;
    }

    return true;
}

function loadOrderFormSettings() {
    console.log('📝 Dashboard sipariş form ayarları yükleniyor...');

    // İlk olarak admin ayarlarını kontrol et
    const adminOrderSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');
    const dashboardOrderSettings = JSON.parse(localStorage.getItem('dashboard-order-settings') || '{}');

    // Hangi ayarları kullanacağını belirle (admin daha prioriteli)
    let settingsToUse = adminOrderSettings;

    if (adminOrderSettings.lastUpdated && dashboardOrderSettings.lastUpdated) {
        // İkisi de varsa en yenisini kullan
        settingsToUse = new Date(adminOrderSettings.lastUpdated) > new Date(dashboardOrderSettings.lastUpdated)
            ? adminOrderSettings : dashboardOrderSettings;
    } else if (!adminOrderSettings.lastUpdated && dashboardOrderSettings.lastUpdated) {
        // Sadece dashboard ayarları varsa onu kullan
        settingsToUse = dashboardOrderSettings;
    }

    console.log('⚙️ Kullanılacak ayarlar:', settingsToUse.lastUpdated ? 'Admin/Dashboard' : 'Varsayılan');

    if (settingsToUse.commentOptions && settingsToUse.commentOptions.length > 0) {
        updateCommentCountOptions(settingsToUse.commentOptions);
        console.log('📝 Yorum seçenekleri yüklendi:', settingsToUse.commentOptions.length);
    }

    if (settingsToUse.deliveryOptions && settingsToUse.deliveryOptions.length > 0) {
        updateDeliveryOptions(settingsToUse.deliveryOptions);
        console.log('🚚 Teslimat seçenekleri yüklendi:', settingsToUse.deliveryOptions.length);
    }

    // Global fiyat değişkenlerini ayarla
    if (settingsToUse.perCommentPrice) {
        window.adminPerCommentPrice = settingsToUse.perCommentPrice;
        console.log('💰 Yorum başına fiyat ayarlandı:', settingsToUse.perCommentPrice);
    } else {
        window.adminPerCommentPrice = 8.0; // Varsayılan değer
    }

    if (settingsToUse.discountRates) {
        window.adminDiscountRates = settingsToUse.discountRates;
        console.log('🎯 İndirim oranları ayarlandı:', settingsToUse.discountRates);
    } else {
        window.adminDiscountRates = { fifteen: 5, twentyFive: 10, thirty: 15 }; // Varsayılan değerler
    }

    // Eğer admin ayarları varsa ve daha yeniyse dashboard'ı güncelle
    if (adminOrderSettings.lastUpdated) {
        localStorage.setItem('dashboard-order-settings', JSON.stringify(adminOrderSettings));
        console.log('✅ Dashboard ayarları admin ayarları ile senkronize edildi');
    }
}

function updateOrderFormSettings(settings) {
    console.log('🔄 Dashboard sipariş form ayarları güncelleniyor...', settings);

    if (settings.commentOptions && settings.commentOptions.length > 0) {
        updateCommentCountOptions(settings.commentOptions);
    }

    if (settings.deliveryOptions && settings.deliveryOptions.length > 0) {
        updateDeliveryOptions(settings.deliveryOptions);
    }

    // Global ayarları güncelle
    if (settings.perCommentPrice) {
        window.adminPerCommentPrice = settings.perCommentPrice;
    }

    if (settings.discountRates) {
        window.adminDiscountRates = settings.discountRates;
    }

    // Fiyatları yeniden hesapla
    updatePriceDisplay();

    showSuccessToast('Sipariş ayarları güncellendi! ⚙️', '🔄 Ayarlar Senkronize');
}

function updateCommentCountOptions(commentOptions) {
    const commentCountSelect = document.getElementById('commentCount');
    if (!commentCountSelect || !commentOptions || commentOptions.length === 0) {
        console.log('⚠️ Comment count select bulunamadı veya options boş');
        return;
    }

    console.log('🔄 Yorum seçenekleri güncelleniyor:', commentOptions);

    // Mevcut seçili değeri kaydet
    const currentValue = commentCountSelect.value;

    // Seçenekleri temizle ve yenilerini ekle
    commentCountSelect.innerHTML = '';

    commentOptions.forEach((option, index) => {
        const optionElement = document.createElement('option');
        optionElement.value = option.count;

        // İndirim kontrolü - admin ayarlarından indirim oranlarını al
        const adminSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');
        const discountRates = adminSettings.discountRates || { fifteen: 5, twentyFive: 10, thirty: 15 };

        let displayText = `${option.count} Yorum - $${option.price}`;

        // İndirim hesaplama ve gösterimi
        if (option.count >= 30 && discountRates.thirty > 0) {
            displayText += ` (%${discountRates.thirty} İndirim)`;
        } else if (option.count >= 25 && discountRates.twentyFive > 0) {
            displayText += ` (%${discountRates.twentyFive} İndirim)`;
        } else if (option.count >= 15 && discountRates.fifteen > 0) {
            displayText += ` (%${discountRates.fifteen} İndirim)`;
        }

        optionElement.textContent = displayText;
        commentCountSelect.appendChild(optionElement);

        console.log(`📝 Seçenek ${index + 1}: ${displayText}`);
    });

    // Varsayılan mesajı güncelle
    const formHint = commentCountSelect.parentElement.querySelector('.form-hint');
    if (formHint) {
        const perCommentPrice = parseFloat(localStorage.getItem('admin-per-comment-price')) || 8;
        formHint.textContent = `15+ yorum siparişlerinde indirim kazanın! Her yorum $${perCommentPrice}`;
    }

    // Önceki seçimi geri yükle veya ilk seçeneği seç
    if (currentValue && commentCountSelect.querySelector(`option[value="${currentValue}"]`)) {
        commentCountSelect.value = currentValue;
        console.log('🔄 Önceki seçim geri yüklendi:', currentValue);
    } else if (commentOptions.length > 0) {
        commentCountSelect.value = commentOptions[0].count;
        console.log('🔄 İlk seçenek otomatik seçildi:', commentOptions[0].count);
    }

    // Fiyat hesaplamasını hemen güncelle
    setTimeout(() => {
        updatePriceDisplay();
    }, 100);

    console.log('✅ Yorum sayısı seçenekleri başarıyla güncellendi:', commentOptions.length, 'seçenek');
    console.log('📋 Güncellenen seçenekler:', commentOptions.map(o => `${o.count} yorum - $${o.price}`));
}

function updateDeliveryOptions(deliveryOptions) {
    const deliveryContainer = document.querySelector('.delivery-options');
    if (!deliveryContainer || deliveryOptions.length === 0) return;

    // Mevcut seçili değeri kaydet
    const currentSelected = document.querySelector('input[name="delivery"]:checked');
    const currentValue = currentSelected ? currentSelected.value : null;

    // Container'ı temizle
    deliveryContainer.innerHTML = '';

    deliveryOptions.forEach((option, index) => {
        const deliveryDiv = document.createElement('div');
        deliveryDiv.className = 'delivery-option';
        deliveryDiv.setAttribute('data-delivery', option.value);

        const isChecked = (currentValue === option.value) || (!currentValue && index === 0) ? 'checked' : '';
        const priceText = option.price > 0 ? `+$${option.price}` : 'Standart';

        deliveryDiv.innerHTML = `
            <input type="radio" name="delivery" value="${option.value}" id="delivery_${option.value}" ${isChecked}>
            <label for="delivery_${option.value}">${option.name}</label>
            <span class="delivery-price">${priceText}</span>
        `;

        deliveryContainer.appendChild(deliveryDiv);
    });

    // Event listener'ları yeniden ekle
    const newRadios = document.querySelectorAll('input[name="delivery"]');
    newRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.checked) {
                selectedDelivery = this.value;
                updatePriceDisplay();
            }
        });
    });

    // Seçili değeri güncelle
    if (currentValue) {
        selectedDelivery = currentValue;
    } else if (deliveryOptions.length > 0) {
        selectedDelivery = deliveryOptions[0].value;
    }

    console.log('✅ Teslimat seçenekleri güncellendi:', deliveryOptions.length, 'seçenek');
}

function resetRatingForm() {
    // Reset platform selection
    document.querySelectorAll('.platform-option').forEach(opt => opt.classList.remove('active'));
    selectedPlatform = null;

    // Reset form fields
    const form = document.getElementById('orderForm');
    if (form) form.reset();



    // Reset rating to 5 stars
    selectedRating = 5;
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach((star, index) => {
        if (index < 5) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });

    // Update rating text
    const ratingText = document.querySelector('.rating-text');
    if (ratingText) {
        ratingText.textContent = `${selectedRating} Yıldız`;
    }

    // Update URL placeholder
    updateUrlPlaceholder();

    console.log('Rating form reset');
}

// Data loading functions
function loadDashboardData() {
    updateDashboardStats();
    loadRecentActivities();
}

async function updateDashboardStats() {
    try {
        console.log('📊 Dashboard stats güncelleniyor...');
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);

        if (!token) {
            console.log('❌ Token bulunamadı, auth sayfasına yönlendiriliyor');
            redirectToAuth();
            return;
        }

        // Backend'den güncel verileri çek
        let orders = [];
        let totalRevenue = 0;
        let totalComments = 0;

        try {
            // Orders API'den gerçek verileri al
            const ordersResponse = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (ordersResponse.ok) {
                const orderData = await ordersResponse.json();
                orders = orderData.orders || []; // Assuming the response has an 'orders' array
                console.log('✅ Backend\'den', orders.length, 'sipariş yüklendi');

                // Total values hesapla
                totalRevenue = orders.reduce((sum, order) => {
                    return sum + (parseFloat(order.total_price) || 0);
                }, 0);

                totalComments = orders.reduce((sum, order) => {
                    return sum + (parseInt(order.comment_count) || 0);
                }, 0);

            } else {
                console.log('📊 Backend error, localStorage fallback kullanılıyor');
                orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            }
        } catch (apiError) {
            console.log('📊 API connection error, localStorage fallback:', apiError);
            orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            
            // Eğer localStorage'da sipariş yoksa demo siparişleri ekle
            if (orders.length === 0) {
                orders = [
                    {
                        id: 1,
                        platform: 'etsy',
                        product_url: 'https://www.etsy.com/listing/990762977/personalized-name-necklace-by-caitlyn',
                        comment_count: 5,
                        rating: 5,
                        custom_comment: 'Harika bir ürün! Kalitesi gerçekten çok iyi, herkese tavsiye ederim.',
                        keywords: 'kalite, hızlı, güvenilir',
                        delivery_option: '3days',
                        total_price: '61.25',
                        status: 'pending',
                        progress: 25,
                        created_at: '2025-09-21T23:43:08.575Z',
                        updated_at: '2025-09-21T23:43:08.575Z'
                    },
                    {
                        id: 2,
                        platform: 'fiverr',
                        product_url: 'https://www.fiverr.com/example-gig',
                        comment_count: 3,
                        rating: 5,
                        custom_comment: 'Profesyonel hizmet, çok memnun kaldım.',
                        keywords: 'profesyonel, hızlı, kaliteli',
                        delivery_option: '1day',
                        total_price: '35.00',
                        status: 'completed',
                        progress: 100,
                        created_at: '2025-09-21T23:43:08.575Z',
                        updated_at: '2025-09-21T23:43:08.575Z'
                    }
                ];
                localStorage.setItem('userOrders', JSON.stringify(orders));
                console.log('📦 Demo siparişleri stats için yüklendi:', orders.length, 'sipariş');
            }
        }

        // Stats'ları gerçek verilerle güncelle
        updateStatsDisplay(orders, totalRevenue, totalComments);

        // Order stats'ları da güncelle
        updateOrderStats(orders);



        console.log('✅ Dashboard stats başarıyla güncellendi:', {
            orders: orders.length,
            revenue: totalRevenue,
            comments: totalComments
        });

    } catch (error) {
        console.error('❌ Error loading dashboard stats:', error);
        // Fallback: boş array ile stats'ları göster
        updateStatsDisplay([]);
        updateOrderStats([]);
        // updateAnalyticsCharts([]);  // Temporarily disabled
    }
}

function updateStatsDisplay(orders, totalRevenue = null, totalComments = null) {
    // Ensure orders is an array
    const ordersArray = Array.isArray(orders) ? orders : [];
    console.log('📊 Updating stats display with', ordersArray.length, 'orders');

    const totalOrders = ordersArray.length;
    const calculatedComments = totalComments || ordersArray.reduce((sum, order) => sum + (parseInt(order.comment_count) || 0), 0);
    const avgRating = ordersArray.length > 0 ?
        (ordersArray.reduce((sum, order) => sum + (parseFloat(order.rating) || 5), 0) / ordersArray.length).toFixed(1) : '0.0';
    const totalSpent = totalRevenue || ordersArray.reduce((sum, order) => sum + parseFloat(order.total_price || 0), 0);
    const completedOrders = ordersArray.filter(order => order.status === 'completed').length;
    const processingOrders = ordersArray.filter(order => order.status === 'processing').length;

    console.log('📊 Stats calculated:', {
        totalOrders,
        totalComments,
        avgRating,
        totalSpent: totalSpent.toFixed(2),
        completedOrders,
        processingOrders
    });

    // Update specific stat elements by ID
    const totalOrdersElement = document.getElementById('totalOrders');
    const totalCommentsElement = document.getElementById('totalComments');
    const avgRatingElement = document.getElementById('avgRating');
    const totalSpentElement = document.getElementById('totalSpent');

    if (totalOrdersElement) {
        totalOrdersElement.textContent = totalOrders.toString();
        console.log('📊 Updated total orders:', totalOrders);
    }

    if (totalCommentsElement) {
        totalCommentsElement.textContent = calculatedComments.toString();
        console.log('📊 Updated total comments:', calculatedComments);
    }

    if (avgRatingElement) {
        avgRatingElement.textContent = avgRating;
        console.log('📊 Updated avg rating:', avgRating);
    }

    if (totalSpentElement) {
        totalSpentElement.textContent = `$${totalSpent.toFixed(2)}`;
        console.log('📊 Updated total spent:', totalSpent.toFixed(2));
    }

    // Update change indicators
    const ordersChangeElement = document.getElementById('ordersChange');
    const commentsChangeElement = document.getElementById('commentsChange');
    const ratingChangeElement = document.getElementById('ratingChange');
    const spentChangeElement = document.getElementById('spentChange');

    // Calculate monthly changes (simplified for demo)
    const thisMonthOrders = orders.filter(order => {
        try {
            const orderDate = new Date(order.created_at);
            const now = new Date();
            return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
        } catch (e) {
            return false;
        }
    }).length;

    const monthlyGrowth = totalOrders > 0 ? Math.round((thisMonthOrders / totalOrders) * 100) : 0;

    if (ordersChangeElement) {
        ordersChangeElement.textContent = `+${monthlyGrowth}% bu ay`;
        ordersChangeElement.className = monthlyGrowth > 0 ? 'stat-change positive' : 'stat-change neutral';
    }

    if (commentsChangeElement) {
        const commentGrowth = Math.round(calculatedComments / Math.max(totalOrders, 1) * 10);
        commentsChangeElement.textContent = `+${commentGrowth}% bu ay`;
        commentsChangeElement.className = commentGrowth > 0 ? 'stat-change positive' : 'stat-change neutral';
    }

    if (ratingChangeElement) {
        ratingChangeElement.textContent = `${avgRating}/5.0`;
        ratingChangeElement.className = parseFloat(avgRating) >= 4.0 ? 'stat-change positive' : 'stat-change neutral';
    }

    if (spentChangeElement) {
        const monthlySpent = orders.filter(order => {
            try {
                const orderDate = new Date(order.created_at);
                const now = new Date();
                return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
            } catch (e) {
                return false;
            }
        }).reduce((sum, order) => sum + parseFloat(order.total_price || 0), 0);

        spentChangeElement.textContent = `$${monthlySpent.toFixed(2)} bu ay`;
    }

    console.log('✅ Stats display updated successfully');
}

function updateOrderStats(orders) {
    // Ensure orders is an array
    const ordersArray = Array.isArray(orders) ? orders : [];
    console.log('📊 Updating order stats with', ordersArray.length, 'orders');

    const totalOrders = ordersArray.length;
    const pendingOrders = ordersArray.filter(order => order.status === 'pending').length;
    const processingOrders = ordersArray.filter(order => order.status === 'processing').length;
    const completedOrders = ordersArray.filter(order => order.status === 'completed').length;
    const cancelledOrders = ordersArray.filter(order => order.status === 'cancelled').length;

    console.log('📊 Order stats calculated:', {
        totalOrders,
        pendingOrders,
        processingOrders,
        completedOrders,
        cancelledOrders
    });

    // Update order stat cards
    const orderStatCards = document.querySelectorAll('.order-stat-card');
    console.log('📊 Found order stat cards:', orderStatCards.length);

    orderStatCards.forEach((card, index) => {
        const label = card.querySelector('p');
        const numberElement = card.querySelector('h3');

        if (!label || !numberElement) {
            console.log('⚠️ Missing label or number element in order stat card', index);
            return;
        }

        const labelText = label.textContent;
        console.log('📊 Processing order stat card:', labelText);

        if (labelText.includes('Toplam')) {
            numberElement.textContent = totalOrders.toString();
        } else if (labelText.includes('İşlemde')) {
            numberElement.textContent = processingOrders.toString();
        } else if (labelText.includes('Tamamlandı')) {
            numberElement.textContent = completedOrders.toString();
        } else if (labelText.includes('İptal')) {
            numberElement.textContent = cancelledOrders.toString();
        }
    });
}




function loadRecentActivities() {
    const activityList = document.querySelector('.activity-list');
    if (!activityList) return;

    // Get recent orders for activities
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    // Ensure orders is an array before using slice
    const ordersArray = Array.isArray(orders) ? orders : [];
    const recentOrders = ordersArray.slice(0, 5); // Son 5 sipariş

    const activities = recentOrders.map(order => ({
        icon: order.status === 'completed' ? 'fas fa-check' : 'fas fa-clock',
        message: `${order.status} siparişi işlemde`,
        time: new Date(order.created_at).toLocaleDateString('tr-TR')
    }));

    // Eğer sipariş yoksa varsayılan aktiviteler göster
    if (activities.length === 0) {
        activities.push(
            {
                icon: 'fas fa-info',
                message: 'Dashboard\'a hoş geldiniz',
                time: 'Bugün'
            }
        );
    }

    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-info">
                <p>${activity.message}</p>
                <span class="activity-time">${activity.time}</span>
            </div>
        </div>
    `).join('');
}

async function loadOrdersData() {
    try {
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);

        // Önce localStorage'dan al
        let orders = JSON.parse(localStorage.getItem('userOrders') || '[]');

        // Rate limiting kontrolü
        const lastOrderLoad = localStorage.getItem('last-order-load');
        const now = Date.now();

        if (!lastOrderLoad || (now - parseInt(lastOrderLoad)) >= 15000) { // 15 saniye
            localStorage.setItem('last-order-load', now.toString());

            // Backend'den güncel verileri al
            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.status === 429) {
                    console.log('⚠️ Orders API rate limited, using cached data');
                } else if (response.ok) {
                    const backendOrders = await response.json();
                    orders = backendOrders.orders || backendOrders; // Handle cases where response is directly an array

                    // localStorage'ı güncel verilerle güncelle
                    localStorage.setItem('userOrders', JSON.stringify(orders));

                    console.log('📦 Siparişler backend\'den yüklendi ve localStorage güncellendi');
                } else {
                    console.log('📦 Siparişler localStorage\'dan yüklendi (backend error)');
                }
            } catch (apiError) {
                console.log('📦 API error, localStorage fallback kullanıldı:', apiError);
            }
        } else {
            console.log('📦 Rate limited, using cached orders');
        }

        displayOrders(orders);

    } catch (error) {
        console.error('Error loading orders:', error);

        // Fallback: localStorage'dan yükle veya demo data
        let orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        
        // Eğer localStorage'da sipariş yoksa demo siparişleri ekle
        if (orders.length === 0) {
            orders = [
                {
                    id: 1,
                    platform: 'etsy',
                    product_url: 'https://www.etsy.com/listing/990762977/personalized-name-necklace-by-caitlyn',
                    comment_count: 5,
                    rating: 5,
                    custom_comment: 'Harika bir ürün! Kalitesi gerçekten çok iyi, herkese tavsiye ederim.',
                    keywords: 'kalite, hızlı, güvenilir',
                    delivery_option: '3days',
                    total_price: '61.25',
                    status: 'pending',
                    progress: 25,
                    created_at: '2025-09-21T23:43:08.575Z',
                    updated_at: '2025-09-21T23:43:08.575Z'
                },
                {
                    id: 2,
                    platform: 'fiverr',
                    product_url: 'https://www.fiverr.com/example-gig',
                    comment_count: 3,
                    rating: 5,
                    custom_comment: 'Profesyonel hizmet, çok memnun kaldım.',
                    keywords: 'profesyonel, hızlı, kaliteli',
                    delivery_option: '1day',
                    total_price: '35.00',
                    status: 'completed',
                    progress: 100,
                    created_at: '2025-09-21T23:43:08.575Z',
                    updated_at: '2025-09-21T23:43:08.575Z'
                }
            ];
            // Demo siparişleri localStorage'a kaydet
            localStorage.setItem('userOrders', JSON.stringify(orders));
            console.log('📦 Demo siparişleri yüklendi:', orders.length, 'sipariş');
        }

        displayOrders(orders);
    }
}

function displayOrders(orders) {
    // Ensure orders is an array first
    const ordersArray = Array.isArray(orders) ? orders : [];
    
    let ordersContainer = document.getElementById('orders-list');

    // Eğer container yoksa oluştur
    if (!ordersContainer) {
        const ordersSection = document.getElementById('orders');
        const ordersContainerParent = ordersSection.querySelector('.orders-container');

        if (ordersContainerParent) {
            // Mevcut empty-orders div'ini kaldır
            const emptyOrders = ordersContainerParent.querySelector('.empty-orders');
            if (emptyOrders) {
                emptyOrders.remove();
            }

            // Yeni orders-list container'ı oluştur
            ordersContainer = document.createElement('div');
            ordersContainer.id = 'orders-list';
            ordersContainer.className = 'orders-list';
            ordersContainerParent.appendChild(ordersContainer);
        } else {
            console.error('❌ Orders container parent not found');
            return;
        }
    }

    if (ordersArray.length === 0) {
        ordersContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">
                    <i class="fas fa-shopping-cart"></i>
                </div>
                <h3>Henüz sipariş yok</h3>
                <p>İlk siparişinizi oluşturmak için "Yorum & Rating Yap" bölümüne gidin</p>
                <button class="btn btn-primary" data-section="rating-maker" onclick="showSection('rating-maker')">
                    <i class="fas fa-plus"></i>
                    İlk Siparişimi Ver
                </button>
            </div>
        `;
        return;
    }

    console.log('📦 Displaying', ordersArray.length, 'orders');

    ordersContainer.innerHTML = ordersArray.map(order => `
        <div class="order-card" data-order-id="${order.id}">
            <div class="order-header">
                <div class="order-info">
                    <h4>Sipariş #${order.id}</h4>
                    <span class="platform-badge ${order.platform}">${order.platform?.toUpperCase()}</span>
                </div>
                <div class="order-status status-${order.status}">
                    ${getStatusText(order.status)}
                </div>
            </div>
            <div class="order-details">
                <div class="detail-item">
                    <span class="label">Yorum Sayısı:</span>
                    <span class="value">${order.comment_count}${order.comment_details ? ` (${order.comment_details.length} detay girildi)` : ''}</span>
                </div>
                <div class="detail-item">
                    <span class="label">Rating:</span>
                    <span class="value">${order.rating} yıldız</span>
                </div>
                <div class="detail-item">
                    <span class="label">Tutar:</span>
                    <span class="value">$${order.total_price}</span>
                </div>
                <div class="detail-item">
                    <span class="label">Tarih:</span>
                    <span class="value">${new Date(order.created_at).toLocaleDateString('tr-TR')}</span>
                </div>
                ${order.product_url ? `
                <div class="detail-item">
                    <span class="label">URL:</span>
                    <span class="value">
                        <a href="${order.product_url}" target="_blank" class="order-url">
                            ${order.product_url.substring(0, 50)}...
                        </a>
                    </span>
                </div>
                ` : ''}
            </div>
            <div class="order-progress">
                <div class="progress-info">
                    <span>İlerleme</span>
                    <span>${order.progress || 0}% Tamamlandı</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${order.progress || 0}%"></div>
                </div>
            </div>
            <div class="order-actions">
                <button class="btn btn-outline order-details-btn" data-order-id="${order.id}">
                    <i class="fas fa-eye"></i>
                    Detaylar
                </button>
                ${order.status === 'pending' ? `
                <button class="btn btn-danger order-cancel-btn" data-order-id="${order.id}">
                    <i class="fas fa-times"></i>
                    İptal Et
                </button>
                ` : ''}
            </div>
        </div>
    `).join('');

    // Mobile ve desktop event listener'ları ekle
    console.log('📋 Calling setupOrderActionListeners after displaying orders');

    try {
        // DOM'un tamamen yüklenmesini bekle
        setTimeout(() => {
            try {
                setupOrderActionListeners();
                console.log('📋 setupOrderActionListeners completed');

                // Debug: Butonları kontrol et
                const detailsButtons = document.querySelectorAll('.order-details-btn');
                console.log('🔍 Final check - Details buttons found:', detailsButtons.length);

                detailsButtons.forEach((btn, index) => {
                    const orderId = btn.getAttribute('data-order-id');
                    console.log(`🔍 Button ${index + 1}: Order ID=${orderId}, Clickable=${btn.style.pointerEvents !== 'none'}`);
                });
            } catch (setupError) {
                console.error('❌ Error setting up order action listeners:', setupError);
            }
        }, 100);
    } catch (timeoutError) {
        console.error('❌ Error setting timeout for setupOrderActionListeners:', timeoutError);
    }

    console.log('📋 displayOrders completed');
}

function setupOrderActionListeners() {
    console.log('📱 Setting up order action listeners...');

    // Wait for DOM to be ready
    setTimeout(() => {
        // Detaylar butonları için event listener'lar
        const detailsButtons = document.querySelectorAll('.order-details-btn');
        console.log('📱 Found details buttons:', detailsButtons.length);

        detailsButtons.forEach((btn, index) => {
            try {
                const orderId = btn.getAttribute('data-order-id');
                console.log(`📱 Setting up button ${index + 1} for order:`, orderId);

                if (!orderId || orderId === 'undefined' || orderId === 'null') {
                    console.error('❌ Invalid Order ID on button:', orderId);
                    return;
                }

                // Remove all existing listeners to prevent duplicates
                const newBtn = btn.cloneNode(true);
                if (btn.parentNode) {
                    btn.parentNode.replaceChild(newBtn, btn);
                } else {
                    console.error('❌ Button has no parent node');
                    return;
                }

                // Create a robust click handler with error handling
                const clickHandler = function(e) {
                    try {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('🔍 Details button clicked for order:', orderId);

                        // Validate orderId again before calling
                        if (!orderId || orderId === 'undefined' || orderId === 'null') {
                            console.error('❌ Invalid orderId at click time:', orderId);
                            showErrorToast('Geçersiz sipariş ID', '❌ Hata');
                            return;
                        }

                        // Add visual feedback
                        newBtn.style.transform = 'scale(0.95)';
                        setTimeout(() => {
                            newBtn.style.transform = 'scale(1)';
                        }, 150);

                        // Call the function with additional error handling
                        viewOrderDetails(orderId);
                    } catch (error) {
                        console.error('❌ Error in click handler:', error);
                        showErrorToast('Sipariş detayları yüklenirken hata oluştu: ' + error.message, '❌ Hata');
                    }
                };

        // Add multiple event listeners for maximum compatibility
        newBtn.addEventListener('click', clickHandler, { passive: false });
        newBtn.addEventListener('touchend', clickHandler, { passive: false });
        newBtn.addEventListener('mouseup', clickHandler, { passive: false });

        // Ensure button is interactive
        newBtn.style.cursor = 'pointer';
        newBtn.style.touchAction = 'manipulation';
        newBtn.style.userSelect = 'none';
        newBtn.style.webkitTapHighlightColor = 'transparent';
        newBtn.style.pointerEvents = 'auto';
        newBtn.style.zIndex = '10';
        newBtn.style.transition = 'transform 0.15s ease';

        // Add data attributes for debugging
        newBtn.setAttribute('data-order-id', orderId);
        newBtn.setAttribute('data-action', 'view-details');

        // Backup onclick as a last resort
        newBtn.setAttribute('onclick', `viewOrderDetails('${orderId}')`);

        console.log('✅ Enhanced details button listener added for order:', orderId);
            } catch (error) {
                console.error('❌ Error setting up details button:', error);
            }
        });

    // İptal butonları için event listener'lar
    const cancelButtons = document.querySelectorAll('.order-cancel-btn');
    console.log('📱 Found cancel buttons:', cancelButtons.length);

    cancelButtons.forEach(btn => {
        const orderId = btn.getAttribute('data-order-id');

        // Remove existing listeners if they exist
        if (window.handleOrderCancelClick) {
            btn.removeEventListener('click', handleOrderCancelClick);
        }
        if (window.handleOrderCancelTouch) {
            btn.removeEventListener('touchstart', handleOrderCancelTouch);
            btn.removeEventListener('touchend', handleOrderCancelTouch);
        }

        // Simple click handler
        const clickHandler = function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('📱 Cancel button clicked for order:', orderId);
            cancelOrder(orderId);
        };

        // Add event listeners
        btn.addEventListener('click', clickHandler, { passive: false });
        btn.addEventListener('touchend', clickHandler, { passive: false });

        // Mobil için CSS
        btn.style.cursor = 'pointer';
        btn.style.touchAction = 'manipulation';
        btn.style.userSelect = 'none';
        btn.style.webkitTapHighlightColor = 'transparent';
        btn.style.pointerEvents = 'auto';
        btn.style.zIndex = '10';

        // Backup onclick
        btn.setAttribute('onclick', `cancelOrder('${orderId}')`);

        console.log('✅ Cancel button listener added for order:', orderId);
    });
    }, 100); // setTimeout kapatması
}

// Legacy event handlers for compatibility
function handleOrderCancelClick(e) {
    e.preventDefault();
    const orderId = this.getAttribute('data-order-id');
    console.log('📱 Cancel button clicked for order:', orderId);
    cancelOrder(orderId);
}

function handleOrderCancelTouch(e) {
    e.preventDefault();
    const orderId = this.getAttribute('data-order-id');
    console.log('📱 Cancel button touched for order:', orderId);
    cancelOrder(orderId);
}

// Event handlers for order details
function handleOrderDetailsClick(e) {
    e.preventDefault();
    e.stopPropagation();
    const orderId = this.getAttribute('data-order-id');
    console.log('📱 Details button clicked for order:', orderId);

    if (orderId) {
        viewOrderDetails(orderId);
    }
}

function handleOrderDetailsTouch(e) {
    e.preventDefault();
    e.stopPropagation();
    const orderId = this.getAttribute('data-order-id');
    console.log('📱 Details button touched for order:', orderId);

    if (orderId) {
        viewOrderDetails(orderId);
    }
}

function removePhoto(photoId) {
    console.log('📷 Removing photo:', photoId);

    const photoElement = document.querySelector(`[data-photo-id="${photoId}"]`);
    if (photoElement) {
        photoElement.remove();
    }

    // Update uploaded photos array if it exists
    if (window.uploadedPhotos) {
        window.uploadedPhotos = window.uploadedPhotos.filter(photo => photo.id !== photoId);
    }
}

function normalizeOrderData(order) {
    return {
        id: order.id || 'N/A',
        platform: order.platform?.toLowerCase() || (order.platformName ? order.platformName.toLowerCase() : 'na'),
        status: order.status?.toLowerCase() || 'pending',
        progress: parseInt(order.progress) || 0,
        total_price: parseFloat(order.total_price || order.totalPrice || 0).toFixed(2),
        comment_count: parseInt(order.comment_count || order.commentCount || 0),
        rating: parseInt(order.rating || 5),
        created_at: order.created_at || order.createdAt || new Date().toISOString(),
        delivery_option: order.delivery_option?.toLowerCase() || order.deliveryOption?.toLowerCase() || '3days',
        product_url: order.product_url || order.productUrl || null,
        custom_comment: order.custom_comment || order.customComment || null,
        keywords: order.keywords || null,
        comment_details: order.comment_details || order.comments || [],
        orderNumber: order.orderNumber,
        trackingNumber: order.trackingNumber,
        shippingStatus: order.shippingStatus,
        shippingNotes: order.shippingNotes
    };
}

async function viewOrderDetails(orderId) {
    console.log('🔍 ===== VIEW ORDER DETAILS CALLED =====');
    console.log('📋 Viewing order details for:', orderId);
    console.log('📋 Function called at:', new Date().toISOString());

    // Validate orderId
    if (!orderId || orderId === 'undefined' || orderId === 'null') {
        console.error('❌ Invalid Order ID:', orderId);
        showErrorToast('Geçersiz sipariş ID', '❌ Hata');
        return;
    }

    // Prevent multiple modal instances
    const existingModal = document.getElementById('orderDetailsModal');
    if (existingModal) {
        console.log('🔄 Closing existing modal before opening new one');
        existingModal.remove();
    }

    try {
        // Backend'den güncel sipariş bilgilerini al
        let order = null;

        try {
            const token = localStorage.getItem(CONFIG.TOKEN_KEY);

            if (!token) {
                throw new Error('Authentication token not found');
            }

            // Try to get orders from user endpoint first
            const userResponse = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (userResponse.ok) {
                const userOrders = await userResponse.json();
                const orders = Array.isArray(userOrders) ? userOrders : (userOrders.orders || []);
                order = orders.find(o => String(o.id) === String(orderId));

                if (order) {
                    console.log('📦 Order found from user endpoint:', order.id);
                }
            }

            // If not found, try admin endpoint as fallback
            if (!order) {
                const adminResponse = await fetch(`/api/admin/orders`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (adminResponse.ok) {
                    const adminData = await adminResponse.json();
                    const adminOrders = adminData.orders || [];
                    order = adminOrders.find(o => String(o.id) === String(orderId));

                    if (order) {
                        console.log('📦 Order found from admin endpoint:', order.id);
                    }
                }
            }

        } catch (apiError) {
            console.log('📦 API error, falling back to localStorage:', apiError.message);
        }

        // Eğer backend'den alınamazsa localStorage'dan al
        if (!order) {
            const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            order = orders.find(o => String(o.id) === String(orderId));

            if (order) {
                console.log('📦 Order found from localStorage:', order.id);
            }
        }

        if (!order) {
            console.error('❌ Order not found:', orderId);
            showErrorToast('Sipariş bulunamadı. Sayfa yenilenerek tekrar deneyin.', '🔍 Sipariş Bulunamadı');
            return;
        }

        const normalizedOrder = normalizeOrderData(order);

        console.log('📋 Order data loaded:', normalizedOrder.id);

        // Modal HTML'i oluştur
        const modalHTML = `
            <div class="order-details-modal-overlay" id="orderDetailsModal">
                <div class="order-details-modal" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3>📦 Sipariş Detayları - #${normalizedOrder.id}</h3>
                        <button class="modal-close" type="button">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>

                    <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
                        <!-- Sipariş Bilgileri -->
                        <h4>📋 Genel Bilgiler</h4>
                        <div class="info-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                            <div class="info-item">
                                <label>Platform:</label>
                                <span class="platform-badge ${normalizedOrder.platform}">${normalizedOrder.platform.toUpperCase()}</span>
                            </div>
                            <div class="info-item">
                                <label>Durum:</label>
                                <span class="status-badge ${normalizedOrder.status}">${getStatusText(normalizedOrder.status)}</span>
                            </div>
                            <div class="info-item">
                                <label>İlerleme:</label>
                                <span>${normalizedOrder.progress}% Tamamlandı</span>
                            </div>
                            <div class="info-item">
                                <label>Toplam Tutar:</label>
                                <span style="color: #00d4aa; font-weight: 600;">$${normalizedOrder.total_price}</span>
                            </div>
                            <div class="info-item">
                                <label>Yorum Sayısı:</label>
                                <span>${normalizedOrder.comment_count}</span>
                            </div>
                            <div class="info-item">
                                <label>Rating:</label>
                                <span>${'★'.repeat(normalizedOrder.rating)}</span>
                            </div>
                            <div class="info-item">
                                <label>Tarih:</label>
                                <span>${new Date(normalizedOrder.created_at).toLocaleDateString('tr-TR')}</span>
                            </div>
                            <div class="info-item">
                                <label>Teslimat:</label>
                                <span>${getDeliveryText(normalizedOrder.delivery_option)}</span>
                            </div>
                        </div>

                        <!-- Ürün URL -->
                        ${normalizedOrder.product_url ? `
                        <div class="product-url-section" style="margin-bottom: 1.5rem;">
                            <h4>🔗 Ürün URL'si</h4>
                            <div class="url-container" style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px; word-break: break-all;">
                                <a href="${normalizedOrder.product_url}" target="_blank" style="color: #00d4aa; text-decoration: none;">
                                    ${normalizedOrder.product_url}
                                    <i class="fas fa-external-link-alt" style="margin-left: 0.5rem; font-size: 0.8rem;"></i>
                                </a>
                            </div>
                        </div>
                        ` : ''}

                        <!-- Özel Yorum -->
                        ${normalizedOrder.custom_comment ? `
                        <div class="custom-comment-section" style="margin-bottom: 1.5rem;">
                            <h4>💬 Özel Yorum</h4>
                            <div class="comment-text" style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px; border-left: 3px solid #00d4aa;">
                                ${normalizedOrder.custom_comment}
                            </div>
                        </div>
                        ` : ''}

                        <!-- Anahtar Kelimeler -->
                        ${normalizedOrder.keywords ? `
                        <div class="keywords-section" style="margin-bottom: 1.5rem;">
                            <h4>🔍 Anahtar Kelimeler</h4>
                            <div class="keywords-container" style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                                ${normalizedOrder.keywords.split(',').map(keyword => `
                                    <span class="keyword-tag" style="background: rgba(0, 212, 170, 0.2); color: #00d4aa; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.875rem;">
                                        ${keyword.trim()}
                                    </span>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        <!-- Yorum Detayları -->
                        <div class="comment-details-section" style="margin-bottom: 1.5rem;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                                <h4>📝 Yorum Detayları</h4>
                                <span class="comment-status" style="padding: 0.25rem 0.75rem; background: rgba(0, 212, 170, 0.2); color: #00d4aa; border-radius: 20px; font-size: 0.875rem;">
                                    ${normalizedOrder.comment_details.length} / ${normalizedOrder.comment_count} Detay Girildi
                                </span>
                            </div>

                            <div class="comment-details-list" style="max-height: 300px; overflow-y: auto;">
                                ${(normalizedOrder.comment_details && normalizedOrder.comment_details.length > 0) ?
                                    normalizedOrder.comment_details.map((detail, index) => {
                                        let parsedDetail = detail;
                                        // Eğer detail string ise JSON parse et
                                        if (typeof detail === 'string') {
                                            try {
                                                parsedDetail = JSON.parse(detail);
                                            } catch (e) {
                                                parsedDetail = { comment: detail, rating: 5 };
                                            }
                                        }

                                        return `
                                            <div class="comment-detail-item" style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; border-left: 3px solid #00d4aa;">
                                                <div class="comment-detail-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                                    <span style="color: #00d4aa; font-weight: 600;">Yorum #${index + 1}</span>
                                                    <span class="detail-rating" style="color: #ffc107;">${'★'.repeat(parsedDetail.rating || 5)}</span>
                                                </div>
                                                <div class="comment-detail-text" style="color: #ffffff; line-height: 1.5; margin-bottom: 0.5rem;">
                                                    ${parsedDetail.comment || parsedDetail.text || 'Yorum metni girilmemiş'}
                                                </div>
                                                <div class="comment-detail-meta" style="font-size: 0.875rem; color: #a0a0a0;">
                                                    ${parsedDetail.author || 'AI Generated'} - ${parsedDetail.created_at ? new Date(parsedDetail.created_at).toLocaleDateString('tr-TR') : 'Şimdi'}
                                                </div>
                                            </div>
                                        `;
                                    }).join('') :
                                    `<div class="no-comment-details" style="text-align: center; padding: 2rem; color: #a0a0a0;">
                                        <i class="fas fa-comment-slash" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                                        <p>Henüz yorum detayı girilmemiş</p>
                                        <small>Admin panel üzerinden yorum detayları eklenebilir</small>
                                    </div>`
                                }
                            </div>
                        </div>

                        <!-- İlerleme Çubuğu -->
                        <div class="progress-section">
                            <h4><i class="fas fa-chart-line"></i> İlerleme Durumu</h4>
                            <div class="progress-container">
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${normalizedOrder.progress}%"></div>
                                </div>
                                <span class="progress-text">${normalizedOrder.progress}% Tamamlandı</span>
                            </div>
                        </div>
                    </div>

                    <div class="modal-footer">
                        <button class="btn btn-outline modal-close-btn" type="button" style="touch-action: manipulation; -webkit-tap-highlight-color: transparent;">
                            <i class="fas fa-times"></i>
                            Kapat
                        </button>
                        ${normalizedOrder.status === 'pending' ? `
                        <button class="btn btn-danger modal-cancel-btn" type="button" data-order-id="${normalizedOrder.id}">
                            <i class="fas fa-times-circle"></i>
                            Siparişi İptal Et
                        </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;

        // Modal'ı sayfaya ekle
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Modal event listener'larını hemen ekle - setTimeout kaldırıldı
        const newModal = document.getElementById('orderDetailsModal');
        if (newModal) {
            // Modal pozisyonunu hemen ayarla
            newModal.style.position = 'fixed';
            newModal.style.top = '0';
            newModal.style.left = '0';
            newModal.style.right = '0';
            newModal.style.bottom = '0';
            newModal.style.zIndex = '999999';
            newModal.style.display = 'flex';
            newModal.style.alignItems = 'center';
            newModal.style.justifyContent = 'center';
            newModal.style.padding = '1rem';
            
            // Event listener'ları hemen ekle
            setupModalEventListeners();
        }

    } catch (error) {
        console.error('❌ Error viewing order details:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu!', 'error');
    }
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        // Modal'ı anında DOM'dan kaldır
        modal.remove();
        
        // ESC event listener'ı temizle
        if (window.handleModalEscapeKey) {
            document.removeEventListener('keydown', window.handleModalEscapeKey);
            window.handleModalEscapeKey = null;
        }
    }

    // Hızlı section kontrolü
    if (currentSection !== 'orders') {
        currentSection = 'orders';
        const ordersSection = document.getElementById('orders');
        if (ordersSection) {
            // Tek seferde tüm section'ları güncelle
            document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
            ordersSection.classList.add('active');
        }

        // Navigation'ı hızlı güncelle
        const ordersNavItem = document.querySelector('[data-section="orders"]');
        if (ordersNavItem) {
            document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
            ordersNavItem.classList.add('active');
        }

        // Mobile navigation'ı hızlı güncelle
        const mobileOrdersNavItem = document.querySelector('.mobile-nav-item[data-section="orders"]');
        if (mobileOrdersNavItem) {
            document.querySelectorAll('.mobile-nav-item').forEach(item => item.classList.remove('active'));
            mobileOrdersNavItem.classList.add('active');
        }
    }

    console.log('⚡ Modal hızlı kapatıldı ve siparişler sayfasında kalındı');
}

function setupModalEventListeners() {
    console.log('🔧 Modal event listener\'ları kuruluyor...');

    const modal = document.getElementById('orderDetailsModal');
    if (!modal) {
        console.error('❌ Modal bulunamadı');
        return;
    }

    // Hızlı kapatma fonksiyonu - async işlem yok
    const quickCloseModal = function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        // Modal'ı anında DOM'dan kaldır
        if (modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
        
        // ESC event listener'ı temizle
        if (window.handleModalEscapeKey) {
            document.removeEventListener('keydown', window.handleModalEscapeKey);
            window.handleModalEscapeKey = null;
        }
        
        // Section kontrolü (hızlı)
        if (currentSection !== 'orders') {
            currentSection = 'orders';
            const ordersSection = document.getElementById('orders');
            if (ordersSection) {
                document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
                ordersSection.classList.add('active');
            }
        }
        
        console.log('⚡ Modal hızlı kapatıldı');
    };

    // Overlay tıklama ile kapatma - tek listener
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            quickCloseModal(e);
        }
    }, { once: false, passive: false });

    // X butonu ile kapatma - tek listener, tüm event türleri
    const closeButton = modal.querySelector('.modal-close');
    if (closeButton) {
        // Tek event listener ile tüm durumları handle et
        closeButton.addEventListener('click', quickCloseModal, { passive: false });
        
        // Touch için ayrı listener
        closeButton.addEventListener('touchstart', function(e) {
            e.preventDefault();
            // Touch start'ta feedback ver
            closeButton.style.transform = 'scale(0.95)';
        }, { passive: false });
        
        closeButton.addEventListener('touchend', function(e) {
            e.preventDefault();
            closeButton.style.transform = 'scale(1)';
            quickCloseModal(e);
        }, { passive: false });

        console.log('✅ X butonu hızlı event listener\'ı eklendi');
    }

    // Kapat butonu ile kapatma - tek listener
    const closeFooterBtn = modal.querySelector('.modal-close-btn');
    if (closeFooterBtn) {
        closeFooterBtn.addEventListener('click', quickCloseModal, { passive: false });
        
        // Touch feedback
        closeFooterBtn.addEventListener('touchstart', function(e) {
            e.preventDefault();
            closeFooterBtn.style.transform = 'scale(0.98)';
        }, { passive: false });
        
        closeFooterBtn.addEventListener('touchend', function(e) {
            e.preventDefault();
            closeFooterBtn.style.transform = 'scale(1)';
            quickCloseModal(e);
        }, { passive: false });

        console.log('✅ Kapat butonu hızlı event listener\'ı eklendi');
    }

    // İptal butonu - optimize edilmiş
    const cancelBtn = modal.querySelector('.modal-cancel-btn');
    if (cancelBtn) {
        const orderId = cancelBtn.getAttribute('data-order-id');
        cancelBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            if (confirm('Bu siparişi iptal etmek istediğinizden emin misiniz?')) {
                // Modal'ı hemen kapat
                quickCloseModal(e);
                
                // Cancel işlemini async yap
                setTimeout(() => {
                    cancelOrder(orderId);
                    if (currentSection === 'orders') {
                        loadOrdersData();
                    }
                }, 100);
            }
        }, { passive: false });

        console.log('✅ İptal butonu optimize edilmiş event listener\'ı eklendi');
    }

    // ESC tuşu ile kapatma - optimize edilmiş
    const handleEscapeKey = function(e) {
        if (e.key === 'Escape') {
            quickCloseModal(e);
        }
    };

    document.addEventListener('keydown', handleEscapeKey, { passive: false });
    window.handleModalEscapeKey = handleEscapeKey;

    console.log('✅ Tüm modal event listener\'ları hızlı kuruldu');
}

function cancelOrderFromModal(orderId) {
    if (confirm('Bu siparişi iptal etmek istediğinizden emin misiniz?')) {
        cancelOrder(orderId);
        closeOrderDetailsModal();

        // Ensure we stay on orders page after cancellation
        setTimeout(() => {
            if (currentSection !== 'orders') {
                currentSection = 'orders';
                showSection('orders');

                // Update navigation
                const ordersNavItem = document.querySelector('[data-section="orders"]');
                if (ordersNavItem) {
                    const allNavItems = document.querySelectorAll('.nav-item');
                    allNavItems.forEach(item => item.classList.remove('active'));
                    ordersNavItem.classList.add('active');
                }
            }

            // Refresh orders list
            loadOrdersData();
        }, 100);
    }
}

function cancelOrder(orderId) {
    if (confirm('Bu siparişi iptal etmek istediğinizden emin misiniz?')) {
        console.log('❌ Cancelling order:', orderId);
        showAlert(`Sipariş #${orderId} iptal ediliyor...`, 'warning');
        // TODO: Implement order cancellation
    }
}

function getStatusText(status) {
    const statusTexts = {
        pending: 'Beklemede',
        processing: 'İşleniyor',
        completed: 'Tamamlandı',
        cancelled: 'İptal edildi'
    };

    return statusTexts[status] || status;
}

function getDeliveryText(deliveryOption) {
    if (!deliveryOption) return 'Standart';
    switch (deliveryOption.toLowerCase()) {
        case '24hours':
        case '24h':
            return 'Express (24 Saat)';
        case '3days':
            return 'Standart (1-3 Gün)';
        default:
            return 'Standart';
    }
}

async function loadProfileData() {
    try {
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);
        const response = await fetch(`${CONFIG.API_BASE_URL}/users/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const { user } = await response.json();
            populateProfileForm(user);
        }

    } catch (error) {
        console.error('Error loading profile data:', error);
    }
}

function populateProfileForm(user) {
    // Populate profile form fields
    const fields = ['first_name', 'last_name', 'email', 'phone'];

    fields.forEach(field => {
        const input = document.getElementById(`profile-${field}`);
        if (input && user[field]) {
            input.value = user[field];
        }
    });
}

// Chat Widget Functions
function toggleChat() {
    const chatWidget = document.querySelector('.live-chat-widget');
    const chatWindow = chatWidget ? chatWidget.querySelector('.chat-window') : null;

    if (chatWindow) {
        const isVisible = chatWindow.style.display === 'flex';
        chatWindow.style.display = isVisible ? 'none' : 'flex';
        console.log('💬 Chat window toggled:', !isVisible);
    } else {
        console.log('💬 Chat widget not found, creating...');
        createChatWidget();
    }
}

function createChatWidget() {
    const chatHTML = `
        <div class="live-chat-widget">
            <div class="chat-window" style="display: none;">
                <div class="chat-header">
                    <div>
                        <h4>Canlı Destek</h4>
                        <div class="chat-status">Online</div>
                    </div>
                    <button class="chat-close" onclick="toggleChat()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="chat-messages" id="chatMessages">
                    <div class="chat-message support">
                        Merhaba! Size nasıl yardımcı olabilirim?
                    </div>
                </div>
                <div class="chat-input-area">
                    <input type="text" class="chat-input" placeholder="Mesajınızı yazın..."
                           onkeypress="handleChatKeyPress(event)" id="chatInput">
                    <button class="chat-send" onclick="sendChatMessage()">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </div>
            <button class="chat-button" onclick="toggleChat()">
                <i class="fas fa-comment"></i>
            </button>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', chatHTML);
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');

    if (input && messages && input.value.trim()) {
        const messageHTML = `
            <div class="chat-message user">
                ${input.value.trim()}
            </div>
            <div class="chat-message support">
                Mesajınız alındı. En kısa sürede dönüş yapılacak.
            </div>
        `;

        messages.insertAdjacentHTML('beforeend', messageHTML);
        input.value = '';
        messages.scrollTop = messages.scrollHeight;
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

// Support related functions
function openNewTicket() {
    console.log('🎫 Yeni ticket oluşturma modalı açılıyor...');

    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'flex';
        console.log('📝 Support modal açıldı');

        // Form'u temizle
        clearSupportForm();
    } else {
        console.error('❌ Support modal bulunamadı');
        showErrorToast('Destek formu yüklenemedi. Sayfayı yenileyin.', '❌ Modal Hatası');
    }
}

function closeSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'none';
        console.log('📝 Support modal kapatıldı');
    }
}

function submitSupportRequest() {
    console.log('📝 Support request gönderiliyor...');

    const subject = document.getElementById('supportSubject')?.value?.trim();
    const category = document.getElementById('supportCategory')?.value;
    const priority = document.getElementById('supportPriority')?.value;
    const message = document.getElementById('supportMessage')?.value?.trim();

    // Validation
    if (!subject) {
        showWarningToast('Lütfen konu başlığını girin', '⚠️ Eksik Bilgi');
        return;
    }

    if (!category) {
        showWarningToast('Lütfen kategori seçin', '⚠️ Eksik Bilgi');
        return;
    }

    if (!message) {
        showWarningToast('Lütfen mesajınızı yazın', '⚠️ Eksik Bilgi');
        return;
    }

    if (message.length < 10) {
        showWarningToast('Mesajınız en az 10 karakter olmalıdır', '⚠️ Kısa Mesaj');
        return;
    }

    // Kullanıcı bilgilerini al
    const userData = JSON.parse(localStorage.getItem(CONFIG.USER_KEY) || '{}');
    const userName = userData.first_name && userData.last_name ?
        `${userData.first_name} ${userData.last_name}` :
        userData.fullName || 'Bilinmeyen Kullanıcı';

    // Ticket oluştur
    const ticket = {
        id: 'ticket-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        user: userName,
        userEmail: userData.email || 'email@bulunamadı.com',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: userData.id || 'user-' + Date.now()
    };

    console.log('🎫 Ticket oluşturuluyor:', ticket);

    try {
        // LocalStorage'a kaydet
        const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        tickets.unshift(ticket);
        localStorage.setItem('supportTickets', JSON.stringify(tickets));

        // Admin panel senkronizasyonu için sinyal gönder
        localStorage.setItem('admin-ticket-sync', JSON.stringify({
            action: 'ticket-created',
            ticket: ticket,
            timestamp: Date.now()
        }));

        // Dashboard bildirim sistemi için de ekle
        addDashboardNotification({
            type: 'info',
            title: '🎫 Destek Talebi Oluşturuldu',
            message: `"${subject}" konulu destek talebiniz oluşturuldu. Ticket ID: ${ticket.id}`,
            timestamp: new Date().toISOString(),
            read: false
        });

        console.log('✅ Ticket başarıyla oluşturuldu:', ticket.id);

        // Başarı mesajı
        showSuccessToast(`Destek talebiniz oluşturuldu! Ticket ID: ${ticket.id}`, '🎫 Ticket Oluşturuldu');

        // Detaylı bilgi toast'ı
        setTimeout(() => {
            showInfoToast('Destek ekibimiz en kısa sürede size dönüş yapacak', 'ℹ️ Bilgilendirme');
        }, 2000);

        // Modal'ı kapat ve formu temizle
        closeSupportModal();
        clearSupportForm();

        // Support section'ı güncelle
        loadSupportData();

    } catch (error) {
        console.error('❌ Ticket oluşturma hatası:', error);
        showErrorToast('Destek talebi oluşturulurken hata oluştu. Lütfen tekrar deneyin.', '❌ Sistem Hatası');
    }
}

function clearSupportForm() {
    const supportSubject = document.getElementById('supportSubject');
    const supportCategory = document.getElementById('supportCategory');
    const supportPriority = document.getElementById('supportPriority');
    const supportMessage = document.getElementById('supportMessage');

    if (supportSubject) supportSubject.value = '';
    if (supportCategory) supportCategory.value = '';
    if (supportPriority) supportPriority.value = 'medium';
    if (supportMessage) supportMessage.value = '';

    console.log('🧹 Support form temizlendi');
}

// Support data loading function
function loadSupportData() {
    console.log('📋 Support verileri yükleniyor...');

    try {
        const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        const ticketsContainer = document.querySelector('.tickets-container');

        if (!ticketsContainer) {
            console.log('⚠️ Tickets container bulunamadı');
            return;
        }

        if (tickets.length === 0) {
            ticketsContainer.innerHTML = `
                <div class="empty-tickets">
                    <div class="empty-icon">
                        <i class="fas fa-ticket-alt"></i>
                    </div>
                    <h3>Henüz destek talebiniz yok</h3>
                    <p>Bir sorunuz olduğunda buradan bizimle iletişime geçebilirsiniz.</p>
                    <button class="btn btn-primary" onclick="openNewTicket()">
                        <i class="fas fa-plus"></i>
                        İlk Ticket'ınızı Oluşturun
                    </button>
                </div>
            `;
            return;
        }

        // Tickets listesini göster
        const ticketsHTML = tickets.map(ticket => {
            const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            const statusClass = {
                'open': 'status-open',
                'in-progress': 'status-processing',
                'resolved': 'status-completed',
                'closed': 'status-cancelled'
            }[ticket.status] || 'status-open';

            const statusText = {
                'open': 'Açık',
                'in-progress': 'İşlemde',
                'resolved': 'Çözüldü',
                'closed': 'Kapatıldı'
            }[ticket.status] || 'Açık';

            const priorityClass = {
                'low': 'priority-low',
                'medium': 'priority-medium',
                'high': 'priority-high',
                'urgent': 'priority-urgent'
            }[ticket.priority] || 'priority-medium';

            const priorityText = {
                'low': 'Düşük',
                'medium': 'Orta',
                'high': 'Yüksek',
                'urgent': 'Acil'
            }[ticket.priority] || 'Orta';

            const categoryText = {
                'technical': 'Teknik Sorun',
                'billing': 'Fatura/Ödeme',
                'order': 'Sipariş Sorunu',
                'account': 'Hesap Ayarları',
                'general': 'Genel Sorular'
            }[ticket.category] || ticket.category;

            return `
                <div class="ticket-card">
                    <div class="ticket-header">
                        <div class="ticket-info">
                            <h4>🎫 ${ticket.subject}</h4>
                            <div class="ticket-meta">
                                <span class="ticket-id">ID: ${ticket.id}</span>
                                <span class="ticket-category">${categoryText}</span>
                                <span class="ticket-priority ${priorityClass}">${priorityText}</span>
                            </div>
                        </div>
                        <div class="ticket-status">
                            <span class="status-badge ${statusClass}">${statusText}</span>
                        </div>
                    </div>
                    <div class="ticket-content">
                        <p class="ticket-message">${ticket.message.length > 150 ? ticket.message.substring(0, 150) + '...' : ticket.message}</p>
                    </div>
                    <div class="ticket-footer">
                        <div class="ticket-date">
                            <i class="fas fa-calendar"></i>
                            ${createdDate}
                        </div>
                        <div class="ticket-actions">
                            <button class="btn btn-outline btn-small" onclick="viewTicketDetails('${ticket.id}')">
                                <i class="fas fa-eye"></i>
                                Detaylar
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        ticketsContainer.innerHTML = `
            <div class="section-header">
                    <div>
                        <h2>Destek Merkezi</h2>
                        <p class="section-subtitle">Size yardımcı olmak için buradayız</p>
                    </div>
                    <button class="btn btn-primary header-ticket-btn" onclick="openNewTicket()">
                        <i class="fas fa-plus"></i>
                        Yeni Ticket Oluştur
                    </button>
                </div>
            <div class="tickets-header">
                <h3>Destek Biletleriniz (${tickets.length})</h3>
                <div class="tickets-stats">
                    <span class="stat-badge">
                        <span class="stat-number">${tickets.filter(t => t.status === 'open').length}</span>
                        <span class="stat-label">Açık</span>
                    </span>
                    <span class="stat-badge">
                        <span class="stat-number">${tickets.filter(t => t.status === 'resolved').length}</span>
                        <span class="stat-label">Çözüldü</span>
                    </span>
                </div>
            </div>
            <div class="tickets-list">
                ${ticketsHTML}
            </div>
        `;

        console.log('✅ Support verileri başarıyla yüklendi:', tickets.length, 'ticket');

    } catch (error) {
        console.error('❌ Support verileri yükleme hatası:', error);
        const ticketsContainer = document.querySelector('.tickets-container');
        if (ticketsContainer) {
            ticketsContainer.innerHTML = `
                <div class="error-tickets">
                    <div class="error-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <h3>Veriler yüklenemedi</h3>
                    <p>Destek talepleri yüklenirken hata oluştu.</p>
                    <button class="btn btn-primary" onclick="loadSupportData()">
                        <i class="fas fa-refresh"></i>
                        Tekrar Dene
                    </button>
                </div>
            `;
        }
    }
}

function viewTicketDetails(ticketId) {
    console.log('👁️ Ticket detayları görüntüleniyor:', ticketId);

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticket = tickets.find(t => t.id === ticketId);

    if (!ticket) {
        showErrorToast('Ticket bulunamadı', '❌ Hata');
        return;
    }

    // Ticket detay modalı açılabilir veya başka bir sayfa navigasyonu yapılabilir
    showInfoToast(`Ticket detayları: ${ticket.subject}`, '🎫 Ticket Detayları');
}

// Modern Toast Notification System
function showAlert(message, type = 'info', title = null, duration = 5000) {
    console.log('🔔 Showing alert:', type, title, message);

    // Create toast container if it doesn't exist
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = createToastContainer();
        console.log('📱 Toast container created');
    }

    // Determine title and icon based on type
    const toastConfig = {
        success: {
            title: title || '✅ Başarılı',
            icon: 'fas fa-check-circle'
        },
        error: {
            title: title || '❌ Hata',
            icon: 'fas fa-exclamation-triangle'
        },
        warning: {
            title: title || '⚠️ Uyarı',
            icon: 'fas fa-exclamation-circle'
        },
        info: {
            title: title || 'ℹ️ Bilgi',
            icon: 'fas fa-info-circle'
        },
        loading: {
            title: title || '🔄 Yükleniyor',
            icon: 'fas fa-spinner fa-spin'
        }
    };

    const config = toastConfig[type] || toastConfig.info;
    const toastId = 'toast-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);

    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: relative;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : type === 'warning' ? '#ffc107' : type === 'info' ? '#17a2b8' : '#6c757d'};
        color: white;
        padding: 1rem;
        border-radius: 8px;
        margin-bottom: 0.5rem;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideInRight 0.3s ease-out;
        max-width: 400px;
        word-wrap: break-word;
    `;

    // Special class for order creation
    if (message.includes('Sipariş başarıyla oluşturuldu')) {
        toast.classList.add('toast-order-created');
    }

    // Special class for loading states
    if (type === 'loading' || message.includes('gönderiliyor') || message.includes('yükleniyor')) {
        toast.classList.add('toast-loading');
        duration = 0; // Don't auto-dismiss loading toasts
    }

    toast.innerHTML = `
        <div class="toast-icon" style="font-size: 1.2rem; flex-shrink: 0;">
            <i class="${config.icon}"></i>
        </div>
        <div class="toast-content" style="flex: 1;">
            <div class="toast-title" style="font-weight: 600; font-size: 0.9rem; margin-bottom: 0.25rem;">${config.title}</div>
            <div class="toast-message" style="font-size: 0.85rem; opacity: 0.9; line-height: 1.4;">${message}</div>
        </div>
        <button class="toast-close" onclick="removeToast('${toastId}')" style="background: none; border: none; color: white; cursor: pointer; font-size: 1.1rem; padding: 0.25rem; opacity: 0.8; flex-shrink: 0;">
            <i class="fas fa-times"></i>
        </button>
        ${duration > 0 ? '<div class="toast-progress" style="position: absolute; bottom: 0; left: 0; height: 3px; background: rgba(255,255,255,0.3); animation: progressBar ' + duration + 'ms linear;"></div>' : ''}
    `;

    toastContainer.appendChild(toast);
    console.log('🔔 Toast added to container');

    // Auto remove after specified duration
    if (duration > 0) {
        setTimeout(() => {
            removeToast(toastId);
        }, duration);
    }

    // Return toast ID for manual removal
    return toastId;
}

function removeToast(toastId) {
    console.log('🗑️ Removing toast:', toastId);
    const toast = document.getElementById(toastId);
    if (toast) {
        toast.classList.add('removing');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
                console.log('🗑️ Toast removed:', toastId);
            }
        }, 300);
    }
}

function createToastContainer() {
    // Remove existing container if any
    const existingContainer = document.getElementById('toast-container');
    if (existingContainer) {
        existingContainer.remove();
    }

    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        pointer-events: none;
        max-width: 400px;
    `;

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes progressBar {
            from { width: 100%; }
            to { width: 0%; }
        }

        .toast {
            pointer-events: auto;
        }

        .toast.removing {
            animation: slideOutRight 0.3s ease-out forwards;
        }

        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;

    if (!document.getElementById('toast-styles')) {
        style.id = 'toast-styles';
        document.head.appendChild(style);
    }

    document.body.appendChild(container);
    console.log('📱 Toast container created and styled');
    return container;
}

// Enhanced alert variants
function showSuccessToast(message, title = null) {
    return showAlert(message, 'success', title);
}

function showErrorToast(message, title = null) {
    return showAlert(message, 'error', title);
}

function showWarningToast(message, title = null) {
    return showAlert(message, 'warning', title);
}

function showInfoToast(message, title = null) {
    return showAlert(message, 'info', title);
}

function showLoadingToast(message, title = null) {
    return showAlert(message, 'loading', title, 0);
}

function createAlertContainer() {
    // Fallback for backward compatibility
    return createToastContainer();
}

// Order Details Modal'ı ekran ortasında konumlandır
function positionOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.style.position = 'fixed';
        modal.style.top = '0';
        modal.style.left = '0';
        modal.style.right = '0';
        modal.style.bottom = '0';
        modal.style.width = '100vw';
        modal.style.height = '100vh';
        modal.style.zIndex = '999999';
        modal.style.overflow = 'auto';
        modal.style.display = 'flex';
        modal.style.alignItems = 'center';
        modal.style.justifyContent = 'center';
        modal.style.padding = '1rem';
        modal.style.boxSizing = 'border-box';

        const modalContent = modal.querySelector('.order-details-modal');
        if (modalContent) {
            modalContent.style.margin = 'auto';
            modalContent.style.transform = 'none';
            modalContent.style.position = 'relative';
            modalContent.style.maxHeight = '85vh';
            modalContent.style.overflowY = 'auto';
        }
    }
}

function getCommentDetailsHTML(order) {
    const normalizedOrder = normalizeOrderData(order); // Use normalized data

    const commentCount = normalizedOrder.comment_count || 0;

    if (commentCount === 0) {
        return `
            <div class="comment-details-section">
                <h4><i class="fas fa-comments"></i> Yorum Detayları</h4>
                <div class="no-comments-info" style="text-align: center; padding: 1rem;">
                    <p style="color: #a0a0a0;">
                        Bu sipariş için yorum sayısı belirtilmemiş.
                    </p>
                </div>
            </div>
        `;
    }

    // Admin panel tarafından girilen yorum detayları - backend'den al
    let commentDetails = normalizedOrder.comment_details || [];

    const filledComments = Array.isArray(commentDetails) ? commentDetails.length : 0;

    console.log(`📝 Sipariş ${normalizedOrder.id} için comment details:`, commentDetails, 'Filled:', filledComments, 'Total:', commentCount);

    if (filledComments === 0) {
        return `
            <div class="comment-details-section">
                <h4><i class="fas fa-comments"></i> Yorum Detayları (0/${commentCount})</h4>
                <div class="comment-status-info" style="background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.3); border-radius: 8px; padding: 1rem; text-align: center;">
                    <i class="fas fa-clock" style="color: #ffc107; font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                    <p style="color: #ffffff; margin: 0;">
                        ${commentCount} yorum için detaylar henüz girilmedi.
                    </p>
                    <small style="color: #a0a0a0;">Admin panel üzerinden yorum detayları girilecek</small>
                </div>
            </div>
        `;
    }

    // Yorum detayları varsa göster
    let commentsHTML = '';
    commentDetails.forEach((detail, index) => {
        let parsedDetail = detail;
        // Eğer detail string ise JSON parse et
        if (typeof detail === 'string') {
            try {
                parsedDetail = JSON.parse(detail);
            } catch (e) {
                parsedDetail = { comment: detail, rating: 5 };
            }
        }

        commentsHTML += `
            <div class="comment-detail-item" style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; border-left: 3px solid #00d4aa;">
                <div class="comment-detail-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                    <span style="color: #00d4aa; font-weight: 600;">Yorum #${index + 1}</span>
                    <span class="detail-rating" style="color: #ffc107;">${'★'.repeat(parsedDetail.rating || 5)}</span>
                </div>

                ${(parsedDetail.order_number || parsedDetail.orderNumber) ? `
                <div class="detail-row" style="margin-bottom: 0.5rem;">
                    <span style="color: #a0a0a0; font-size: 0.9rem;">📋 Order Number:</span>
                    <span style="color: #ffffff; font-weight: 600; margin-left: 0.5rem; font-family: monospace; background: rgba(51, 51, 68, 0.4); padding: 0.25rem 0.5rem; border-radius: 4px;">${parsedDetail.order_number || parsedDetail.orderNumber}</span>
                </div>
                ` : ''}

                ${(parsedDetail.tracking_number || parsedDetail.trackingNumber) ? `
                <div class="detail-row" style="margin-bottom: 0.5rem;">
                    <span style="color: #a0a0a0; font-size: 0.9rem;">📦 Takip Numarası:</span>
                    <span style="color: #ffffff; font-weight: 600; margin-left: 0.5rem; font-family: monospace; background: rgba(51, 51, 68, 0.4); padding: 0.25rem 0.5rem; border-radius: 4px;">${parsedDetail.tracking_number || parsedDetail.trackingNumber}</span>
                </div>
                ` : ''}

                <div class="detail-row" style="margin-bottom: 0.5rem;">
                    <span style="color: #a0a0a0; font-size: 0.9rem;">🚚 Kargo Durumu:</span>
                    <span style="color: #00d4aa; margin-left: 0.5rem; background: rgba(0, 212, 170, 0.2); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.85rem;">${getShippingStatusText(parsedDetail.shipping_status || parsedDetail.shippingStatus || 'not_shipped')}</span>
                </div>

                ${(parsedDetail.shipping_notes || parsedDetail.shippingNotes) ? `
                <div class="detail-row" style="margin-top: 0.75rem;">
                    <span style="color: #a0a0a0; font-size: 0.9rem;">📝 Notlar:</span>
                    <div style="color: #ffffff; margin-top: 0.25rem; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; line-height: 1.4; font-size: 0.9rem;">${parsedDetail.shipping_notes || parsedDetail.shippingNotes}</div>
                </div>
                ` : ''}
            </div>
        `;
    });

    return `
        <div class="comment-details-section">
            <h4><i class="fas fa-comments"></i> Yorum Detayları (${filledComments}/${commentCount})</h4>
            <div class="comments-container">
                ${commentsHTML}
                ${filledComments < commentCount ? `
                <div class="remaining-comments-info" style="background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.3); border-radius: 8px; padding: 1rem; text-align: center; margin-top: 0.75rem;">
                    <i class="fas fa-clock" style="color: #ffc107; margin-right: 0.5rem;"></i>
                    <span style="color: #ffffff;">${commentCount - filledComments} yorum detayı daha girilecek</span>
                </div>
                ` : `
                <div class="all-comments-completed" style="background: rgba(40, 167, 69, 0.1); border: 1px solid rgba(40, 167, 69, 0.3); border-radius: 8px; padding: 1rem; text-align: center; margin-top: 0.75rem;">
                    <i class="fas fa-check-circle" style="color: #28a745; margin-right: 0.5rem;"></i>
                    <span style="color: #ffffff;">Tüm yorum detayları tamamlandı! 🎉</span>
                </div>
                `}
            </div>
        </div>
    `;
}

function getShippingStatusText(status) {
    const statusMap = {
        'not_shipped': '🔸 Henüz Kargoya Verilmedi',
        'preparing': '📦 Hazırlanıyor',
        'shipped': '🚚 Kargoya Verildi',
        'in_transit': '🛣️ Dağıtımda',
        'delivered': '✅ Teslim Edildi'
    };
    return statusMap[status] || '❓ Bilinmiyor';
}

function getAlertIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-triangle',
        warning: 'exclamation-circle',
        info: 'info-circle'
    };

    return icons[type] || 'info-circle';
}

// User menu fonksiyonları
function toggleUserMenu() {
    const dropdown = document.getElementById('userMenuDropdown');
    if (dropdown) {
        dropdown.classList.toggle('active');
        console.log('👤 User menu toggled');
    }
}

// Notification panel fonksiyonları
function toggleNotificationPanel() {
    console.log('🔔 Notification panel toggle');
    // Notification panel varsa toggle et
    const panel = document.querySelector('.notification-panel');
    if (panel) {
        panel.classList.toggle('active');
    } else {
        // Notification panel yoksa oluştur
        showNotificationPanel();
    }
}

function showNotificationPanel() {
    // Remove existing panel
    const existingPanel = document.querySelector('.notification-panel');
    if (existingPanel) {
        existingPanel.remove();
    }

    // Dashboard bildirimlerini yükle
    loadDashboardNotifications();

    // Create notification panel
    const panel = document.createElement('div');
    panel.className = 'notification-panel active';

    const notificationsHTML = dashboardNotifications.length > 0
        ? dashboardNotifications.map(notification => `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}" data-notification-id="${notification.id}">
                <div class="notification-icon ${notification.type}">
                    <i class="fas ${getNotificationIcon(notification.type)}"></i>
                </div>
                <div class="notification-content">
                    <h4>${notification.title}</h4>
                    <p>${notification.message}</p>
                    <span class="notification-time">${formatNotificationTime(notification.timestamp)}</span>
                    ${notification.orderId ? `
                        <button class="notification-action-btn" onclick="viewOrderFromNotification('${notification.orderId}')">
                            <i class="fas fa-eye"></i> Siparişi Görüntüle
                        </button>
                    ` : ''}
                </div>
                ${!notification.read ? `
                    <button class="mark-read-btn" onclick="markNotificationAsRead('${notification.id}')" title="Okundu olarak işaretle">
                        <i class="fas fa-check"></i>
                    </button>
                ` : ''}
            </div>
        `).join('')
        : `
            <div class="notification-item empty">
                <div class="notification-icon info">
                    <i class="fas fa-bell"></i>
                </div>
                <div class="notification-content">
                    <h4>Henüz bildirim yok</h4>
                    <p>Sipariş verdiğinizde burada bildirimler görünecek</p>
                    <span class="notification-time">-</span>
                </div>
            </div>
        `;

    panel.innerHTML = `
        <div class="notification-header">
            <h3>Bildirimler ${getUnreadNotificationCount() > 0 ? `<span class="unread-count">${getUnreadNotificationCount()}</span>` : ''}</h3>
            <button class="clear-all-btn" onclick="clearAllNotifications()">
                <i class="fas fa-trash"></i>
                Tümünü Temizle
            </button>
        </div>
        <div class="notification-list">
            ${notificationsHTML}
        </div>
    `;

    // Add to header
    const headerRight = document.querySelector('.header-right');
    if (headerRight) {
        headerRight.appendChild(panel);
    }

    // Close when clicking outside
    setTimeout(() => {
        document.addEventListener('click', function closePanel(e) {
            if (!panel.contains(e.target) && !e.target.closest('.notification-btn')) {
                panel.remove();
                document.removeEventListener('click', closePanel);
            }
        });
    }, 100);
}

function clearAllNotifications() {
    console.log('🗑️ Tüm bildirimler temizlendi');

    // Bildirimleri temizle
    dashboardNotifications = [];
    localStorage.setItem('dashboard-notifications', JSON.stringify(dashboardNotifications));

    // Panel'i kapat
    const panel = document.querySelector('.notification-panel');
    if (panel) {
        panel.remove();
    }

    // Bildirim sayısını güncelle
    updateNotificationBadge();

    showAlert('Tüm bildirimler temizlendi!', 'success');
}

// Dashboard bildirim ekleme fonksiyonu
function addDashboardNotification(notification) {
    console.log('🔔 Dashboard bildirimi ekleniyor:', notification);

    // Benzersiz ID oluştur
    notification.id = 'notif-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);

    // Bildirimi başa ekle
    dashboardNotifications.unshift(notification);

    // Maksimum 50 bildirim tut
    if (dashboardNotifications.length > 50) {
        dashboardNotifications = dashboardNotifications.slice(0, 50);
    }

    // LocalStorage'a kaydet
    localStorage.setItem('dashboard-notifications', JSON.stringify(dashboardNotifications));

    // Bildirim sayısını güncelle
    updateNotificationBadge();

    console.log('✅ Dashboard bildirimi eklendi ve kaydedildi');
}

// Dashboard bildirimlerini yükleme
function loadDashboardNotifications() {
    try {
        const saved = localStorage.getItem('dashboard-notifications');
        if (saved) {
            dashboardNotifications = JSON.parse(saved);
            console.log('📋 Dashboard bildirimleri yüklendi:', dashboardNotifications.length);
        }
    } catch (error) {
        console.error('❌ Dashboard bildirimleri yüklenirken hata:', error);
        dashboardNotifications = [];
    }
}

// Bildirim badge güncelleme
function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    if (!badge) return;

    const notifications = JSON.parse(localStorage.getItem('dashboard-notifications') || '[]');
    const unreadCount = notifications.filter(n => !n.read).length;

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        badge.style.display = 'flex';
        badge.style.position = 'absolute';
        badge.style.top = '-5px';
        badge.style.right = '-5px';
        badge.style.background = '#ff4757';
        badge.style.color = '#ffffff';
        badge.style.borderRadius = '50%';
        badge.style.width = '18px';
        badge.style.height = '18px';
        badge.style.fontSize = '10px';
        badge.style.fontWeight = '600';
        badge.style.alignItems = 'center';
        badge.style.justifyContent = 'center';
        badge.style.zIndex = '1000';
    } else {
        badge.style.display = 'none';
    }
}

// Okunmamış bildirim sayısı
function getUnreadNotificationCount() {
    return dashboardNotifications.filter(n => !n.read).length;
}

// Bildirim ikonları
function getNotificationIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-triangle',
        warning: 'fa-exclamation-circle',
        info: 'fa-info-circle',
        order: 'fa-shopping-cart'
    };
    return icons[type] || 'fa-bell';
}

// Bildirim zamanı formatlama
function formatNotificationTime(timestamp) {
    const now = new Date();
    const notifTime = new Date(timestamp);
    const diffMs = now - notifTime;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays < 7) return `${diffDays} gün önce`;

    return notifTime.toLocaleDateString('tr-TR');
}

// Bildirimi okundu olarak işaretle
function markNotificationAsRead(notificationId) {
    const notification = dashboardNotifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('dashboard-notifications', JSON.stringify(dashboardNotifications));
        updateNotificationBadge();

        // UI'yi güncelle
        const notifElement = document.querySelector(`[data-notification-id="${notificationId}"]`);
        if (notifElement) {
            notifElement.classList.remove('unread');
            notifElement.classList.add('read');

            // Mark read butonunu kaldır
            const markReadBtn = notifElement.querySelector('.mark-read-btn');
            if (markReadBtn) {
                markReadBtn.remove();
            }
        }

        // Panel başlığını güncelle
        const header = document.querySelector('.notification-header h3');
        if (header) {
            const unreadCount = getUnreadNotificationCount();
            header.innerHTML = `Bildirimler ${unreadCount > 0 ? `<span class="unread-count">${unreadCount}</span>` : ''}`;
        }
    }
}

// Bildirimden sipariş görüntüleme
function viewOrderFromNotification(orderId) {
    // Bildirimi okundu olarak işaretle
    const notification = dashboardNotifications.find(n => n.orderId === orderId);
    if (notification && !notification.read) {
        markNotificationAsRead(notification.id);
    }

    // Bildirim panelini kapat
    const panel = document.querySelector('.notification-panel');
    if (panel) {
        panel.remove();
    }

    // Siparişler sayfasına git
    showSection('orders');
    const ordersNavItem = document.querySelector('[data-section="orders"]');
    if (ordersNavItem) {
        const allNavItems = document.querySelectorAll('.nav-item');
        updateActiveNavItem(ordersNavItem, allNavItems);
    }

    // Sipariş detaylarını görüntüle
    setTimeout(() => {
        viewOrderDetails(orderId);
    }, 500);
}

// Logout fonksiyonu
function logout() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        console.log('👋 Kullanıcı çıkış yapıyor...');

        // Clear auth data
        localStorage.removeItem(CONFIG.TOKEN_KEY);
        localStorage.removeItem(CONFIG.USER_KEY);

        showAlert('Başarıyla çıkış yaptınız!', 'success');

        // Redirect to auth page
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1000);
    }
}

// FAQ fonksiyonları
function toggleFAQ(element) {
    const faqItem = element.parentElement;
    const answer = faqItem.querySelector('.faq-answer');
    const icon = element.querySelector('i');

    faqItem.classList.toggle('active');

    if (faqItem.classList.contains('active')) {
        answer.style.display = 'block';
        icon.style.transform = 'rotate(180deg)';
    } else {
        answer.style.display = 'none';
        icon.style.transform = 'rotate(0deg)';
    }
}

// Support quick actions
function startLiveChat() {
    toggleChat();
    showAlert('Canlı destek başlatıldı!', 'info');
}

function openFAQ() {
    showSection('support');
    setTimeout(() => {
        document.getElementById('faqSection').style.display = 'block';
    }, 100);
}

function openVideoGuides() {
    showAlert('Video rehberler yakında eklenecek!', 'info');
}

function openWhatsApp() {
    window.open('https://wa.me/905xxxxxxxxx', '_blank');
}

// Export functions for global access
window.showSection = showSection;
window.removePhoto = removePhoto;
window.submitOrder = submitOrder;
window.toggleUserMenu = toggleUserMenu;
window.toggleNotificationPanel = toggleNotificationPanel;
window.clearAllNotifications = clearAllNotifications;
window.markNotificationAsRead = markNotificationAsRead;
window.viewOrderFromNotification = viewOrderFromNotification;
window.logout = logout;
window.toggleFAQ = toggleFAQ;
window.openNewTicket = openNewTicket;
window.closeSupportModal = closeSupportModal;
window.submitSupportRequest = submitSupportRequest;
window.toggleChat = toggleChat;
window.sendChatMessage = sendChatMessage;
window.handleChatKeyPress = handleChatKeyPress;
window.startLiveChat = startLiveChat;
window.openFAQ = openFAQ;
window.openVideoGuides = openVideoGuides;
window.openWhatsApp = openWhatsApp;
window.removeToast = removeToast;
window.showSuccessToast = showSuccessToast;
window.showErrorToast = showErrorToast;
window.showWarningToast = showWarningToast;
window.showInfoToast = showInfoToast;
window.showLoadingToast = showLoadingToast;
window.viewOrderDetails = viewOrderDetails;
window.closeOrderDetailsModal = closeOrderDetailsModal;
window.cancelOrder = cancelOrder;
window.cancelOrderFromModal = cancelOrderFromModal;
window.handleOrderDetailsClick = handleOrderDetailsClick;
window.handleOrderDetailsTouch = handleOrderDetailsTouch;
// Test push notification function
function testPushNotification() {
    console.log('🔔 Testing push notification...');

    try {
        // Check if we're in production or development
        const isProduction = window.location.hostname.includes('revumesh.com');

        if ('Notification' in window) {
            // Request permission first
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    // Create test notification
                    new Notification('Revumesh Test Bildirimi', {
                        body: 'Push bildirimi sistemi başarıyla çalışıyor!',
                        icon: '/favicon.ico'
                    });

                    showSuccessToast('Test bildirimi gönderildi!', '🔔 Bildirim Testi');
                    console.log('✅ Test notification sent successfully');
                } else {
                    showWarningToast('Bildirim izni gerekli', '⚠️ İzin Gerekli');
                    console.log('❌ Notification permission denied');
                }
            });
        } else {
            showErrorToast('Bu tarayıcı bildirimleri desteklemiyor', '❌ Desteklenmiyor');
            console.log('❌ Browser does not support notifications');
        }
    } catch (error) {
        console.error('Error testing push notification:', error);
        showErrorToast('Bildirim testi sırasında hata oluştu', '❌ Test Hatası');
    }
}

window.testPushNotification = testPushNotification;
window.viewOrderDetails = viewOrderDetails;
window.closeOrderDetailsModal = closeOrderDetailsModal;
window.cancelOrder = cancelOrder;
window.cancelOrderFromModal = cancelOrderFromModal;

// Ensure critical functions are globally accessible with force override
window.viewOrderDetails = viewOrderDetails;
window.cancelOrder = cancelOrder;
window.closeOrderDetailsModal = closeOrderDetailsModal;
window.cancelOrderFromModal = cancelOrderFromModal;

// Debug function for troubleshooting
window.debugOrderDetails = function(orderId) {
    console.log('🔧 DEBUG: Testing order details for:', orderId);
    console.log('🔧 Available orders:', JSON.parse(localStorage.getItem('userOrders') || '[]').map(o => o.id));
    console.log('🔧 viewOrderDetails function:', typeof window.viewOrderDetails);

    if (typeof window.viewOrderDetails === 'function') {
        window.viewOrderDetails(orderId);
    } else {
        console.error('❌ viewOrderDetails is not a function');
    }
};

console.log('✅ All order functions exported to window');
console.log('🔧 Debug function available: window.debugOrderDetails(orderId)');

console.log('✅ Dashboard.js loaded with admin panel sync and commission calculator');