// Gerçek zamanlı senkronizasyon sistemi
function initializeRealTimeSync() {
    console.log('🔄 Gerçek zamanlı senkronizasyon başlatılıyor...');

    // Test modu kontrolü
    const isDebugMode = localStorage.getItem('admin-debug') === 'true';
    if (isDebugMode) {
        console.log('🧪 Admin DEBUG modu aktif');
    }

    // Senkronizasyon sıklığını debug moduna göre ayarla
    const orderCheckInterval = isDebugMode ? 3000 : 8000; // Debug modda 3sn, normal modda 8sn
    const userCheckInterval = isDebugMode ? 5000 : 15000; // Debug modda 5sn, normal modda 15sn

    // Her X saniyede bir siparişleri kontrol et
    setInterval(async () => {
        await checkForNewOrders();
    }, orderCheckInterval);

    // Her Y saniyede bir kullanıcıları kontrol et
    setInterval(async () => {
        await checkForNewUsers();
    }, userCheckInterval);

    console.log(`✅ Senkronizasyon aktif - Sipariş: ${orderCheckInterval}ms, Kullanıcı: ${userCheckInterval}ms`);
}

// Yeni siparişleri kontrol et
async function checkForNewOrders() {
    try {
        const response = await fetch('/api/admin/orders');
        if (response.ok) {
            const data = await response.json();
            const orders = data.orders || [];

            // Local storage'daki sipariş sayısı ile karşılaştır
            const localOrders = JSON.parse(localStorage.getItem('admin-orders-cache') || '[]');

            if (orders.length > localOrders.length) {
                console.log('🎉 Yeni sipariş tespit edildi!');

                // Yeni siparişleri bul
                const newOrders = orders.filter(order => 
                    !localOrders.find(local => local.id === order.id)
                );

                // Her yeni sipariş için bildirim ekle
                newOrders.forEach(order => {
                    addAdminNotification(
                        'order', 
                        `Yeni sipariş: ${order.platform?.toUpperCase()} - $${order.total_price} - ${order.user || 'Bilinmeyen kullanıcı'}`,
                        order.id
                    );
                });

                // Cache'i güncelle
                localStorage.setItem('admin-orders-cache', JSON.stringify(orders));

                // UI'yi güncelle
                if (currentSection === 'orders') {
                    loadOrdersData();
                }
                loadDashboardData();

                // Ana alert göster
                const newOrdersCount = orders.length - localOrders.length;
                showAlert(`${newOrdersCount} yeni sipariş alındı! 🛒`, 'success');
            }
        }
    } catch (error) {
        console.error('❌ Sipariş kontrol hatası:', error);
    }
}


// Admin bildirim sistemi
let adminNotifications = [];

function toggleAdminNotifications() {
    const panel = document.getElementById('adminNotificationPanel');
    if (panel.style.display === 'none' || !panel.style.display) {
        panel.style.display = 'block';
        markAllNotificationsAsRead();
    } else {
        panel.style.display = 'none';
    }
}

function closeAdminNotifications() {
    const panel = document.getElementById('adminNotificationPanel');
    panel.style.display = 'none';
}

function addAdminNotification(type, message, orderId = null) {
    const notification = {
        id: Date.now(),
        type: type,
        message: message,
        orderId: orderId,
        timestamp: new Date(),
        read: false
    };

    adminNotifications.unshift(notification);

    // En fazla 20 bildirim sakla
    if (adminNotifications.length > 20) {
        adminNotifications = adminNotifications.slice(0, 20);
    }

    updateNotificationDisplay();
    updateNotificationBadge();

    console.log('📢 Admin bildirimi eklendi:', message);
}

function updateNotificationDisplay() {
    const list = document.getElementById('adminNotificationList');
    if (!list) return;

    if (adminNotifications.length === 0) {
        list.innerHTML = `
            <div class="empty-notification" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>Henüz bildirim yok</p>
            </div>
        `;
        return;
    }

    let html = '';
    adminNotifications.forEach(notification => {
        const timeAgo = getTimeAgo(notification.timestamp);
        const typeIcon = notification.type === 'order' ? 'fas fa-shopping-cart' : 
                        notification.type === 'user' ? 'fas fa-user-plus' : 'fas fa-info-circle';
        const typeColor = notification.type === 'order' ? '#00d4aa' : 
                         notification.type === 'user' ? '#ffc107' : '#17a2b8';

        html += `
            <div class="admin-notification-item" style="padding: 0.75rem; margin-bottom: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 8px; border-left: 3px solid ${typeColor}; ${!notification.read ? 'background: rgba(0, 212, 170, 0.05);' : ''}">
                <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
                    <i class="${typeIcon}" style="color: ${typeColor}; margin-top: 0.25rem;"></i>
                    <div style="flex: 1;">
                        <p style="color: #ffffff; margin: 0 0 0.25rem 0; font-size: 0.9rem;">${notification.message}</p>
                        <small style="color: #a0a0a0; font-size: 0.75rem;">${timeAgo}</small>
                        ${notification.orderId ? `
                            <button onclick="viewOrderDetails('${notification.orderId}')" style="background: none; border: 1px solid ${typeColor}; color: ${typeColor}; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.7rem; margin-top: 0.5rem; cursor: pointer;">
                                Siparişi Görüntüle
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });

    list.innerHTML = html;
}

function updateNotificationBadge() {
    const badge = document.getElementById('adminNotificationBadge');
    if (!badge) return;

    const unreadCount = adminNotifications.filter(n => !n.read).length;

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function markAllNotificationsAsRead() {
    adminNotifications.forEach(n => n.read = true);
    updateNotificationDisplay();
    updateNotificationBadge();
}

function viewOrderFromNotification(orderId) {
    // Orders bölümüne git ve ilgili siparişi görüntüle
    showSection('orders');

    // Nav'i güncelle
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    const ordersNavItem = document.querySelector('.nav-item[data-section="orders"]');
    if (ordersNavItem) {
        ordersNavItem.classList.add('active');
    }

    // Bildirim panelini kapat
    closeAdminNotifications();

    setTimeout(() => {
        // Siparişi vurgula
        const orderElement = document.querySelector(`[data-order-id="${orderId}"]`);
        if (orderElement) {
            orderElement.style.border = '2px solid #00d4aa';
            orderElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 500);
}

function getTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const diffMins = Math.floor(diff / 60000);
    const diffHours = Math.floor(diff / 3600000);
    const diffDays = Math.floor(diff / 86400000);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dk önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays === 1) return 'Dün';
    return `${diffDays} gün önce`;
}

// Yeni kullanıcıları kontrol et
async function checkForNewUsers() {
    try {
        const response = await fetch('/api/admin/users');
        if (response.ok) {
            const data = await response.json();
            const users = data.users || [];

            // Local storage'daki kullanıcı sayısı ile karşılaştır
            const localUsers = JSON.parse(localStorage.getItem('admin-users-cache') || '[]');

            if (users.length > localUsers.length) {
                console.log('🎉 Yeni kullanıcı tespit edildi!');

                // Yeni kullanıcıları bul
                const newUsers = users.filter(user => 
                    !localUsers.find(local => local.id === user.id)
                );

                // Her yeni kullanıcı için bildirim ekle
                newUsers.forEach(user => {
                    const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Bilinmeyen';
                    addAdminNotification(
                        'user', 
                        `Yeni kullanıcı kaydı: ${userName} (${user.email}) - ${user.plan || 'Basic'} plan`,
                        null
                    );
                });

                // Cache'i güncelle
                localStorage.setItem('admin-users-cache', JSON.stringify(users));

                // UI'yi güncelle
                setTimeout(() => {
                    if (currentSection === 'users') {
                        loadUsersData();
                    }
                    if (currentSection === 'new-members') {
                        loadNewMembersData();
                    }
                    loadDashboardData();
                }, 500);

                // Ana alert göster
                const newUsersCount = users.length - localUsers.length;
                showAlert(`${newUsersCount} yeni kullanıcı kaydoldu! 👥`, 'success');
            }
        }
    } catch (error) {
        console.error('❌ Kullanıcı kontrol hatası:', error);
    }
}


// Admin Panel JavaScript - Dashboard Uyumlu Versiyon

// API Base URL  
const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:5000/api`;

// Global Variables
let currentSection = 'dashboard';
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'Trust5454.'
};

// Admin Auth Headers
function getAdminHeaders() {
    const credentials = btoa('admin:admin123'); // Base64 encode admin credentials
    return {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${credentials}`
    };
}

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Admin panel başlatılıyor...');

    // Check if user is already logged in
    const isLoggedIn = localStorage.getItem('admin-logged-in');
    if (isLoggedIn === 'true') {
        showAdminPanel();
    } else {
        showLoginScreen();
    }

    // Setup all functionality
    setupAdminLogin();
    setupLogout();
    setupMobileMenu();
    setupNavigation();
    setupSaveFunction();
});

// Login Functions
function showLoginScreen() {
    document.getElementById('admin-login-screen').style.display = 'flex';
    document.getElementById('admin-main-container').style.display = 'none';
    console.log('🔒 Login ekranı gösteriliyor...');
}

function showAdminPanel() {
    document.getElementById('admin-login-screen').style.display = 'none';
    document.getElementById('admin-main-container').style.display = 'flex';
    console.log('📊 Admin panel gösteriliyor...');

    // Initialize admin panel after showing
    setTimeout(() => {
        initializeAdminPanel();
    }, 100);
}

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

        // Show success animation
        showLoginSuccess();

        // Redirect to admin panel
        setTimeout(() => {
            showAdminPanel();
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

    // Error animation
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

function setupLogout() {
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

// Mobile Menu Setup
function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');

    if (mobileMenuBtn && sidebar) {
        console.log('📱 Mobile menu kuruluyor...');

        mobileMenuBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            sidebar.classList.toggle('active');
            console.log('📱 Mobile menu toggle:', sidebar.classList.contains('active'));
        });

        // Close sidebar when clicking outside
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 1024) {
                if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            }
        });

        // Close with escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
            }
        });
    }
}

// Navigation Setup
function setupNavigation() {
    console.log('📋 Navigation kuruluyor...');

    const navItems = document.querySelectorAll('.nav-item');
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');

    console.log('📋 Navigation elementleri:', {
        navItems: navItems.length,
        quickActionBtns: quickActionBtns.length
    });

    // Setup nav items
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('data-section');
            console.log(`🔄 Navigation tıklandı: ${targetSection}`);

            if (targetSection) {
                showSection(targetSection);
                updateActiveNavItem(this, navItems);

                // Close mobile sidebar
                const sidebar = document.getElementById('sidebar');
                if (sidebar && window.innerWidth <= 1024) {
                    sidebar.classList.remove('active');
                }
            }
        });
    });

    // Setup quick action buttons
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const sectionName = this.getAttribute('data-section');
            if (sectionName) {
                showSection(sectionName);

                // Update nav item
                const targetNavItem = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
                if (targetNavItem) {
                    updateActiveNavItem(targetNavItem, navItems);
                }
            }
        });
    });
}

function showSection(sectionName) {
    console.log('📱 Bölüm gösteriliyor:', sectionName);

    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.querySelector('.page-title');

    // Hide all sections
    sections.forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        console.log('✅ Bölüm başarıyla gösterildi:', sectionName);

        // Update page title
        if (pageTitle) {
            const titleMap = {
                'dashboard': 'Dashboard',
                'users': 'Kullanıcı Yönetimi',
                'new-members': 'Yeni Üyeler',
                'orders': 'Sipariş Yönetimi',
                'content': 'İçerik Yönetimi',
                'live-chat': 'Canlı Destek',
                'tickets': 'Destek Talepleri',
                'settings': 'Site Ayarları',
                'seo': 'SEO Ayarları'
            };
            pageTitle.textContent = titleMap[sectionName] || 'Admin Panel';
        }

        // Initialize section specific features
        initializeSectionFeatures(sectionName);

    } else {
        console.error('❌ Hedef section bulunamadı:', sectionName);
        // Fallback to dashboard
        const dashboardSection = document.getElementById('dashboard');
        if (dashboardSection) {
            dashboardSection.classList.add('active');
            console.log('📋 Fallback olarak dashboard gösterildi');
        }
        return;
    }

    // Update current section
    currentSection = sectionName;
}

function updateActiveNavItem(activeItem, allItems) {
    allItems.forEach(item => item.classList.remove('active'));
    activeItem.classList.add('active');
}

// Initialize Admin Panel
function initializeAdminPanel() {
    console.log('🚀 Admin panel başlatılıyor...');

    // İlk yüklemede sadece dashboard verilerini yükle
    loadDashboardData();

    // Set default active section
    showSection('dashboard');

    // Geçmiş siparişleri migrate et
    migrateExistingOrders();

    // Gerçek zamanlı sipariş senkronizasyonu başlat
    initializeRealTimeSync();

    // Listen for storage changes to update user data in real-time
    window.addEventListener('storage', function(e) {
        if (e.key === 'trustreviewz-users' || e.key === 'registered-users' || e.key === 'admin-user-sync' || e.key === 'admin-notification') {
            console.log('📊 Kullanıcı verilerinde değişiklik tespit edildi, güncelleniyor...', e.key);

            if (e.key === 'admin-notification') {
                try {
                    const notification = JSON.parse(e.newValue || '{}');
                    if (notification.action === 'user-registered') {
                        console.log('🎉 Yeni kullanıcı kaydı bildirimi alındı:', notification.data);
                        showAlert(`Yeni kullanıcı kaydoldu: ${notification.data.fullName}`, 'success');

                        // Yeni kayıt bildirimi ekle
                        addAdminNotification(
                            'user', 
                            `Yeni kullanıcı: ${notification.data.fullName} (${notification.data.email})`,
                            null
                        );
                    }
                } catch (error) {
                    console.error('Notification parse error:', error);
                }
            }

            // Hemen güncelle
            setTimeout(() => {
                loadUsersData();
                loadDashboardData();
                loadNewMembersData();
            }, 100);
        }

        // Sipariş senkronizasyonu
        if (e.key === 'userOrders' || e.key === 'admin-orders' || e.key === 'admin-order-sync') {
            console.log('📦 Sipariş verilerinde değişiklik tespit edildi, güncelleniyor...', e.key);

            if (e.key === 'admin-order-sync') {
                try {
                    const syncData = JSON.parse(e.newValue || '{}');
                    if (syncData.action === 'order-created') {
                        console.log('🎉 Yeni sipariş bildirimi alındı:', syncData.order);
                        showAlert(`Yeni sipariş alındı: ${syncData.order.id}`, 'success');

                        // Yeni sipariş bildirimi ekle
                        addAdminNotification(
                            'order', 
                            `Yeni sipariş: ${syncData.order.platform?.toUpperCase()} - $${syncData.order.totalPrice || syncData.order.total_price}`,
                            syncData.order.id
                        );
                    }
                } catch (error) {
                    console.error('Order sync parse error:', error);
                }
            }

            // Hemen güncelle
            setTimeout(() => {
                loadOrdersData();
                loadDashboardData();
            }, 100);
        }

        // Progress güncellemeleri için özel listener
        if (e.key === 'admin-progress-update') {
            console.log('📈 Progress güncelleme sinyali alındı...');

            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log(`📊 Sipariş ${updateData.orderId} progress: ${updateData.progress}%`);

                    // Admin panelinde hemen güncelle
                    if (currentSection === 'orders') {
                        loadOrdersData();
                    }

                    // Dashboard stats'ları güncelle
                    loadDashboardData();

                    // Progress bildirimi göster
                    if (updateData.progress >= 100) {
                        showAlert(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        addAdminNotification('order', `🎉 Sipariş #${updateData.orderId} başarıyla tamamlandı!`, updateData.orderId);
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }
    });

    // Custom event listener for same-tab updates
    document.addEventListener('userRegistered', function(event) {
        console.log('📊 Yeni kullanıcı kaydedildi, veriler güncelleniyor...', event.detail);
        loadUsersData();
        loadDashboardData();
    });

    // Order created event listener
    document.addEventListener('orderCreated', function(event) {
        console.log('📦 Yeni sipariş oluşturuldu, veriler güncelleniyor...', event.detail);
        loadOrdersData();
        loadDashboardData();
    });

    // Also check for changes periodically with reduced frequency
    setInterval(() => {
        // Check for user sync signals
        const syncSignal = localStorage.getItem('admin-user-sync');
        if (syncSignal) {
            try {
                const syncData = JSON.parse(syncSignal);
                if (syncData.action === 'user-registered') {
                    console.log('📊 User sync signal alındı, veriler güncelleniyor...');
                    loadUsersData();
                    loadDashboardData();
                    loadNewMembersData();

                    // Show notification for new user
                    if (syncData.user) {
                        showAlert(`🎉 Yeni üye kaydoldu: ${syncData.user.fullName}`, 'success');
                    }

                    localStorage.removeItem('admin-user-sync'); // Clear signal
                }
            } catch (error) {
                console.error('User sync signal parse error:', error);
                localStorage.removeItem('admin-user-sync'); // Clear corrupted signal
            }
        }

        // Check for order sync signals
        const orderSyncSignal = localStorage.getItem('admin-order-sync');
        if (orderSyncSignal) {
            try {
                const syncData = JSON.parse(orderSyncSignal);
                if (syncData.action === 'order-created') {
                    console.log('📦 Order sync signal alındı, veriler güncelleniyor...');
                    loadOrdersData();
                    loadDashboardData();

                    // Show notification for new order
                    if (syncData.order) {
                        showAlert(`🛒 Yeni sipariş alındı: ${syncData.order.id}`, 'success');
                    }

                    localStorage.removeItem('admin-order-sync'); // Clear signal
                }
            } catch (error) {
                console.error('Order sync signal parse error:', error);
                localStorage.removeItem('admin-order-sync'); // Clear corrupted signal
            }
        }
    }, 30000); // Check every 30 seconds instead of 3 seconds

    console.log('✅ Admin panel başarıyla yüklendi!');

    // Migrate existing orders function
    function migrateExistingOrders() {
        try {
            const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            if (userOrders.length > 0) {
                console.log('📦 Geçmiş siparişler migrate ediliyor...', userOrders.length, 'adet');

                // Admin orders storage'a ekle
                const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

                userOrders.forEach(order => {
                    const existingOrder = adminOrders.find(ao => ao.id === order.id);
                    if (!existingOrder) {
                        adminOrders.push(order);
                    }
                });

                localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
                console.log('✅ Siparişler admin panele migrate edildi');
            } else {
                console.log('📦 Migrate edilecek sipariş bulunamadı');
            }
        } catch (error) {
            console.error('❌ Migrate hatası:', error);
            console.log('📦 Migrate edilecek sipariş bulunamadı');
        }
    }

    console.log('✅ Admin panel başarıyla başlatıldı');
}

// Section Specific Features
function initializeSectionFeatures(sectionName) {
    // Rate limiting - aynı section'a hızlı geçişleri engelle
    if (window.lastSectionLoad && Date.now() - window.lastSectionLoad < 1000) {
        console.log('⏳ Section geçiş rate limit aktif');
        return;
    }
    window.lastSectionLoad = Date.now();

    switch(sectionName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'users':
            // Sadece gerektiğinde yükle
            if (sectionName !== currentSection) {
                loadUsersData();
            }
            break;
        case 'orders':
            loadOrdersData();
            break;
        case 'live-chat':
            loadChatData();
            break;
        case 'tickets':
            loadTicketsData();
            break;
        case 'new-members':
            loadNewMembersData();
            break;
        case 'content':
            loadContentData();
            break;
        case 'settings':
            loadSettingsData();
            break;
        case 'seo':
            loadSeoData();
            break;
        default:
            console.log(`📄 ${sectionName} için özel yükleyici yok`);
    }
}

// Dashboard Data Functions
async function loadDashboardData() {
    console.log('📊 Dashboard verileri yükleniyor (Local + API)...');

    // 2. Local Storage'dan verileri al
    let mainUsers, authUsers, localOrders;
    try {
        mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
        authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
        localOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');

        // Ensure they are arrays
        if (!Array.isArray(mainUsers)) mainUsers = [];
        if (!Array.isArray(authUsers)) authUsers = [];
        if (!Array.isArray(localOrders)) localOrders = [];
    } catch (error) {
        console.error('❌ LocalStorage parse error:', error);
        mainUsers = [];
        authUsers = [];
        localOrders = [];
    }

    // 3. API'den verileri al
    let apiUsers = [];
    let apiOrders = [];

    try {
        // Users API call
        const usersResponse = await fetch('/api/admin/users');
        if (usersResponse.ok) {
            const usersData = await usersResponse.json();
            apiUsers = usersData.users || [];
        }

        // Orders API call
        const ordersResponse = await fetch('/api/admin/orders');
        if (ordersResponse.ok) {
            const ordersData = await ordersResponse.json();
            apiOrders = ordersData.orders || [];
        }
    } catch (error) {
        console.log('⚠️ API çağrıları başarısız, sadece local veriler kullanılacak');
    }

    // 4. Kullanıcıları birleştir ve deduplicate et
    const allUsers = [...apiUsers, ...mainUsers, ...authUsers];
    const uniqueUsers = allUsers.filter((user, index, self) => {
        const email = user.email?.toLowerCase();
        const userId = user.id;
        return index === self.findIndex(u => 
            (email && u.email?.toLowerCase() === email) || 
            (userId && u.id === userId)
        );
    });

    // 5. Siparişleri birleştir ve deduplicate et
    const allOrders = [...apiOrders, ...localOrders];
    const uniqueOrders = allOrders.filter((order, index, self) => {
        const orderId = order.id || order.timestamp;
        return index === self.findIndex(o => 
            (o.id || o.timestamp) === orderId
        );
    });

    console.log(`📊 Dashboard Stats: ${uniqueUsers.length} kullanıcı, ${uniqueOrders.length} sipariş`);

    // Update stats
    updateElement('admin-total-users', uniqueUsers.length);
    updateElement('admin-total-orders', uniqueOrders.length);

    // Calculate total revenue
    const totalRevenue = uniqueOrders.reduce((sum, order) => {
        return sum + (parseFloat(order.totalPrice || order.total_price) || 0);
    }, 0);
    updateElement('admin-total-revenue', `$${totalRevenue.toFixed(0)}`);

    // Calculate total comments
    const totalComments = uniqueOrders.reduce((sum, order) => {
        return sum + (parseInt(order.commentCount || order.comment_count) || 0);
    }, 0);
    updateElement('admin-total-comments', totalComments);

    // Update new members stats
    updateNewMembersStats();

    // Load recent activity
    loadRecentActivity();
}

function loadRecentActivity() {
    const activityList = document.getElementById('admin-activity-list');
    if (!activityList) return;

    const activities = [
        {
            icon: 'fas fa-user-plus',
            text: 'Yeni kullanıcı kaydı: ' + (JSON.parse(localStorage.getItem('trustreviewz-users') || '[]').length > 0 ? 
                JSON.parse(localStorage.getItem('trustreviewz-users') || '[]')[0].fullName : 'Test User'),
            time: '5 dakika önce'
        },
        {
            icon: 'fas fa-shopping-cart',
            text: 'Yeni sipariş alındı',
            time: '15 dakika önce'
        },
        {
            icon: 'fas fa-comments',
            text: 'Canlı destek talebi',
            time: '30 dakika önce'
        }
    ];

    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-info">
                <p><strong>${activity.text}</strong></p>
                <span class="activity-time">${activity.time}</span>
            </div>
        </div>
    `).join('');
}

// Rate limiting için son API çağrı zamanını sakla
let lastApiCall = 0;
const API_RATE_LIMIT = 2000; // 2 saniye minimum aralık

// Users Data Functions
async function loadUsersData() {
    // Rate limiting kontrolü
    const now = Date.now();
    if (now - lastApiCall < API_RATE_LIMIT) {
        console.log('⏳ API rate limit aktif, bekleniliyor...');
        return;
    }
    lastApiCall = now;

    console.log('👥 Kullanıcı verileri yükleniyor (API + Local Storage)...');

    try {
        let users = [];

        // 1. Backend API'den kullanıcıları al
        try {
            const response = await fetch('/api/admin/users');
            if (response.ok) {
                const data = await response.json();
                users = data.users || [];
                console.log('📊 API\'den gelen kullanıcılar:', users.length, 'adet');
            }
        } catch (apiError) {
            console.log('⚠️ API\'ye erişilemedi, sadece local storage kullanılacak');
        }

        // 2. Local Storage'dan kullanıcıları al ve birleştir
        const localUsers = [];

        // Ana kullanıcı kaydı (trustreviewz-users)
        const mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
        mainUsers.forEach(user => {
            localUsers.push({
                id: `local_${user.email || Date.now()}`,
                first_name: user.firstName || user.fullName?.split(' ')[0] || 'Bilinmiyor',
                last_name: user.lastName || user.fullName?.split(' ').slice(1).join(' ') || '',
                email: user.email || 'Email yok',
                phone: user.phone || 'Telefon yok',
                plan: user.plan || 'Basic',
                status: 'active',
                created_at: user.registrationDate || user.createdAt || new Date().toISOString(),
                source: 'localStorage-main'
            });
        });

        // Auth kullanıcıları (registered-users)
        const authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
        authUsers.forEach(user => {
            // Duplikasyon kontrolü - email bazında
            const existsInLocal = localUsers.find(lu => lu.email === user.email);
            const existsInAPI = users.find(u => u.email === user.email);

            if (!existsInLocal && !existsInAPI) {
                localUsers.push({
                    id: `auth_${user.email || Date.now()}`,
                    first_name: user.firstName || user.fullName?.split(' ')[0] || 'Bilinmiyor',
                    last_name: user.lastName || user.fullName?.split(' ').slice(1).join(' ') || '',
                    email: user.email || 'Email yok',
                    phone: user.phone || 'Telefon yok',
                    plan: user.plan || 'Basic',
                    status: user.status || 'active',
                    created_at: user.registrationDate || user.createdAt || new Date().toISOString(),
                    source: 'localStorage-auth'
                });
            }
        });

        // Kullanıcıları birleştir (API + Local Storage)
        const allUsers = [...users, ...localUsers];
        console.log('📊 Toplam kullanıcı sayısı:', allUsers.length, '(API:', users.length, '+ Local:', localUsers.length, ')');

        // Tarihe göre sırala (en yeni önce)
        allUsers.sort((a, b) => {
            const dateA = new Date(a.created_at || 0);
            const dateB = new Date(b.created_at || 0);
            return dateB - dateA;
        });

        const usersTableBody = document.getElementById('users-table-body');
        if (!usersTableBody) {
            console.log('❌ Users table body bulunamadı!');
            return;
        }

        usersTableBody.innerHTML = '';

        users.forEach(user => {
            const row = document.createElement('tr');

            const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Bilinmiyor';
            const userEmail = user.email || 'E-posta yok';
            const userPhone = user.phone || 'Telefon yok';
            const userPlan = user.plan || 'Basic';
            const userStatus = user.status || 'active';
            const userDate = user.created_at ? new Date(user.created_at).toLocaleDateString('tr-TR') : 'Bilinmiyor';
            const userId = user.id;

            // Status display
            const statusText = userStatus === 'active' ? 'Aktif' : 
                              userStatus === 'pending' ? 'Onay Bekliyor' : 'Pasif';
            const statusClass = userStatus === 'active' ? 'active' : 
                               userStatus === 'pending' ? 'pending' : 'inactive';

            row.innerHTML = `
                <td>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 0.875rem;">
                            ${userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div style="font-weight: 600; color: #ffffff;">${userName}</div>
                            <div style="font-size: 0.75rem; color: #a0a0a0;">ID: ${userId}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div style="color: #ffffff;">${userEmail}</div>
                    <div style="font-size: 0.75rem; color: #a0a0a0;">${userPhone}</div>
                </td>
                <td><span class="plan ${userPlan.toLowerCase()}">${userPlan}</span></td>
                <td style="color: #a0a0a0;">${userDate}</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-small btn-primary" onclick="viewUserDetails('${userId}')" title="Detayları Görüntüle">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${userStatus === 'pending' ? `
                            <button class="btn btn-small btn-success" onclick="approveUser('${userId}')" title="Onayla">
                                <i class="fas fa-check"></i>
                            </button>
                        ` : ''}
                        <button class="btn btn-small btn-outline" onclick="editUser('${userId}')" title="Düzenle">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </td>
            `;
            usersTableBody.appendChild(row);
        });

        updateUserCount(users.length);
        console.log('✅ Kullanıcı tablosu güncellendi');

    } catch (error) {
        console.error('❌ Kullanıcı verileri yüklenirken hata:', error);
        const usersTableBody = document.getElementById('users-table-body');
        if (usersTableBody) {
            usersTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: #dc3545; padding: 2rem;">
                        <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                        <br>
                        Kullanıcılar yüklenirken hata oluştu
                        <br>
                        <small>${error.message}</small>
                    </td>
                </tr>
            `;
        }
        showAlert('Kullanıcı verileri yüklenemedi: ' + error.message, 'error');
    }
}

// Orders Data Functions
async function loadOrdersData() {
    console.log('📦 Sipariş verileri yükleniyor (API + Local Storage)...');

    try {
        let orders = [];

        // 1. Backend API'den siparişleri çek
        try {
            const response = await fetch('/api/admin/orders');
            if (response.ok) {
                const data = await response.json();
                orders = data.orders || [];
                console.log('✅ API\'den sipariş verileri alındı:', orders.length);
            }
        } catch (apiError) {
            console.log('⚠️ API\'ye erişilemedi, sadece local storage kullanılacak');
        }

        // 2. Local Storage'dan siparişleri al ve birleştir
        let userOrders = [];
        let adminOrders = [];
        
        try {
            userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
            
            // Ensure they are arrays
            if (!Array.isArray(userOrders)) userOrders = [];
            if (!Array.isArray(adminOrders)) adminOrders = [];
        } catch (error) {
            console.error('❌ LocalStorage parse error:', error);
            userOrders = [];
            adminOrders = [];
        }

        // Tüm local siparişleri topla
        const allLocalOrders = [...adminOrders, ...userOrders];

        // Duplikasyon kontrolü - ID bazında
        const localOnlyOrders = allLocalOrders.filter(localOrder => {
            const localId = localOrder.id || localOrder.timestamp;
            return !orders.find(apiOrder => 
                apiOrder.id === localId || apiOrder.timestamp === localId
            );
        });

        // Local siparişleri API formatına dönüştür
        const formattedLocalOrders = localOnlyOrders.map(order => ({
            id: order.id || `local_${order.timestamp || Date.now()}`,
            user: order.user || order.customerName || 'Local Kullanıcı',
            user_email: order.user_email || order.email || 'email@yok.com',
            platform: order.platform || 'Bilinmiyor',
            comment_count: order.commentCount || order.comment_count || 0,
            rating: order.rating || 5,
            total_price: order.totalPrice || order.total_price || 0,
            status: order.status || 'pending',
            progress: order.progress || 0,
            product_url: order.productUrl || order.product_url || '',
            custom_comment: order.customComment || order.custom_comment || '',
            keywords: order.keywords || '',
            shipping_tracking_number: order.shipping_tracking_number || '',
            shipping_status: order.shipping_status || 'not_shipped',
            shipping_notes: order.shipping_notes || '',
            manual_order_number: order.manual_order_number || '',
            created_at: order.createdAt || order.created_at || order.timestamp || new Date().toISOString(),
            updated_at: order.updatedAt || order.updated_at || new Date().toISOString(),
            source: 'localStorage',
            images: order.images || [] // Add images field
        }));

        // Tüm siparişleri birleştir
        orders = [...orders, ...formattedLocalOrders];
        console.log('📦 Toplam sipariş sayısı:', orders.length, '(API + Local Storage)');

        // Tarihe göre sırala (en yeni önce)
        orders = orders.sort((a, b) => {
            const dateA = new Date(a.created_at || a.createdAt || a.timestamp || 0);
            const dateB = new Date(b.created_at || b.createdAt || b.timestamp || 0);
            return dateB - dateA;
        });

        let ordersContainer = document.getElementById('admin-orders-container');

        // Eğer container yoksa oluştur
        if (!ordersContainer) {
            const ordersSection = document.getElementById('orders');
            if (ordersSection) {
                const existingContainer = ordersSection.querySelector('.orders-stats');
                if (existingContainer) {
                    const newContainer = document.createElement('div');
                    newContainer.id = 'admin-orders-container';
                    newContainer.className = 'admin-orders-list';
                    existingContainer.insertAdjacentElement('afterend', newContainer);
                    ordersContainer = newContainer;
                }
            }
        }

        if (!ordersContainer) {
            console.error('❌ Orders container bulunamadı!');
            return;
        }

        updateElement('admin-orders-total', orders.length);
        updateElement('admin-orders-pending', orders.filter(o => o.status === 'pending').length);
        updateElement('admin-orders-processing', orders.filter(o => o.status === 'processing').length);
        updateElement('admin-orders-completed', orders.filter(o => o.status === 'completed').length);

        if (orders.length === 0) {
            ordersContainer.innerHTML = `
                <div class="empty-orders">
                    <div class="empty-icon">
                        <i class="fas fa-shopping-cart"></i>
                    </div>
                    <h3>Henüz sipariş yok</h3>
                    <p>Kullanıcılar sipariş verdikçe burada görünecek</p>
                </div>
            `;
            return;
        }

        let ordersHTML = '';
        orders.forEach(order => {
            const orderDate = formatOrderDate(order.created_at);
            const statusClass = getStatusClass(order.status);
            const progress = order.progress || 0;
            const orderId = order.id || 'order_' + (order.timestamp || Date.now());

            // Kullanıcı verilerini al
            const orderUser = order.user || order.first_name + ' ' + order.last_name || order.user_email || 'Bilinmeyen Kullanıcı';
            const orderUserEmail = order.user_email || order.email || 'Email bulunamadı';

            ordersHTML += `
                <div class="order-card" data-order-id="${orderId}" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 16px; padding: 1.5rem; margin-bottom: 1.5rem; transition: all 0.3s ease;">
                    <div class="order-header" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                        <div class="order-info" style="flex: 1;">
                            <h4 style="color: #ffffff; margin: 0 0 0.5rem 0; font-size: 1.1rem;">Sipariş #${orderId}</h4>

                            <div class="order-user-info" style="margin: 0.75rem 0; padding: 0.75rem; background: rgba(0, 212, 170, 0.08); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px;">
                                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                                    <i class="fas fa-user" style="color: #00d4aa; font-size: 0.9rem;"></i>
                                    <span style="color: #ffffff; font-weight: 600; font-size: 0.95rem;">${orderUser}</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                    <i class="fas fa-envelope" style="color: #a0a0a0; font-size: 0.8rem;"></i>
                                    <span style="color: #a0a0a0; font-size: 0.85rem;">${orderUserEmail}</span>
                                </div>
                            </div>

                            ${order.manual_order_number ? `
                            <div class="manual-order-badge" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 6px; padding: 0.5rem; display: inline-block;">
                                <span style="color: #00d4aa; font-size: 0.85rem; font-weight: 600;">
                                    <i class="fas fa-receipt"></i> Order No: ${order.manual_order_number}
                                </span>
                            </div>
                            ` : ''}

                            <div class="platform-info" style="display: flex; align-items: center; gap: 0.5rem; margin: 0.5rem 0;">
                                <i class="${getPlatformIcon(order.platform)}" style="color: #00d4aa;"></i>
                                <span style="color: #ffffff; font-weight: 600;">${order.platform?.toUpperCase() || 'N/A'}</span>
                            </div>
                        </div>
                        <div class="order-status-section" style="text-align: right;">
                            <span class="order-status ${statusClass}" style="padding: 0.5rem 1rem; border-radius: 8px; font-weight: 600; font-size: 0.8rem;">${getStatusText(order.status)}</span>
                            <div style="margin-top: 0.5rem;">
                                <button class="btn btn-outline btn-small" onclick="viewOrderDetails('${orderId}')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                                    <i class="fas fa-eye"></i>
                                    Detaylar
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="order-details" style="margin-bottom: 1rem;">
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Yorum Sayısı:</span>
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${order.comment_count || 0}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Rating:</span>
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${'★'.repeat(order.rating || 0)}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Tutar:</span>
                                <span class="detail-value" style="color: #00d4aa; font-weight: 700; font-size: 0.95rem;">$${order.total_price || order.totalPrice}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Tarih:</span>
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${orderDate}</span>
                            </div>
                            ${getOrderImagesHTML(order)}
                        </div>
                    </div>

                    <div class="order-progress">
                        <div class="progress-info">
                            <span>İlerleme</span>
                            <span class="progress-text">${progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>

                    ${order.shipping_tracking_number || order.manual_order_number || order.shipping_notes ? `
                    <div class="shipping-info" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                        <h5 style="color: #00d4aa; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-truck"></i> Kargo Bilgileri
                        </h5>
                        ${order.manual_order_number ? `
                        <div class="shipping-detail-row">
                            <span class="detail-label">Order No:</span>
                            <span class="detail-value" style="font-family: monospace; color: #00d4aa;">${order.manual_order_number}</span>
                        </div>
                        ` : ''}
                        ${order.shipping_tracking_number ? `
                        <div class="shipping-detail-row">
                            <span class="detail-label">Takip No:</span>
                            <span class="detail-value" style="font-family: monospace; color: #00d4aa;">${order.shipping_tracking_number}</span>
                        </div>
                        ` : ''}
                        <div class="shipping-detail-row">
                            <span class="status ${getShippingStatusClass(order.shipping_status)}">${getShippingStatusText(order.shipping_status)}</span>
                        </div>
                        ${order.shipping_notes ? `
                        <div class="shipping-detail-row">
                            <span class="detail-label">Notlar:</span>
                            <span class="detail-value">${order.shipping_notes}</span>
                        </div>
                        ` : ''}
                    </div>
                    ` : ''}

                    <div class="order-actions">
                        <button class="btn ${order.status === 'pending' ? 'btn-success' : 'btn-outline'} btn-small" 
                                onclick="startOrderProcessing('${orderId}')" 
                                ${order.status !== 'pending' ? 'disabled' : ''}>
                            <i class="fas fa-play"></i>
                            ${order.status === 'pending' ? 'Başlat' : 'Başlatıldı'}
                        </button>
                        <button class="btn btn-primary btn-small" onclick="updateOrderStatus('${orderId}', 'completed')">
                            <i class="fas fa-check"></i>
                            Tamamla
                        </button>
                        <button class="btn btn-danger btn-small" onclick="updateOrderStatus('${orderId}', 'cancelled')">
                            <i class="fas fa-times"></i>
                            İptal Et
                        </button>
                        <button class="btn btn-outline btn-small" onclick="updateShippingInfo('${orderId}')">
                            <i class="fas fa-truck"></i>
                            Kargo
                        </button>
                    </div>
                </div>
            `;
        });

        // Orders container'a CSS stilleri ekle
        ordersContainer.style.cssText = `
            display: grid;
            gap: 1.5rem;
            padding: 1rem 0;
        `;

        ordersContainer.innerHTML = ordersHTML;

    } catch (error) {
        console.error('❌ Sipariş verileri yükleme hatası:', error);
        showAlert('Sipariş verileri yüklenirken hata oluştu', 'error');
    }
}

// Chat Data Functions
function loadChatData() {
    console.log('💬 Chat verileri yükleniyor...');

    const chatData = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');
    const container = document.getElementById('active-chats-container');

    updateElement('chat-count', chatData.length);
    updateElement('pending-chats', chatData.filter(chat => chat.status === 'waiting').length);

    if (!container) return;

    if (chatData.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-comments"></i>
                <h3>Henüz aktif sohbet bulunmuyor</h3>
                <p>Kullanıcılar canlı destek talep ettiğinde burada görünecek.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = chatData.map(chat => `
        <div class="chat-item">
            <div class="chat-info">
                <div class="chat-user">${chat.customerName}</div>
                <div class="chat-message">${chat.lastMessage}</div>
                <div class="chat-time">${chat.startTime}</div>
            </div>
            <div class="chat-actions">
                <span class="chat-status ${chat.status}">${chat.status === 'waiting' ? 'Bekliyor' : 'Aktif'}</span>
                <button class="btn btn-outline btn-small" onclick="respondToChat('${chat.id}')">
                    <i class="fas fa-reply"></i>
                    Cevapla
                </button>
            </div>
        </div>
    `).join('');
}

// Tickets Data Functions
function loadTicketsData() {
    console.log('🎫 Ticket verileri yükleniyor...');

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const container = document.getElementById('admin-tickets-container');

    updateElement('total-tickets', tickets.length);
    updateElement('open-tickets', tickets.filter(t => t.status === 'open').length);

    if (!container) return;

    if (tickets.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-ticket-alt"></i>
                <h3>Henüz destek talebi yok</h3>
                <p>Kullanıcılar destek talebi oluşturduğunda burada görünecek.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = tickets.map(ticket => {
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
            <div class="ticket-card" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem;">
                <div class="ticket-header" style="margin-bottom: 1rem;">
                    <div class="ticket-info">
                        <h4 style="color: #ffffff; margin-bottom: 0.5rem;">🎫 ${ticket.subject}</h4>
                        <div class="ticket-meta" style="display: flex; gap: 1rem; margin-bottom: 0.5rem;">
                            <span style="color: #a0a0a0; font-size: 0.85rem;">ID: ${ticket.id}</span>
                            <span style="color: #00d4aa; background: rgba(0, 212, 170, 0.2); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem;">${categoryText}</span>
                            <span style="padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; ${ticket.priority === 'urgent' ? 'background: rgba(220, 53, 69, 0.2); color: #dc3545;' : ticket.priority === 'high' ? 'background: rgba(255, 193, 7, 0.2); color: #ffc107;' : 'background: rgba(108, 117, 125, 0.2); color: #6c757d;'}">${priorityText}</span>
                        </div>
                        ${ticket.user ? `
                        <div style="margin-bottom: 0.5rem;">
                            <span style="color: #a0a0a0; font-size: 0.85rem;">Kullanıcı: </span>
                            <span style="color: #ffffff; font-weight: 600;">${ticket.user}</span>
                            ${ticket.userEmail ? `<span style="color: #a0a0a0; margin-left: 0.5rem;">(${ticket.userEmail})</span>` : ''}
                        </div>
                        ` : ''}
                        <div class="ticket-status-badge">
                            <span class="status ${statusClass}" style="padding: 0.25rem 0.75rem; border-radius: 6px; font-size: 0.8rem; font-weight: 600;">${statusText}</span>
                        </div>
                    </div>
                </div>

                <div class="ticket-preview" style="margin-bottom: 1rem;">
                    <p style="color: #ffffff; line-height: 1.5; background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px; margin: 0;">${ticket.message.length > 200 ? ticket.message.substring(0, 200) + '...' : ticket.message}</p>
                </div>

                <div class="ticket-footer" style="display: flex; justify-content: space-between; align-items: center;">
                    <div class="ticket-date" style="color: #a0a0a0; font-size: 0.85rem;">
                        <i class="fas fa-calendar" style="margin-right: 0.5rem;"></i>
                        ${createdDate}
                    </div>
                    <div class="ticket-actions" style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-outline btn-small" onclick="viewTicket('${ticket.id}')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                            <i class="fas fa-eye"></i>
                            Görüntüle
                        </button>
                        <button class="btn btn-primary btn-small" onclick="respondToTicket('${ticket.id}')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                            <i class="fas fa-reply"></i>
                            Yanıtla
                        </button>
                        ${ticket.status === 'open' ? `
                        <button class="btn btn-success btn-small" onclick="resolveTicket('${ticket.id}')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                            <i class="fas fa-check"></i>
                            Çöz
                        </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Ticket action functions
function viewTicket(ticketId) {
    console.log('👁️ Ticket görüntüleniyor:', ticketId);

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticket = tickets.find(t => t.id === ticketId);

    if (!ticket) {
        showAlert('Ticket bulunamadı!', 'error');
        return;
    }

    // Ticket detay modalı göster
    showAlert(`Ticket detayları görüntüleniyor: ${ticket.subject}`, 'info');
}

function respondToTicket(ticketId) {
    console.log('📝 Ticket yanıtlanıyor:', ticketId);

    const response = prompt('Ticket yanıtını yazın:');
    if (!response || !response.trim()) {
        return;
    }

    // Ticket'a yanıt ekle
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);

    if (ticketIndex !== -1) {
        if (!tickets[ticketIndex].responses) {
            tickets[ticketIndex].responses = [];
        }

        tickets[ticketIndex].responses.push({
            id: Date.now(),
            message: response.trim(),
            author: 'Admin',
            timestamp: new Date().toISOString()
        });

        tickets[ticketIndex].status = 'in-progress';
        tickets[ticketIndex].updatedAt = new Date().toISOString();

        localStorage.setItem('supportTickets', JSON.stringify(tickets));

        // Dashboard'a sync sinyali gönder
        localStorage.setItem('admin-ticket-sync', JSON.stringify({
            action: 'ticket-updated',
            ticket: tickets[ticketIndex],
            timestamp: Date.now()
        }));

        showAlert('Ticket yanıtı başarıyla gönderildi!', 'success');
        loadTicketsData();
    }
}

function resolveTicket(ticketId) {
    if (!confirm('Bu ticket\'ı çözüldü olarak işaretlemek istediğinizden emin misiniz?')) {
        return;
    }

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);

    if (ticketIndex !== -1) {
        tickets[ticketIndex].status = 'resolved';
        tickets[ticketIndex].updatedAt = new Date().toISOString();

        localStorage.setItem('supportTickets', JSON.stringify(tickets));

        // Dashboard'a sync sinyali gönder
        localStorage.setItem('admin-ticket-sync', JSON.stringify({
            action: 'ticket-updated',
            ticket: tickets[ticketIndex],
            timestamp: Date.now()
        }));

        showAlert('Ticket başarıyla çözüldü!', 'success');
        loadTicketsData();
    }
}

// Content Data Functions
function loadContentData() {
    console.log('📝 İçerik verileri yükleniyor...');

    const savedData = localStorage.getItem('admin-content-data');
    if (savedData) {
        const data = JSON.parse(savedData);

        // Load hero content
        if (data.hero) {
            setValue('hero-title', data.hero.title);
            setValue('hero-description', data.hero.description);
        }

        // Load site settings
        if (data.site) {
            setValue('site-title', data.site.title);
            setValue('site-description', data.site.description);
        }
    }
}

// Settings Data Functions
function loadSettingsData() {
    console.log('⚙️ Ayar verileri yükleniyor...');

    const savedData = localStorage.getItem('admin-settings-data');
    if (savedData) {
        const data = JSON.parse(savedData);

        setValue('contact-email', data.contactEmail || 'info@revumesh.com');
        setValue('contact-phone', data.contactPhone || '+90 XXX XXX XX XX');
    }

    // Sipariş ayarlarını yükle
    loadOrderSettings();
}

// Sipariş ayarları yönetimi
function loadOrderSettings() {
    console.log('📝 Sipariş ayarları yükleniyor...');

    const orderSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');

    // Yorum başına fiyat
    if (orderSettings.perCommentPrice) {
        setValue('admin-per-comment-price', orderSettings.perCommentPrice);
    }

    // İndirim oranları
    if (orderSettings.discountRates) {
        const discountInputs = document.querySelectorAll('.discount-input');
        if (discountInputs.length >= 3) {
            discountInputs[0].value = orderSettings.discountRates.fifteen || 5;
            discountInputs[1].value = orderSettings.discountRates.twentyFive || 10;
            discountInputs[2].value = orderSettings.discountRates.thirty || 15;
        }
    }

    // Yorum seçenekleri ve teslimat seçeneklerini güncelle
    updateDashboardSettings();
}

function saveOrderSettings() {
    console.log('💾 Sipariş ayarları kaydediliyor...');

    const commentOptions = [];
    const commentItems = document.querySelectorAll('.comment-option-item');

    commentItems.forEach(item => {
        const count = parseInt(item.querySelector('.comment-count').value);
        const price = parseFloat(item.querySelector('.price-input').value);

        if (count && price) {
            commentOptions.push({ count, price });
        }
    });

    const deliveryOptions = [];
    const deliveryItems = document.querySelectorAll('.delivery-option-item');

    deliveryItems.forEach(item => {
        const name = item.querySelector('.delivery-name').value;
        const value = item.querySelector('.delivery-value').value;
        const price = parseFloat(item.querySelector('.delivery-price-input').value);

        if (name && value) {
            deliveryOptions.push({ name, value, price: price || 0 });
        }
    });

    const discountInputs = document.querySelectorAll('.discount-input');
    const discountRates = {
        fifteen: parseInt(discountInputs[0]?.value) || 5,
        twentyFive: parseInt(discountInputs[1]?.value) || 10,
        thirty: parseInt(discountInputs[2]?.value) || 15
    };

    const orderSettings = {
        commentOptions,
        deliveryOptions,
        perCommentPrice: parseFloat(getValue('admin-per-comment-price')) || 8,
        discountRates,
        lastUpdated: new Date().toISOString()
    };

    localStorage.setItem('admin-order-settings', JSON.stringify(orderSettings));

    // Dashboard'a güncelleme sinyali gönder
    updateDashboardSettings();

    showAlert('Sipariş ayarları başarıyla kaydedildi! 📝', 'success');
}

function updateDashboardSettings() {
    console.log('🔄 Dashboard ayarları güncelleniyor...');

    const orderSettings = JSON.parse(localStorage.getItem('admin-order-settings') || '{}');

    // Dashboard sync için özel storage key
    localStorage.setItem('dashboard-order-settings', JSON.stringify(orderSettings));

    // Dashboard'a senkronizasyon sinyali gönder
    localStorage.setItem('admin-settings-sync', JSON.stringify({
        action: 'settings-updated',
        settings: orderSettings,
        timestamp: Date.now()
    }));

    // Dashboard fiyat hesaplama senkronizasyonu için ek sinyal
    localStorage.setItem('admin-pricing-sync', JSON.stringify({
        action: 'pricing-updated',
        perCommentPrice: orderSettings.perCommentPrice || 8.0,
        discountRates: orderSettings.discountRates || { fifteen: 5, twentyFive: 10, thirty: 15 },
        commentOptions: orderSettings.commentOptions || [],
        deliveryOptions: orderSettings.deliveryOptions || [],
        timestamp: Date.now()
    }));

    console.log('✅ Dashboard ayarları ve fiyat senkronizasyonu güncellendi');
    console.log('💰 Güncel fiyat ayarları:', {
        perCommentPrice: orderSettings.perCommentPrice || 8.0,
        discountRates: orderSettings.discountRates
    });
}

function addCommentOption() {
    const container = document.getElementById('admin-comment-options');
    const newItem = document.createElement('div');
    newItem.className = 'comment-option-item';

    newItem.innerHTML = `
        <input type="number" class="form-control comment-count" value="20" min="1" max="100">
        <span class="comment-separator">Yorum -</span>
        <span class="comment-price">$</span>
        <input type="number" class="form-control price-input" value="160" min="1" step="0.01">
        <button class="btn btn-danger btn-small remove-option" onclick="removeCommentOption(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;

    container.appendChild(newItem);
    console.log('➕ Yeni yorum seçeneği eklendi');
}

function removeCommentOption(button) {
    const item = button.closest('.comment-option-item');
    if (item && document.querySelectorAll('.comment-option-item').length > 1) {
        item.remove();
        console.log('🗑️ Yorum seçeneği silindi');
    } else {
        showAlert('En az bir yorum seçeneği olmalıdır!', 'warning');
    }
}

function addDeliveryOption() {
    const container = document.getElementById('admin-delivery-options');
    const newItem = document.createElement('div');
    newItem.className = 'delivery-option-item';

    newItem.innerHTML = `
        <input type="text" class="form-control delivery-name" value="Yeni Teslimat" placeholder="Teslimat adı">
        <input type="text" class="form-control delivery-value" value="custom" placeholder="Değer">
        <span class="delivery-separator">-</span>
        <span class="delivery-price">+$</span>
        <input type="number" class="form-control delivery-price-input" value="0" min="0" step="0.01">
        <button class="btn btn-danger btn-small remove-delivery" onclick="removeDeliveryOption(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;

    container.appendChild(newItem);
    console.log('➕ Yeni teslimat seçeneği eklendi');
}

function removeDeliveryOption(button) {
    const item = button.closest('.delivery-option-item');
    if (item && document.querySelectorAll('.delivery-option-item').length > 1) {
        item.remove();
        console.log('🗑️ Teslimat seçeneği silindi');
    } else {
        showAlert('En az bir teslimat seçeneği olmalıdır!', 'warning');
    }
}

// New Members Data Functions
function loadNewMembersData() {
    console.log('👥 Yeni üye verileri yükleniyor...');

    const newMembersGrid = document.getElementById('new-members-grid');
    if (!newMembersGrid) return;

    // Get all users
    const mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
    const authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
    const allUsers = [...mainUsers, ...authUsers];

    // Filter users from last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newMembers = allUsers.filter(user => {
        const userDate = new Date(user.registrationDate || user.createdAt || Date.now());
        return userDate >= sevenDaysAgo;
    });

    // Sort by registration date (newest first)
    newMembers.sort((a, b) => {
        const dateA = new Date(a.registrationDate || a.createdAt || 0);
        const dateB = new Date(b.registrationDate || b.createdAt || 0);
        return dateB - dateA;
    });

    console.log('👥 Yeni üyeler:', newMembers.length, 'adet');

    // Setup filter buttons
    setupNewMembersFilters(newMembers);

    // Display new members
    displayNewMembers(newMembers, 'all');

    // Update stats
    updateNewMembersStats(newMembers);
}

function setupNewMembersFilters(allNewMembers) {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');

            const filter = this.getAttribute('data-filter');
            displayNewMembers(allNewMembers, filter);
        });
    });
}

function displayNewMembers(allNewMembers, filter) {
    const newMembersGrid = document.getElementById('new-members-grid');
    if (!newMembersGrid) return;

    let filteredMembers = [...allNewMembers];

    // Apply filter
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch(filter) {
        case 'today':
            filteredMembers = allNewMembers.filter(user => {
                const userDate = new Date(user.registrationDate || user.createdAt);
                return userDate >= today;
            });
            break;
        case 'week':
            // Already filtered for 7 days
            break;
        case 'pending':
            filteredMembers = allNewMembers.filter(user => user.status !== 'Aktif');
            break;
    }

    if (filteredMembers.length === 0) {
        newMembersGrid.innerHTML = `
            <div class="empty-new-members" style="grid-column: 1 / -1;">
                <div class="empty-icon">
                    <i class="fas fa-user-plus"></i>
                </div>
                <h3>Yeni üye bulunamadı</h3>
                <p>Seçilen filtreye uygun yeni üye bulunmuyor.</p>
            </div>
        `;
        return;
    }

    newMembersGrid.innerHTML = filteredMembers.map(member => {
        const memberName = member.fullName || (member.firstName && member.lastName ? 
            member.firstName + ' ' + member.lastName : '') || member.name || 'Bilinmiyor';
        const memberEmail = member.email || 'Bilinmiyor';
        const memberPhone = member.phone || 'Belirtilmemiş';
        const memberPlan = member.plan || 'Basic';
        const memberStatus = member.status || 'Onay Bekliyor';
        const memberId = member.id || member.email || Date.now();

        const registerDate = new Date(member.registrationDate || member.createdAt);
        const timeAgo = getTimeAgo(registerDate);

        const isToday = registerDate.toDateString() === new Date().toDateString();
        const statusClass = memberStatus === 'Aktif' ? 'approved' : 'pending';

        return `
            <div class="new-member-card ${statusClass}" data-member-id="${memberId}">
                <div class="member-time">${timeAgo}</div>

                <div class="member-header">
                    <div class="member-avatar">
                        ${memberName.charAt(0).toUpperCase()}
                    </div>
                    <div class="member-info">
                        <h4>${memberName}</h4>
                        <p class="member-email">${memberEmail}</p>
                    </div>
                </div>

                <div class="member-details">
                    <div class="detail-row">
                        <span class="detail-label">Telefon:</span>
                        <span class="detail-value">${memberPhone}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Plan:</span>
                        <span class="detail-value plan ${memberPlan.toLowerCase()}">${memberPlan}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Durum:</span>
                        <span class="member-status ${statusClass}">${memberStatus}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Kayıt:</span>
                        <span class="detail-value">${registerDate.toLocaleDateString('tr-TR')} ${registerDate.toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'})}</span>
                    </div>
                </div>

                <div class="member-actions">
                    ${memberStatus !== 'Aktif' ? `
                        <button class="action-btn approve" onclick="approveMember('${memberId}')">
                            <i class="fas fa-check"></i>
                            Onayla
                        </button>
                        <button class="action-btn reject" onclick="rejectMember('${memberId}')">
                            <i class="fas fa-times"></i>
                            Reddet
                        </button>
                    ` : `
                        <button class="action-btn view" onclick="viewUserDetails('${memberId}')">
                            <i class="fas fa-eye"></i>
                            Detaylar
                        </button>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

function updateNewMembersStats(newMembers) {
    if (!newMembers) {
        // Load data if not provided
        const mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
        const authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
        const allUsers = [...mainUsers, ...authUsers];

        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        newMembers = allUsers.filter(user => {
            const userDate = new Date(user.registrationDate || user.createdAt || Date.now());
            return userDate >= sevenDaysAgo;
        });
    }

    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const todayMembers = newMembers.filter(user => {
        const userDate = new Date(user.registrationDate || user.createdAt);
        return userDate >= todayStart;
    });

    updateElement('new-members-today', todayMembers.length);
    updateElement('new-members-week', newMembers.length);
}

function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dk önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays === 1) return 'Dün';
    return `${diffDays} gün önce`;
}

function getOrderImagesHTML(order) {
    // Hem eski 'images' hem de yeni 'uploaded_images' field'ını kontrol et
    let images = order.images || [];

    // uploaded_images field'ından resimleri al
    if (order.uploaded_images) {
        try {
            const uploadedImages = JSON.parse(order.uploaded_images);
            if (Array.isArray(uploadedImages)) {
                const uploadedImageUrls = uploadedImages.map(img => img.url || img);
                images = [...images, ...uploadedImageUrls];
            }
        } catch (e) {
            console.error('❌ Uploaded images parse hatası:', e);
        }
    }

    if (!images || images.length === 0) {
        return '';
    }

    const imagesHtml = images.map(image => `
        <img src="${image}" alt="Sipariş Resmi" style="width: 60px; height: 60px; object-fit: cover; border-radius: 6px; margin-right: 0.5rem; border: 2px solid #00d4aa;">
    `).join('');

    return `
        <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px; align-items: center;">
            <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">📷 Yüklenen Resimler:</span>
            <div class="detail-value" style="display: flex; flex-wrap: wrap;">
                ${imagesHtml}
            </div>
        </div>
    `;
}

// Platform chart başlatma
function initializePlatformChart() {
    const ctx = document.getElementById('platformChart');
    if (ctx && typeof Chart !== 'undefined') {
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Etsy', 'eBay', 'Fiverr'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: [
                        'rgba(255, 165, 0, 0.8)',
                        'rgba(0, 123, 255, 0.8)',
                        'rgba(40, 167, 69, 0.8)'
                    ],
                    borderColor: [
                        '#ffa500',
                        '#007bff',
                        '#28a745'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            padding: 20
                        }
                    }
                }
            }
        });
    }
}

// Admin panel için yavaş ve kontrollü progress simülasyonu
function startOrderProgressSimulation(orderId) {
    console.log(`📈 Admin panel: Sipariş ${orderId} için YAVAS progress simülasyonu başlatılıyor...`);

    let currentProgress = 5; // Daha düşük başlangıç
    let lastUIUpdate = 0;

    const progressInterval = setInterval(() => {
        if (currentProgress < 100) {
            // Çok daha yavaş artış: 1-4% arası
            const increment = Math.random() * 3 + 1; // 1-4% arası artış
            currentProgress += increment;

            if (currentProgress > 100) currentProgress = 100;

            const progressPercent = Math.floor(currentProgress);

            // Local storage güncelle (her seferinde değil, belirli aralıklarla)
            if (progressPercent % 5 === 0 || progressPercent >= 100) {
                updateOrderProgressInStorage(orderId, progressPercent);
            }

            console.log(`📊 Progress güncellendi: Sipariş ${orderId} - ${progressPercent}%`);

            // Milestone bildirimleri (sadece önemli aşamalarda)
            if ([20, 40, 60, 80].includes(progressPercent)) {
                const milestoneMessages = {
                    20: 'Siparişin analiz edildi',
                    40: 'Yorumlar hazırlanıyor',
                    60: 'Yorumlar gönderilmeye başlandı',
                    80: 'Son yorumlar işleniyor'
                };
                addAdminNotification('order', `📊 Sipariş #${orderId}: %${progressPercent} - ${milestoneMessages[progressPercent]}`, orderId);
            } else if (progressPercent >= 100) {
                addAdminNotification('order', `🎉 Sipariş #${orderId}: Tamamlandı! Tüm yorumlar başarıyla gönderildi`, orderId);
                showAlert(`🎉 Sipariş #${orderId} tamamlandı!`, 'success');
            }

            // UI güncellemesini kontrollü yap (yanıp sönmeyi önlemek için)
            const now = Date.now();
            if (now - lastUIUpdate > 3000 || progressPercent >= 100) { // 3 saniyede bir güncelle
                lastUIUpdate = now;

                if (currentSection === 'orders') {
                    // Sadece o siparişin progress bar'ını güncelle, tüm listeyi yeniden yükleme
                    updateSingleOrderProgressOnly(orderId, progressPercent);
                }
            }

        } else {
            clearInterval(progressInterval);
            console.log(`✅ Progress simülasyonu tamamlandı: ${orderId}`);
        }
    }, 4000 + Math.random() * 2000); // 4-6 saniye arası (çok daha yavaş)
}

// Sadece progress bar'ı güncelleyen optimized fonksiyon
function updateSingleOrderProgressOnly(orderId, progress) {
    const orderCard = document.querySelector(`.order-card[data-order-id="${orderId}"]`);
    if (!orderCard) return;

    const progressBarFill = orderCard.querySelector('.progress-fill');
    const progressText = orderCard.querySelector('.order-progress .progress-info span:last-child');

    if (progressBarFill) {
        progressBarFill.style.width = `${progress}%`;
        progressBarFill.style.transition = 'width 1s ease-in-out'; // Smooth transition
    }

    if (progressText) {
        progressText.textContent = `${progress}%`;
    }

    console.log(`🎨 Sadece progress bar güncellendi: ${orderId} - ${progress}%`);
}

// Storage güncelleme helper
function updateOrderProgressInStorage(orderId, progress) {
    const status = progress >= 100 ? 'completed' : 'processing';

    // User orders güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const userOrderIndex = userOrders.findIndex(order => order.id == orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].progress = progress;
        userOrders[userOrderIndex].status = status;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
    }

    // Admin orders güncelle
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].progress = progress;
        adminOrders[adminOrderIndex].status = status;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
    }
}

function approveMember(memberId) {
    if (confirm('Bu üyeyi onaylamak istediğinizden emin misiniz?')) {
        console.log('🔄 Onaylama işlemi başlatılıyor, Üye ID:', memberId);

        // Update member status via API
        fetch('/api/admin/users/approve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: memberId })
        })
        .then(response => {
            console.log('API Response Status:', response.status);
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Onaylama başarısız!');
                });
            }
            return response.json();
        })
        .then(data => {
            console.log('✅ Onaylama başarılı:', data);
            showAlert(data.message || 'Üye başarıyla onaylandı! 🎉', 'success');

            // Refresh all data
            loadUsersData();
            loadNewMembersData();
            loadDashboardData();
        })
        .catch(error => {
            console.error('❌ Onaylama hatası:', error);
            showAlert(error.message || 'Üye onaylanırken bir hata oluştu.', 'error');
        });
    }
}

function approveUser(userId) {
    console.log('🔄 approveUser çağrıldı, User ID:', userId);
    approveMember(userId);
}

function rejectMember(memberId) {
    if (confirm('Bu üyeyi reddetmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) {
        console.log('🔄 Reddetme işlemi başlatılıyor, Üye ID:', memberId);

        // Remove member via API
        fetch('/api/admin/users/reject', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: memberId })
        })
        .then(response => {
            console.log('API Response Status:', response.status);
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Reddetme başarısız!');
                });
            }
            return response.json();
        })
        .then(data => {
            console.log('✅ Reddetme başarılı:', data);
            showAlert(data.message || 'Üye başarıyla reddedildi.', 'success');

            // Refresh all data
            loadUsersData();
            loadNewMembersData();
            loadDashboardData();
        })
        .catch(error => {
            console.error('❌ Reddetme hatası:', error);
            showAlert(error.message || 'Üye reddedilirken bir hata oluştu.', 'error');
        });
    }
}

// SEO Data Functions
function loadSeoData() {
    console.log('🔍 SEO verileri yükleniyor...');

    const savedData = localStorage.getItem('admin-seo-data');
    if (savedData) {
        const data = JSON.parse(savedData);

        setValue('meta-title', data.metaTitle || 'Revumesh - E-ticaret Başarısı');
        setValue('meta-description', data.metaDescription || 'Etsy, eBay ve Fiverr\'da satışlarınızı artırın!');
    }
}

// Save Function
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

    // Show loading state
    saveBtn.classList.add('loading');
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    saveBtn.disabled = true;

    // Collect form data
    const adminData = {
        hero: {
            title: getValue('hero-title'),
            description: getValue('hero-description')
        },
        site: {
            title: getValue('site-title'),
            description: getValue('site-description')
        },
        contact: {
            email: getValue('contact-email'),
            phone: getValue('contact-phone')
        },
        seo: {
            metaTitle: getValue('meta-title'),
            metaDescription: getValue('meta-description')
        },
        lastUpdated: new Date().toISOString()
    };

    // Simulate saving process
    setTimeout(() => {
        try {
            localStorage.setItem('admin-content-data', JSON.stringify(adminData));
            localStorage.setItem('admin-settings-data', JSON.stringify(adminData.contact));
            localStorage.setItem('admin-seo-data', JSON.stringify(adminData.seo));

            // Sipariş ayarlarını da kaydet
            saveOrderSettings();

            // Success state
            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Başarıyla Kaydedildi!';
            saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            saveBtn.disabled = false;

            showAlert('Tüm değişiklikler başarıyla kaydedildi! 🎉', 'success');

            console.log('✅ Veriler başarıyla kaydedildi');

            // Reset button after 3 seconds
            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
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

// Shipping status helper functions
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

function getShippingStatusClass(status) {
    const classMap = {
        'not_shipped': 'not-shipped',
        'preparing': 'preparing',
        'shipped': 'shipped',
        'in_transit': 'in-transit',
        'delivered': 'delivered'
    };
    return classMap[status] || 'unknown';
}

// Utility Functions
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function updateUserCount(count) {
    const userCountElement = document.getElementById('user-count');
    if (userCountElement) {
        userCountElement.textContent = count;
    }
    console.log('📊 Kullanıcı sayısı güncellendi:', count);
}

function getValue(id) {
    const element = document.getElementById(id);
    if (element) {
        return element.value || '';
    }
    return '';
}

function setValue(id, value) {
    const element = document.getElementById(id);
    if (element && value !== undefined && value !== null) {
        element.value = value;
    }
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'Beklemede',
        'processing': 'İşlemde',
        'completed': 'Tamamlandı',
        'cancelled': 'İptal Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getStatusClass(status) {
    const classMap = {
        'pending': 'pending',
        'processing': 'processing',
        'completed': 'completed',
        'cancelled': 'cancelled'
    };
    return classMap[status] || 'pending';
}

function getPlatformIcon(platform) {
    const iconMap = {
        'etsy': 'fas fa-shopping-bag',
        'ebay': 'fas fa-gavel',
        'fiverr': 'fas fa-briefcase'
    };
    return iconMap[platform] || 'fas fa-shopping-cart';
}

function formatOrderDate(dateString) {
    if (!dateString) return 'Bilinmiyor';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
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
    const contentArea = document.querySelector('.dashboard-content');
    if (contentArea) {
        contentArea.insertBefore(alert, contentArea.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);

        console.log(`📢 Alert gösterildi: ${type} - ${message}`);
    }
}

// Action Functions
async function viewUserDetails(userId) {
    try {
        // Fetch user details from API
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Kullanıcı verileri alınamadı');
        }

        const data = await response.json();
        const users = data.users || [];

        // Find user by ID (convert both to string for comparison)
        const user = users.find(u => 
            String(u.id) === String(userId) || 
            u.email === userId
        );

        if (!user) {
            showAlert('Kullanıcı bulunamadı!', 'error');
            return;
        }

        // Show user details modal
        showUserDetailsModal(user);

    } catch (error) {
        console.error('❌ Kullanıcı detayları yüklenirken hata:', error);
        showAlert('Kullanıcı detayları yüklenirken hata oluştu: ' + error.message, 'error');
        return;
    }
}

function showUserDetailsModal(user) {
    console.log('📄 Kullanıcı detayları modalı gösteriliyor:', user.id);

    const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Bilinmiyor';
    const userEmail = user.email || 'Email bulunamadı';
    const userPhone = user.phone || 'Telefon bulunamadı';
    const userPlan = user.plan || 'Basic';
    const userStatus = user.status || 'active';
    const userDate = user.created_at ? new Date(user.created_at).toLocaleDateString('tr-TR') : 'Bilinmiyor';

    const statusText = userStatus === 'active' ? 'Aktif' : 
                        userStatus === 'pending' ? 'Onay Bekliyor' : 'Pasif';
    const statusClass = userStatus === 'active' ? 'active' : 
                        userStatus === 'pending' ? 'pending' : 'inactive';

    const modalHTML = `
        <div class="user-details-modal-overlay" id="userDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="user-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 500px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0;">👤 Kullanıcı Detayları</h3>
                    <button onclick="closeUserDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <div style="text-align: center; margin-bottom: 2rem;">
                        <div style="width: 100px; height: 100px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #0a0b1e; font-size: 3rem; font-weight: 700; margin: 0 auto 1rem;">
                            ${userName.charAt(0).toUpperCase()}
                        </div>
                        <h4 style="color: #ffffff; margin-bottom: 0.5rem;">${userName}</h4>
                        <p style="color: #a0a0a0; font-size: 0.9rem;">${userEmail}</p>
                    </div>
                    <div style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 1.5rem;">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;">
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Telefon:</span>
                                <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;">${userPhone}</div>
                            </div>
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Plan:</span>
                                <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;"><span class="plan ${userPlan.toLowerCase()}">${userPlan}</span></div>
                            </div>
                        </div>
                        <div>
                            <span style="color: #a0a0a0; font-size: 0.9rem;">Durum:</span>
                            <div style="margin-top: 0.25rem;"><span class="status ${statusClass}">${statusText}</span></div>
                        </div>
                        <div style="margin-top: 1.5rem;">
                            <span style="color: #a0a0a0; font-size: 0.9rem;">Kayıt Tarihi:</span>
                            <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;">${userDate}</div>
                        </div>
                    </div>
                    <div style="display: flex; justify-content: center; margin-top: 2rem;">
                        <button class="btn btn-primary btn-large" onclick="editUser('${user.id || user.email}')">
                            <i class="fas fa-edit"></i> Kullanıcıyı Düzenle
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeUserDetailsModal() {
    const modal = document.getElementById('userDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function editUser(userId) {
    console.log('✏️ Kullanıcı düzenleme:', userId);

    const modalHTML = `
        <div class="edit-user-modal-overlay" id="editUserModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="edit-user-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 500px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0;">👤 Kullanıcı Düzenle</h3>
                    <button onclick="closeEditUserModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="editUserForm">
                        <input type="hidden" id="editUserId" value="${userId}">
                        <div class="form-group">
                            <label>Ad Soyad</label>
                            <input type="text" class="form-control" id="editUserFirstName" placeholder="Ad">
                            <input type="text" class="form-control" id="editUserLastName" placeholder="Soyad">
                        </div>
                        <div class="form-group">
                            <label>E-posta</label>
                            <input type="email" class="form-control" id="editUserEmail" placeholder="E-posta adresi">
                        </div>
                        <div class="form-group">
                            <label>Telefon</label>
                            <input type="tel" class="form-control" id="editUserPhone" placeholder="Telefon numarası">
                        </div>
                        <div class="form-group">
                            <label>Plan</label>
                            <select class="form-control" id="editUserPlan">
                                <option value="basic">Basic</option>
                                <option value="pro">Pro</option>
                                <option value="premium">Premium</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Durum</label>
                            <select class="form-control" id="editUserStatus">
                                <option value="active">Aktif</option>
                                <option value="pending">Onay Bekliyor</option>
                                <option value="inactive">Pasif</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Yeni Şifre (Opsiyonel)</label>
                            <div class="input-wrapper" style="position: relative;">
                                <i class="fas fa-lock input-icon"></i>
                                <input type="password" class="form-control" id="editUserPassword" placeholder="Yeni şifre girin">
                                <button type="button" class="password-toggle" onclick="togglePasswordVisibility('editUserPassword')">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </div>
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem;">
                            <button type="button" class="btn btn-outline" onclick="closeEditUserModal()">İptal</button>
                            <button type="submit" class="btn btn-primary">Kaydet</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Fetch current user data and pre-fill form
    fetch('/api/admin/users').then(res => res.json()).then(data => {
        const user = data.users.find(u => String(u.id) === String(userId) || u.email === userId);
        if (user) {
            document.getElementById('editUserId').value = user.id;
            document.getElementById('editUserFirstName').value = user.first_name || '';
            document.getElementById('editUserLastName').value = user.last_name || '';
            document.getElementById('editUserEmail').value = user.email || '';
            document.getElementById('editUserPhone').value = user.phone || '';
            document.getElementById('editUserPlan').value = user.plan || 'basic';
            document.getElementById('editUserStatus').value = user.status || 'active';
        }
    });

    // Form submit handler
    document.getElementById('editUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveUserChanges(userId);
    });
}

function closeEditUserModal() {
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.remove();
    }
}

function saveUserChanges(userId) {
    console.log('💾 Kullanıcı değişiklikleri kaydediliyor:', userId);

    const newPassword = document.getElementById('editUserPassword').value;

    const formData = {
        id: document.getElementById('editUserId').value,
        firstName: document.getElementById('editUserFirstName').value,
        lastName: document.getElementById('editUserLastName').value,
        email: document.getElementById('editUserEmail').value,
        phone: document.getElementById('editUserPhone').value,
        plan: document.getElementById('editUserPlan').value,
        status: document.getElementById('editUserStatus').value
    };

    // Şifre alanı dolu ise ekle
    if (newPassword && newPassword.trim() !== '') {
        formData.password = newPassword.trim();
    }

    // Backend API'ye güncelleme gönder
    fetch('/api/admin/users/update', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert(data.message || 'Kullanıcı bilgileri güncellendi!', 'success');
            loadUsersData();
            loadDashboardData();
        } else {
            showAlert(data.error || 'Güncelleme başarısız!', 'error');
        }
    })
    .catch(error => {
        console.error('❌ Kullanıcı güncelleme hatası:', error);
        showAlert('Güncelleme sırasında hata oluştu!', 'error');
    });

    closeEditUserModal();
}

// Şifre değiştirme fonksiyonu
function changeUserPassword(userId) {
    console.log('🔑 Kullanıcı şifresi değiştiriliyor:', userId);

    const modalHTML = `
        <div class="password-change-modal-overlay" id="passwordChangeModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="password-change-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 450px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-key"></i> Şifre Değiştir
                    </h3>
                    <button onclick="closePasswordChangeModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="passwordChangeForm">
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="color: #ffffff; margin-bottom: 0.5rem; display: block;">Yeni Şifre</label>
                            <div class="input-wrapper" style="position: relative;">
                                <i class="fas fa-lock" style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #a0a0a0;"></i>
                                <input type="password" id="newPassword" class="form-control" placeholder="Yeni şifre girin" style="width: 100%; background: rgba(51, 51, 68, 0.4); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; padding: 12px 40px; color: #ffffff; padding-right: 50px;">
                                <button type="button" class="password-toggle" onclick="togglePasswordVisibility('newPassword')" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #a0a0a0; cursor: pointer;">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </div>
                        </div>
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="color: #ffffff; margin-bottom: 0.5rem; display: block;">Şifre Tekrar</label>
                            <div class="input-wrapper" style="position: relative;">
                                <i class="fas fa-lock" style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #a0a0a0;"></i>
                                <input type="password" id="confirmPassword" class="form-control" placeholder="Şifreyi tekrar girin" style="width: 100%; background: rgba(51, 51, 68, 0.4); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; padding: 12px 40px; color: #ffffff; padding-right: 50px;">
                                <button type="button" class="password-toggle" onclick="togglePasswordVisibility('confirmPassword')" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #a0a0a0; cursor: pointer;">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </div>
                        </div>
                        <div style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
                            <small style="color: #00d4aa; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-info-circle"></i>
                                Şifre en az 6 karakter olmalıdır
                            </small>
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem;">
                            <button type="button" class="btn btn-outline" onclick="closePasswordChangeModal()">İptal</button>
                            <button type="submit" class="btn btn-success" style="flex: 1;">Şifreyi Değiştir</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('passwordChangeForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitPasswordChange(userId);
    });
}

function closePasswordChangeModal() {
    const modal = document.getElementById('passwordChangeModal');
    if (modal) {
        modal.remove();
    }
}

function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const button = input.parentElement.querySelector('.password-toggle');
    const icon = button.querySelector('i');

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

async function submitPasswordChange(userId) {
    const newPassword = document.getElementById('newPassword').value.trim();
    const confirmPassword = document.getElementById('confirmPassword').value.trim();

    // Validation
    if (!newPassword || !confirmPassword) {
        showAlert('Lütfen tüm alanları doldurun!', 'error');
        return;
    }

    if (newPassword.length < 6) {
        showAlert('Şifre en az 6 karakter olmalıdır!', 'error');
        return;
    }

    if (newPassword !== confirmPassword) {
        showAlert('Şifreler eşleşmiyor!', 'error');
        return;
    }

    const submitBtn = document.querySelector('#passwordChangeForm button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Değiştiriliyor...';
    submitBtn.disabled = true;

    try {
        const response = await fetch('/api/admin/users/change-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: userId,
                newPassword: newPassword
            })
        });

        const data = await response.json();

        if (response.ok) {
            showAlert(data.message || 'Şifre başarıyla değiştirildi!', 'success');
            closePasswordChangeModal();

            // Refresh users data
            loadUsersData();
        } else {
            showAlert(data.error || 'Şifre değiştirme başarısız!', 'error');
        }
    } catch (error) {
        console.error('❌ Şifre değiştirme hatası:', error);
        showAlert('Şifre değiştirme sırasında hata oluştu!', 'error');
    } finally {
        submitBtn.innerHTML = 'Şifreyi Değiştir';
        submitBtn.disabled = false;
    }
}

// Sipariş başlatma özel fonksiyonu
async function startOrderProcessing(orderId) {
    console.log('▶️ Sipariş başlatılıyor:', orderId);

    // Başlat butonunu bulup loading durumu göster
    const startButton = document.querySelector(`[onclick*="startOrderProcessing('${orderId}')"]`);
    if (startButton) {
        startButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Başlatılıyor...';
        startButton.disabled = true;
        startButton.style.opacity = '0.7';
    }

    // Sipariş bilgilerini al
    const orders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const order = orders.find(o => o.id == orderId);

    // Hemen status'u processing olarak güncelle ve progress'i 15% yap
    console.log('🚀 Sipariş durumu processing olarak güncelleniyor...');
    updateOrderStatusLocal(orderId, 'processing', 15);

    // Baş başarı bildirimi göster
    showAlert(`🚀 Sipariş #${orderId} başarıyla başlatıldı! İşleme alınıyor...`, 'success');

    // Admin bildirimi ekle
    addAdminNotification(
        'order', 
        `✅ Sipariş #${orderId} başarıyla başlatıldı ve işleme alındı!`,
        orderId
    );

    // OneSignal bildirimi gönder (müşteriye) - her yorum detayı güncellendiğinde
    if (window.oneSignalService && order && order.user_email) {
        try {
            const filledCount = order.comment_details?.length || 0;
            const totalCount = order.comment_count || 0;

            // Yorum detayları güncellendiğinde özel bildirim gönder
            await window.oneSignalService.sendCommentDetailsUpdateNotification(
                order, 
                filledCount,
                totalCount,
                order.user_email
            );
            console.log('📱 OneSignal yorum detayları bildirimi müşteriye gönderildi');
        } catch (error) {
            console.error('❌ OneSignal yorum detayları bildirim hatası:', error);
        }
    }

    // Progress'i yorum detaylarına göre hesapla
    console.log('📈 Progress yorum detaylarına göre hesaplanıyor...');
    await updateProgressBasedOnComments(orderId);

    // Dashboard'a anında progress güncellemesi gönder
    setTimeout(() => {
        localStorage.setItem('admin-progress-update', JSON.stringify({
            action: 'progress-update',
            orderId: orderId,
            progress: 15,
            status: 'processing',
            timestamp: Date.now()
        }));
    }, 100);

    try {
        // Backend API'ye başlatma isteği gönder (arka planda)
        const response = await fetch('/api/admin/orders/start', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                action: 'start_processing'
            })
        });

        if (response.ok) {
            const result = await response.json();
            console.log('✅ API yanıtı başarılı:', result);
        } else {
            console.log('⚠️ API hatası, local işlem devam ediyor');
        }

    } catch (error) {
        console.error('❌ Sipariş başlatma API hatası:', error);
        console.log('⚠️ Local işlem devam ediyor');
    }

    // UI'yi hemen yenile
    setTimeout(async () => {
        await loadOrdersData();
        console.log('📦 Admin panel sipariş listesi yenilendi');
    }, 300);
}

// Progress hesaplaması - yorum detaylarına göre
async function calculateOrderProgress(orderId) {
    try {
        // API'den sipariş bilgilerini al
        const response = await fetch('/api/admin/orders');
        if (!response.ok) {
            throw new Error('API çağrısı başarısız');
        }

        const data = await response.json();
        const order = data.orders.find(o => String(o.id) === String(orderId));

        if (!order) {
            console.warn(`⚠️ Sipariş bulunamadı: ${orderId}`);
            return 0;
        }

        const totalComments = order.comment_count || 0;
        const filledComments = order.comment_details ? order.comment_details.length : 0;

        if (totalComments === 0) {
            return 0; // Yorum sayısı 0 ise progress 0
        }

        // Progress hesaplama: (girilen yorum detayları / toplam yorum) * 100
        const progressPercent = Math.floor((filledComments / totalComments) * 100);

        console.log(`📊 Progress hesaplama: ${orderId} - ${filledComments}/${totalComments} = %${progressPercent}`);

        return progressPercent;

    } catch (error) {
        console.error('❌ Progress hesaplama hatası:', error);
        return 0;
    }
}

// Yorum detaylarına göre progress güncelleme
async function updateProgressBasedOnComments(orderId) {
    try {
        const calculatedProgress = await calculateOrderProgress(orderId);
        const status = calculatedProgress >= 100 ? 'completed' : calculatedProgress > 0 ? 'processing' : 'pending';

        // Progress'i güncelle
        updateOrderProgressLocal(orderId, calculatedProgress, status);

        // Bildiri gönder
        if (calculatedProgress >= 100) {
            addAdminNotification('order', `🎉 Sipariş #${orderId}: Tamamlandı! Tüm yorum detayları girildi`, orderId);
            showAlert(`🎉 Sipariş #${orderId} tamamlandı! Tüm yorum bilgileri girildi.`, 'success');
        } else if (calculatedProgress > 0) {
            addAdminNotification('order', `📊 Sipariş #${orderId}: %${calculatedProgress} tamamlandı`, orderId);
        }

        // UI'yi güncelle
        if (currentSection === 'orders') {
            setTimeout(() => {
                updateSingleOrderProgress(orderId, calculatedProgress, status);
            }, 300);
        }

        return calculatedProgress;

    } catch (error) {
        console.error('❌ Progress güncelleme hatası:', error);
        return 0;
    }
}

// Progress simülasyonu başlat (artık sadece başlangıçta kullanılacak)
function startOrderProgressSimulation(orderId) {
    console.log(`📈 Sipariş ${orderId} için progress yorum detaylarına göre hesaplanacak...`);

    // Başlangıçta progress'i hesapla
    updateProgressBasedOnComments(orderId);

    // Bildiri gönder
    addAdminNotification('order', `✅ Sipariş #${orderId} başlatıldı! Yorum detayları girildikçe ilerleme güncellenecek`, orderId);
}

// Progress güncelleme helper fonksiyonu
async function updateOrderProgressLocal(orderId, progress, status) {
    // Backend API'ye progress güncellemeyi gönder
    fetch('/api/admin/orders/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            progress: progress,
            status: status
        })
    }).catch(error => {
        console.log('⚠️ API progress güncelleme hatası:', error);
    });

    // Local storage güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    const userOrderIndex = userOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].progress = progress;
        userOrders[userOrderIndex].status = status;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        console.log(`📊 User order ${orderId} progress: ${progress}%`);

        // OneSignal bildirimi gönder (müşteriye) - sadece önemli milestone'larda
        if (window.oneSignalService && userOrders[userOrderIndex].user_email && 
            (progress % 25 === 0 || progress >= 100)) {
            try {
                await window.oneSignalService.sendProgressUpdateNotification(
                    userOrders[userOrderIndex], 
                    progress, 
                    userOrders[userOrderIndex].user_email
                );
                console.log('📱 OneSignal progress bildirimi müşteriye gönderildi');
            } catch (error) {
                console.error('❌ OneSignal progress bildirim hatası:', error);
            }
        }
    } else {
        console.log(`⚠️ User order ${orderId} bulunamadı`);
    }

    // Admin orders'ı güncelle
    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].progress = progress;
        adminOrders[adminOrderIndex].status = status;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
        console.log(`📊 Admin order ${orderId} progress: ${progress}%`);
    } else {
        console.log(`⚠️ Admin order ${orderId} bulunamadı`);
    }

    // Dashboard'a real-time progress güncellemesi gönder
    const progressUpdate = {
        action: 'progress-update',
        orderId: orderId,
        progress: progress,
        status: status,
        timestamp: Date.now()
    };
    localStorage.setItem('admin-progress-update', JSON.stringify(progressUpdate));
    localStorage.setItem('dashboard-sync-progress', JSON.stringify(progressUpdate));
    localStorage.setItem('order-progress-sync', JSON.stringify(progressUpdate));

    // Dashboard'a senkronizasyon sinyali gönder
    localStorage.setItem('admin-order-update', JSON.stringify({
        action: 'order-progress',
        orderId: orderId,
        progress: progress,
        status: status,
        timestamp: Date.now()
    }));

    // Custom event dispatch (same-tab communication)
    const event = new CustomEvent('adminProgressUpdate', {
        detail: {
            orderId: orderId,
            progress: progress,
            status: status,
            timestamp: Date.now()
        }
    });
    window.dispatchEvent(event);

    console.log(`🔄 Dashboard'a progress güncellemesi gönderildi: Sipariş ${orderId} - ${progress}%`);
}

// Tek bir siparişin ilerlemesini güncellemek için yardımcı fonksiyon
function updateSingleOrderProgress(orderId, progress, status) {
    const orderCard = document.querySelector(`.order-card[data-order-id="${orderId}"]`);
    if (!orderCard) return;

    const statusClass = getStatusClass(status);
    const statusText = getStatusText(status);

    // Progress bar'ı güncelle
    const progressBarFill = orderCard.querySelector('.progress-fill');
    if (progressBarFill) {
        progressBarFill.style.width = `${progress}%`;
        progressBarFill.style.transition = 'width 0.3s ease';
    }

    // Progress metnini güncelle
    const progressTextElement = orderCard.querySelector('.order-progress .progress-info span:last-child');
    if (progressTextElement) {
        progressTextElement.textContent = `${progress}%`;
    }

    // Durum etiketini güncelle
    const statusBadge = orderCard.querySelector('.order-status');
    if (statusBadge) {
        statusBadge.textContent = statusText;
        statusBadge.className = `order-status ${statusClass}`; // Update classes
    }

    // İlerleme metnini güncelle
    const progressStatusText = orderCard.querySelector('.order-progress > div:last-child');
    if (progressStatusText) {
        progressStatusText.textContent = 
            (progress >= 100 ? '🎉 Sipariş tamamlandı!' :
             progress >= 75 ? '🔄 Son aşamada...' :
             progress >= 50 ? '⚡ Hızla ilerliyor...' :
             progress >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...');
    }

    console.log(`🎨 Sipariş ${orderId} UI güncellendi: progress=${progress}%, status=${status}`);
}

async function updateOrderStatus(orderId, newStatus) {
    console.log('🔄 Sipariş durumu güncelleniyor:', orderId, '->', newStatus);

    try {
        // Backend API'ye gönder
        const response = await fetch('/api/admin/orders/status', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                status: newStatus
            })
        });

        if (response.ok) {
            showAlert(`Sipariş durumu ${getStatusText(newStatus)} olarak güncellendi!`, 'success');

            // Dashboard'a güncelleme bildirimi gönder
            localStorage.setItem('admin-order-update', JSON.stringify({
                action: 'status-updated',
                orderId: orderId,
                newStatus: newStatus,
                timestamp: Date.now()
            }));

        } else {
            // Fallback: Local storage güncelle
            updateOrderStatusLocal(orderId, newStatus);
        }

        // Verileri yenile
        await loadOrdersData();

        // Modal'ı kapat (eğer açıksa)
        const modal = document.getElementById('orderDetailsModal');
        if (modal) {
            closeOrderDetailsModal();
        }

    } catch (error) {
        console.error('❌ Sipariş durum güncelleme hatası:', error);
        // Fallback: Local storage güncelle
        updateOrderStatusLocal(orderId, newStatus);
    }
}

function updateOrderStatusLocal(orderId, newStatus, progress = null) {
    // Progress değerini hesapla
    let progressValue = progress;
    if (progressValue === null) {
        progressValue = newStatus === 'completed' ? 100 : 
                        newStatus === 'processing' ? 15 : 
                        newStatus === 'cancelled' ? 0 : 0;
    }

    console.log(`🔄 Sipariş ${orderId} güncelleniyor: status=${newStatus}, progress=${progressValue}%`);

    // Local storage'dan siparişleri al ve güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    // User orders'ı güncelle (ID karşılaştırmasını daha esnek yap)
    const userOrderIndex = userOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].status = newStatus;
        userOrders[userOrderIndex].progress = progressValue;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        console.log(`📦 User order ${orderId} güncellendi: status=${newStatus}, progress=${progressValue}%`);
    } else {
        console.log(`⚠️ User order ${orderId} bulunamadı`);
    }

    // Admin orders'ı güncelle (ID karşılaştırmasını daha esnek yap)
    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].status = newStatus;
        adminOrders[adminOrderIndex].progress = progressValue;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
        console.log(`📦 Admin order ${orderId} güncellendi: status=${newStatus}, progress=${progressValue}%`);
    } else {
        console.log(`⚠️ Admin order ${orderId} bulunamadı`);
    }

    // Backend API'ye güncelleme gönder
    fetch('/api/admin/orders/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            progress: progressValue,
            status: newStatus
        })
    }).catch(error => {
        console.log('⚠️ API güncelleme hatası:', error);
    });

    // Dashboard'a hemen güncelleme sinyali gönder
    const updateSignal = {
        action: 'progress-update',
        orderId: orderId,
        progress: progressValue,
        status: newStatus,
        timestamp: Date.now()
    };
    localStorage.setItem('admin-progress-update', JSON.stringify(updateSignal));

    // Hemen UI'yi yenile
    if (currentSection === 'orders') {
        setTimeout(() => {
            loadOrdersData();
        }, 100);
    }

    console.log(`✅ Sipariş ${orderId} başarıyla güncellendi!`);
}

function updateShippingInfo(orderId) {
    console.log('🚚 Kargo bilgileri güncelleniyor:', orderId);

    // Mevcut sipariş bilgilerini bul
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const order = orders.find(o => o.id == orderId);

    if (!order) {
        showAlert('Sipariş bulunamadı!', 'error');
        return;
    }

    // Modal oluştur
    const modalHTML = `
        <div class="shipping-modal-overlay" id="shippingModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="shipping-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0;">🚚 Kargo Bilgileri - Sipariş #${orderId}</h3>
                    <button onclick="closeShippingModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="shippingForm">
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #ffffff; margin-bottom: 0.5rem; font-weight: 600;">Order Number (Manuel):</label>
                            <input type="text" class="form-control" id="manualOrderNumber" placeholder="Örn: TR123456789" value="${order.manual_order_number || ''}" style="width: 100%; background: rgba(51, 51, 68, 0.4); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; padding: 12px; color: #ffffff;">
                        </div>
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #ffffff; margin-bottom: 0.5rem; font-weight: 600;">Kargo Takip Numarası:</label>
                            <input type="text" class="form-control" id="trackingNumber" placeholder="Örn: 1234567890123" value="${order.shipping_tracking_number || ''}" style="width: 100%; background: rgba(51, 51, 68, 0.4); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; padding: 12px; color: #ffffff;">
                        </div>
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #ffffff; margin-bottom: 0.5rem; font-weight: 600;">Kargo Durumu:</label>
                            <select class="form-control" id="shippingStatus" style="width: 100%; background: rgba(51, 51, 68, 0.4); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; padding: 12px; color: #ffffff;">
                                <option value="not_shipped" ${(order.shipping_status || 'not_shipped') === 'not_shipped' ? 'selected' : ''}>Henüz Kargoya Verilmedi</option>
                                <option value="preparing" ${order.shipping_status === 'preparing' ? 'selected' : ''}>Hazırlanıyor</option>
                                <option value="shipped" ${order.shipping_status === 'shipped' ? 'selected' : ''}>Kargoya Verildi</option>
                                <option value="in_transit" ${order.shipping_status === 'in_transit' ? 'selected' : ''}>Dağıtımda</option>
                                <option value="delivered" ${order.shipping_status === 'delivered' ? 'selected' : ''}>Teslim Edildi</option>
                            </select>
                        </div>
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #ffffff; margin-bottom: 0.5rem; font-weight: 600;">Kargo Notları:</label>
                            <textarea class="form-control" id="shippingNotes" rows="3" placeholder="Kargo ile ilgili ek notlar..." style="width: 100%; background: rgba(51, 51, 68, 0.4); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; padding: 12px; color: #ffffff; resize: vertical;">${order.shipping_notes || ''}</textarea>
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem;">
                            <button type="button" class="btn btn-outline" onclick="closeShippingModal()" style="flex: 1; padding: 12px; background: transparent; border: 2px solid rgba(51, 51, 68, 0.4); color: #a0a0a0; border-radius: 8px; cursor: pointer;">İptal</button>
                            <button type="submit" class="btn btn-primary" style="flex: 2; padding: 12px; background: #00d4aa; color: #0a0b1e; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Kargo Bilgilerini Kaydet</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('shippingForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveShippingInfo(orderId);
    });
}

function closeShippingModal() {
    const modal = document.getElementById('shippingModal');
    if (modal) {
        modal.remove();
    }
}

function saveShippingInfo(orderId) {
    const manualOrderNumber = document.getElementById('manualOrderNumber').value.trim();
    const trackingNumber = document.getElementById('trackingNumber').value.trim();
    const shippingStatus = document.getElementById('shippingStatus').value;
    const shippingNotes = document.getElementById('shippingNotes').value.trim();

    console.log('💾 Kargo bilgileri kaydediliyor:', {
        orderId,
        manualOrderNumber,
        trackingNumber,
        shippingStatus,
        shippingNotes
    });

    // User orders güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const userOrderIndex = userOrders.findIndex(order => order.id == orderId);
    if (userOrdersIndex !== -1) {
        userOrders[userOrderIndex].manual_order_number = manualOrderNumber;
        userOrders[userOrderIndex].shipping_tracking_number = trackingNumber;
        userOrders[userOrderIndex].shipping_status = shippingStatus;
        userOrders[userOrderIndex].shipping_notes = shippingNotes;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
    }

    // Admin orders güncelle
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].manual_order_number = manualOrderNumber;
        adminOrders[adminOrderIndex].shipping_tracking_number = trackingNumber;
        adminOrders[adminOrderIndex].shipping_status = shippingStatus;
        adminOrders[adminOrderIndex].shipping_notes = shippingNotes;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
    }

    // Backend API'ye gönder
    fetch('/api/admin/orders/shipping', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            manualOrderNumber: manualOrderNumber,
            trackingNumber: trackingNumber,
            shippingStatus: shippingStatus,
            shippingNotes: shippingNotes
        })
    }).catch(error => {
        console.log('⚠️ API kargo güncelleme hatası:', error);
    });

    showAlert('Kargo bilgileri başarıyla güncellendi! 🚚', 'success');
    addAdminNotification('order', `🚚 Sipariş #${orderId} kargo bilgileri güncellendi`, orderId);

    closeShippingModal();

    // UI'yi yenile
    if (currentSection === 'orders') {
        loadOrdersData();
    }
}

function respondToChat(chatId) {
    console.log('💬 Chat yanıtı:', chatId);
    showAlert('Chat özelliği geliştirme aşamasında!', 'info');
}

function viewTicket(ticketId) {
    console.log('🎫 Ticket görüntüleme:', ticketId);
    showAlert('Ticket detayları özelliği geliştirme aşamasında!', 'info');
}

function respondToTicket(ticketId) {
    console.log('🎫 Ticket yanıtı:', ticketId);
    showAlert('Ticket yanıtlama özelliği geliştirme aşamasında!', 'info');
}

// Session timeout check (24 hours)
setInterval(() => {
    const loginTime = localStorage.getItem('admin-login-time');
    const isLoggedIn = localStorage.getItem('admin-logged-in');

    if (loginTime && isLoggedIn === 'true') {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const loginDate = new Date(loginTime);

        if (loginDate < twentyFourHoursAgo) {
            console.log('⏰ Session timeout!');
            showAlert('Oturumunuz güvenlik nedeniyle sonlandırıldı. Lütfen tekrar giriş yapın.', 'error');
            setTimeout(() => {
                adminLogout();
            }, 2000);
        }
    }
}, 60000); // Check every minute

// Initialize when document is ready
// Form değişiklik işaretleme (global variable)
if (typeof formChanged === 'undefined') {
    var formChanged = false;
}

function markFormChanged() {
    formChanged = true;
    console.log('📝 Form değişikliği tespit edildi');

    // Save butonunu vurgula
    const saveBtn = document.querySelector('#saveManualInfo');
    if (saveBtn && !saveBtn.disabled) {
        saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Değişiklikleri Kaydet (*)';
    }
}

// Admin debug ve test fonksiyonları
function toggleAdminDebug() {
    const currentMode = localStorage.getItem('admin-debug') === 'true';
    localStorage.setItem('admin-debug', !currentMode);
    console.log(`🧪 Admin debug modu: ${!currentMode ? 'AÇIK' : 'KAPALI'}`);
    location.reload();
}

function testAdminSync() {
    console.log('🧪 Admin senkronizasyon testi başlatılıyor...');

    // Test progress güncellemesi
    const testOrderId = 'test_' + Date.now();
    const testProgress = Math.floor(Math.random() * 100);

    // Dashboard'a progress güncellemesi gönder
    localStorage.setItem('admin-progress-update', JSON.stringify({
        action: 'progress-update',
        orderId: testOrderId,
        progress: testProgress,
        status: 'processing',
        timestamp: Date.now()
    }));

    console.log(`✅ Test progress güncellemesi gönderildi: Sipariş ${testOrderId} - %${testProgress}`);

    // Test bildirimi
    addAdminNotification('order', `🧪 Test: Sipariş ${testOrderId} %${testProgress} tamamlandı`, testOrderId);
}

function getSyncStats() {
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const adminCache = JSON.parse(localStorage.getItem('admin-orders-cache') || '[]');

    const stats = {
        userOrders: orders.length,
        adminOrders: adminOrders.length,
        adminCache: adminCache.length,
        notifications: adminNotifications.length,
        lastSync: localStorage.getItem('last-admin-sync') || 'Henüz yok'
    };

    console.log('📊 Senkronizasyon İstatistikleri:', stats);
    return stats;
}

// Global erişim için
window.toggleAdminDebug = toggleAdminDebug;
window.testAdminSync = testAdminSync;
window.getSyncStats = getSyncStats;

console.log('📋 Admin panel JavaScript yüklendi');

// Migrate existing orders from localStorage to database
function migrateExistingOrders() {
    console.log('📦 Geçmiş siparişler migrate ediliyor...');

    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    // Siparişleri birleştir ve deduplicate et
    const allOrders = [...adminOrders, ...userOrders];
    const uniqueOrders = allOrders.filter((order, index, self) => 
        index === self.findIndex(o => (o.id || o.timestamp) === (order.id || order.timestamp))
    );

    if (uniqueOrders.length > 0) {
        console.log(`📦 ${uniqueOrders.length} adet sipariş migrate edilecek`);

        // Backend API'ye migrate et
        fetch('/api/orders/migrate-existing', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orders: uniqueOrders
            })
        })
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Migration failed');
        })
        .then(result => {
            console.log('✅ Siparişler migrate edildi:', result);
            localStorage.setItem('migration-completed', 'true');
        })
        .catch(error => {
            console.error('❌ Migration hatası:', error);
        });
    } else {
        console.log('📦 Migrate edilecek sipariş bulunamadı');
    }
}

// Function to view order details
async function viewOrderDetails(orderId) {
    console.log(`🔍 Sipariş detayları görüntüleniyor, ID: ${orderId}`);

    try {
        // API'den sipariş detaylarını al
        const response = await fetch('/api/admin/orders');
        if (!response.ok) {
            throw new Error('Sipariş verileri alınamadı');
        }

        const data = await response.json();
        const orders = data.orders || [];

        // Sipariş ID'sine göre bul (daha esnek ID karşılaştırması)
        const order = orders.find(o => 
            String(o.id) === String(orderId) || 
            o.id === parseInt(orderId) ||
            String(o.id).includes(String(orderId))
        );

        if (!order) {
            // Local storage'dan da kontrol et
            const localOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
            const allLocalOrders = [...localOrders, ...adminOrders];

            const localOrder = allLocalOrders.find(o => 
                String(o.id) === String(orderId) || 
                String(o.timestamp) === String(orderId)
            );

            if (localOrder) {
                showOrderDetailsModal(localOrder);
                return;
            }

            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş detayları modalını göster
        showOrderDetailsModal(order);

    } catch (error) {
        console.error('❌ Sipariş detayları yüklenirken hata:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu: ' + error.message, 'error');
    }
}

// Show order details modal
function showOrderDetailsModal(order) {
    console.log('📄 Sipariş detayları modalı gösteriliyor:', order.id);

    const orderDate = formatOrderDate(order.created_at);
    const statusText = getStatusText(order.status);
    const statusClass = getStatusClass(order.status);
    const userName = order.user || 'Bilinmeyen Kullanıcı';
    const userEmail = order.user_email || 'Email bulunamadı';

    // Yorum sayısı kontrolü - tüm olası field'ları kontrol et
    const commentCount = parseInt(order.comment_count) || 
                        parseInt(order.commentCount) || 
                        parseInt(order.comments) || 
                        parseInt(order.total_comments) || 0;

    console.log(`📝 Sipariş ${order.id} için yorum sayısı belirlendi: ${commentCount}`, {
        comment_count: order.comment_count,
        commentCount: order.commentCount,
        comments: order.comments,
        total_comments: order.total_comments
    });

    // Yorum detayları HTML'i oluştur
    let commentDetailsHTML = '';
    if (commentCount === 0) {
        commentDetailsHTML = `
            <div style="background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.3); border-radius: 8px; padding: 1.5rem; text-align: center;">
                <i class="fas fa-clock" style="font-size: 2rem; color: #ffc107; margin-bottom: 1rem;"></i>
                <h5 style="color: #ffffff; margin-bottom: 0.5rem;">Henüz Yorum Bilgisi Yok</h5>
                <p style="color: #a0a0a0; margin: 0; font-size: 0.9rem;">
                    Bu sipariş için henüz yorum sayısı belirtilmemiş.
                </p>
            </div>
        `;
    } else {
        // Yorum detayları varsa göster, yoksa input alanları oluştur
        if (order.comment_details && order.comment_details.length > 0) {
            commentDetailsHTML = order.comment_details.map((detail, index) => `
                <div class="comment-detail-item" style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                        <span style="color: #00d4aa; font-weight: 600;">${index + 1}. Yorum</span>
                        <span style="color: #a0a0a0; font-size: 0.8rem;">(Girilmiş)</span>
                    </div>
                    ${detail.order_number ? `
                    <div style="margin-bottom: 0.5rem;">
                        <span style="color: #a0a0a0; font-size: 0.9rem;">Order No:</span>
                        <span style="color: #ffffff; font-weight: 600; margin-left: 0.5rem; font-family: monospace;">${detail.order_number}</span>
                    </div>
                    ` : ''}
                    ${detail.tracking_number ? `
                    <div style="margin-bottom: 0.5rem;">
                        <span style="color: #a0a0a0; font-size: 0.9rem;">Takip No:</span>
                        <span style="color: #ffffff; font-weight: 600; margin-left: 0.5rem; font-family: monospace;">${detail.tracking_number}</span>
                    </div>
                    ` : ''}
                    <div style="margin-bottom: 0.5rem;">
                        <span style="color: #a0a0a0; font-size: 0.9rem;">Kargo Durumu:</span>
                        <span style="color: #00d4aa; margin-left: 0.5rem;">${getShippingStatusText(detail.shipping_status || 'not_shipped')}</span>
                    </div>
                    ${detail.shipping_notes ? `
                    <div style="color: #a0a0a0; margin-top: 0.25rem; font-size: 0.9rem; line-height: 1.4;">
                        <strong>Notlar:</strong> ${detail.shipping_notes}
                    </div>
                    ` : ''}
                </div>
            `).join('');
        } else {
            // Yorum sayısı kadar input alanı oluştur
            commentDetailsHTML = `
                <div style="background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                        <i class="fas fa-exclamation-triangle" style="color: #ffc107;"></i>
                        <span style="color: #ffffff; font-weight: 600;">Yorum Detayları Bekleniyor</span>
                    </div>
                    <p style="color: #a0a0a0; margin: 0; font-size: 0.9rem;">
                        Bu sipariş için ${commentCount} adet yorum detayı girmeniz gerekiyor.
                    </p>
                </div>
                <form id="commentDetailsForm" style="margin-top: 1rem;">
            `;

            // Yorum sayısı kadar input kartı oluştur
            console.log(`📝 ${commentCount} adet yorum için input kartları oluşturuluyor...`);

            for (let i = 1; i <= commentCount; i++) {
                console.log(`📝 ${i}. yorum kartı oluşturuluyor...`);

                commentDetailsHTML += `
                    <div class="comment-detail-item ${isCompleted ? 'completed' : 'pending'}" id="comment-item-${i}">
                        <div class="comment-detail-header">
                            <span class="comment-number">Yorum ${i}</span>
                            <span class="comment-status ${isCompleted ? 'completed' : 'pending'}">
                                ${isCompleted ? '✅ Tamamlandı' : '⏳ Bekliyor'}
                            </span>
                        </div>

                        ${!isCompleted ? `
                        <div class="comment-detail-form" id="form-${i}">
                            <div class="form-group">
                                <label>Order Number:</label>
                                <input type="text" class="order-number-input" data-comment-index="${i}" placeholder="Order numarasını girin..." value="${detail?.order_number || ''}">
                            </div>
                            <div class="form-group">
                                <label>Tracking Number:</label>
                                <input type="text" class="tracking-number-input" data-comment-index="${i}" placeholder="Tracking numarasını girin..." value="${detail?.tracking_number || ''}">
                            </div>
                            <div class="form-group">
                                <label>Shipping Status:</label>
                                <select class="shipping-status-select" data-comment-index="${i}">
                                    <option value="not_shipped" ${(detail?.shipping_status || 'not_shipped') === 'not_shipped' ? 'selected' : ''}>Henüz Gönderilmedi</option>
                                    <option value="shipped" ${detail?.shipping_status === 'shipped' ? 'selected' : ''}>Gönderildi</option>
                                    <option value="in_transit" ${detail?.shipping_status === 'in_transit' ? 'selected' : ''}>Yolda</option>
                                    <option value="delivered" ${detail?.shipping_status === 'delivered' ? 'selected' : ''}>Teslim Edildi</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Notlar:</label>
                                <textarea class="shipping-notes-input" data-comment-index="${i}" placeholder="Ek notlar...">${detail?.shipping_notes || ''}</textarea>
                            </div>
                            <button class="btn btn-primary btn-small save-comment-detail" data-comment-index="${i}" data-order-id="${orderId}">
                                <i class="fas fa-save"></i>
                                Kaydet
                            </button>
                        </div>
                        ` : `
                        <div class="comment-detail-info">
                            <div class="detail-row">
                                <span class="detail-label">Order Number:</span>
                                <span class="detail-value">${detail.order_number}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Tracking Number:</span>
                                <span class="detail-value">${detail.tracking_number || 'Belirtilmemiş'}</span>
                            </div>
                            <div class="detail-row">
                                <span class="detail-label">Shipping Status:</span>
                                <span class="detail-value">${getShippingStatusText(detail.shipping_status)}</span>
                            </div>
                            ${detail.shipping_notes ? `
                            <div class="detail-row">
                                <span class="detail-label">Notlar:</span>
                                <span class="detail-value">${detail.shipping_notes}</span>
                            </div>
                            ` : ''}
                            <button class="btn btn-outline btn-small edit-comment-detail" data-comment-index="${i}" data-order-id="${orderId}">
                                <i class="fas fa-edit"></i>
                                Düzenle
                            </button>
                        </div>
                        `}
                    </div>
                `;
            }

            console.log(`✅ ${commentCount} adet yorum kartı başarıyla oluşturuldu!`);

            commentDetailsHTML += `
                    <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 1.5rem;">
                        <button type="button" id="saveManualInfo" class="btn btn-success" style="padding: 0.75rem 1.5rem; background: linear-gradient(135deg, #28a745, #20c997); color: white; border: none; border-radius: 8px; font-weight: 600;">
                            <i class="fas fa-save"></i> Yorum Detaylarını Kaydet
                        </button>
                    </div>
                </form>
            `;
        }
    }

    const modalHTML = `
        <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 95%; max-width: 800px; max-height: 95vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0;">📦 Sipariş Detayları - #${order.id}</h3>
                    <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <!-- Kullanıcı Bilgileri -->
                    <div class="order-user-section" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
                        <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-user"></i> Müşteri Bilgileri
                        </h4>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Ad Soyad:</span>
                                <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;">${userName}</div>
                            </div>
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">E-posta:</span>
                                <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;">${userEmail}</div>
                            </div>
                        </div>
                    </div>

                    <!-- Sipariş Bilgileri -->
                    <div class="order-info-section" style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
                        <h4 style="color: #ffffff; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-shopping-cart"></i> Sipariş Bilgileri
                        </h4>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Platform:</span>
                                <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;">
                                    <i class="${getPlatformIcon(order.platform)}"></i> ${order.platform?.toUpperCase() || 'N/A'}
                                </div>
                            </div>
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Yorum Sayısı:</span>
                                <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;">${commentCount}</div>
                            </div>
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Rating:</span>
                                <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;">${'★'.repeat(order.rating || 5)}</div>
                            </div>
                            <div>
                                <span style="color: #a0a0; font-size: 0.9rem;">Tutar:</span>
                                <div style="color: #00d4aa; font-weight: 700; font-size: 1.1rem; margin-top: 0.25rem;">$${order.total_price || order.totalPrice}</div>
                            </div>
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Durum:</span>
                                <div style="margin-top: 0.25rem;"><span class="status ${statusClass}">${statusText}</span></div>
                            </div>
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Tarih:</span>
                                <div style="color: #ffffff; font-weight: 600; margin-top: 0.25rem;">${orderDate}</div>
                            </div>
                        </div>
                    </div>

                    <!-- İlerleme -->
                    <div class="order-progress-section" style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
                        <h4 style="color: #ffffff; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-chart-line"></i> İlerleme Durumu
                        </h4>
                        <div class="order-progress">
                            <div class="progress-info" style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span style="color: #ffffff;">İlerleme</span>
                                <span class="progress-text">${order.progress || 0}%</span>
                            </div>
                            <div class="progress-bar" style="background: rgba(51, 51, 68, 0.6); border-radius: 10px; height: 20px; overflow: hidden;">
                                <div class="progress-fill" style="background: linear-gradient(90deg, #00d4aa, #00b894); height: 100%; width: ${order.progress || 0}%; transition: width 0.3s ease; border-radius: 10px;"></div>
                            </div>
                        </div>
                    </div>

                    <!-- Yorum Detayları -->
                    <div class="comment-details-section" id="commentDetailsContainer" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
                        <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-comments"></i> Yorum Detayları (${order.comment_details?.length || 0}/${commentCount})
                        </h4>
                        <div class="comment-details-list">
                            ${commentDetailsHTML}
                        </div>
                    </div>

                    <!-- Ek Bilgiler -->
                    ${order.product_url || order.custom_comment || order.keywords ? `
                    <div class="additional-info-section" style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
                        <h4 style="color: #ffffff; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-info-circle"></i> Ek Bilgiler
                        </h4>
                        ${order.product_url ? `
                        <div style="margin-bottom: 1rem;">
                            <span style="color: #a0a0a0; font-size: 0.9rem;">Ürün URL:</span>
                            <div style="color: #00d4aa; margin-top: 0.25rem; word-break: break-all;">
                                <a href="${order.product_url}" target="_blank" style="color: #00d4aa; text-decoration: none;">
                                    ${order.product_url}
                                </a>
                            </div>
                        </div>
                        ` : ''}
                        ${order.custom_comment ? `
                        <div style="margin-bottom: 1rem;">
                            <span style="color: #a0a0a0; font-size: 0.9rem;">Özel Yorum:</span>
                            <div style="color: #ffffff; margin-top: 0.25rem; background: rgba(51, 51, 68, 0.5); padding: 1rem; border-radius: 8px;">
                                ${order.custom_comment}
                            </div>
                        </div>
                        ` : ''}
                        ${order.keywords ? `
                        <div>
                            <span style="color: #a0a0a0; font-size: 0.9rem;">Anahtar Kelimeler:</span>
                            <div style="color: #ffffff; margin-top: 0.25rem;">${order.keywords}</div>
                        </div>
                        ` : ''}
                    </div>
                    ` : ''}

                    <!-- Aksiyon Butonları -->
                    <div class="order-actions" style="display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center;">
                        <button class="btn ${order.status === 'pending' ? 'btn-success' : 'btn-outline'} btn-small" 
                                onclick="startOrderProcessing('${order.id}')" 
                                ${order.status !== 'pending' ? 'disabled' : ''}>
                            <i class="fas fa-play"></i>
                            ${order.status === 'pending' ? 'Başlat' : 'Başlatıldı'}
                        </button>
                        <button class="btn btn-primary btn-small" onclick="updateOrderStatus('${order.id}', 'completed')">
                            <i class="fas fa-check"></i>
                            Tamamla
                        </button>
                        <button class="btn btn-warning btn-small" onclick="updateShippingInfo('${order.id}')">
                            <i class="fas fa-truck"></i>
                            Kargo Bilgileri
                        </button>
                        <button class="btn btn-danger btn-small" onclick="updateOrderStatus('${order.id}', 'cancelled')">
                            <i class="fas fa-times"></i>
                            İptal Et
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler eklenecek (eğer form varsa)
    const commentForm = document.getElementById('commentDetailsForm');
    if (commentForm) {
        const saveBtn = document.getElementById('saveManualInfo');
        if (saveBtn) {
            saveBtn.addEventListener('click', function(e) {
                e.preventDefault();
                saveCommentDetails(order.id, commentCount);
            });
        }
    }
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

// Save comment details function
async function saveCommentDetails(orderId, commentCount) {
    console.log(`💾 Yorum detayları kaydediliyor - Sipariş: ${orderId}, Yorum Sayısı: ${commentCount}`);

    const saveBtn = document.getElementById('saveManualInfo');
    if (saveBtn) {
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
        saveBtn.disabled = true;
    }

    // Form verilerini topla
    const commentDetails = [];
    let filledCount = 0;

    for (let i = 1; i <= commentCount; i++) {
        const orderNumber = document.querySelector(`.order-number-input[data-comment-index="${i}"]`)?.value.trim();
        const trackingNumber = document.querySelector(`.tracking-number-input[data-comment-index="${i}"]`)?.value.trim();
        const shippingStatusInput = document.querySelector(`.shipping-status-select[data-comment-index="${i}"]`);
        const shippingNotes = document.querySelector(`.shipping-notes-input[data-comment-index="${i}"]`)?.value.trim();

        const shippingStatus = shippingStatusInput ? shippingStatusInput.value : 'not_shipped';


        // En az order number veya tracking number dolu ise say
        if (orderNumber || trackingNumber) {
            filledCount++;
            commentDetails.push({
                comment_index: i, // Use comment_index to match backend
                order_number: orderNumber || '',
                tracking_number: trackingNumber || '',
                shipping_status: shippingStatus || 'not_shipped',
                shipping_notes: shippingNotes || ''
            });
        }
    }

    if (filledCount === 0) {
        showAlert('En az bir yorum için Order Number veya Tracking Number girmelisiniz!', 'error');
        if (saveBtn) {
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Yorum Detaylarını Kaydet';
            saveBtn.disabled = false;
        }
        return;
    }

    try {
        // Backend API'ye gönder
        const response = await fetch('/api/admin/orders/manual-info-multiple', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                commentDetails: commentDetails
            })
        });

        if (response.ok) {
            const result = await response.json();
            console.log('✅ Yorum detayı kaydedildi:', result);

            showAlert('Yorum detayı başarıyla kaydedildi! ✅', 'success');

            // Admin panel sync sinyali gönder
            localStorage.setItem('admin-comment-details-update', JSON.stringify({
                action: 'comment-details-updated', // Or a more specific update action
                orderId: orderId,
                filledCount: result.filledCount,
                totalCount: result.totalCount,
                timestamp: Date.now()
            }));

            // Modal'ı tamamen yenilemek yerine, sadece güncellenen yorumu güncelle
            const commentItem = document.getElementById(`comment-item-${result.commentIndex}`);
            if (commentItem && result.commentDetail) {
                // Comment item'ı completed olarak işaretle ve info view'e geçir
                commentItem.className = 'comment-detail-item completed';

                const detailInfo = `
                    <div class="comment-detail-info">
                        <div class="detail-row">
                            <span class="detail-label">Order Number:</span>
                            <span class="detail-value">${result.commentDetail.order_number}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Tracking Number:</span>
                            <span class="detail-value">${result.commentDetail.tracking_number || 'Belirtilmemiş'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Shipping Status:</span>
                            <span class="detail-value">${getShippingStatusText(result.commentDetail.shipping_status)}</span>
                        </div>
                        ${result.commentDetail.shipping_notes ? `
                        <div class="detail-row">
                            <span class="detail-label">Notlar:</span>
                            <span class="detail-value">${result.commentDetail.shipping_notes}</span>
                        </div>
                        ` : ''}
                        <button class="btn btn-outline btn-small edit-comment-detail" data-comment-index="${result.commentIndex}" data-order-id="${orderId}">
                            <i class="fas fa-edit"></i>
                            Düzenle
                        </button>
                    </div>
                `;
                const formContainer = commentItem.querySelector('.comment-detail-form');
                if (formContainer) {
                    formContainer.outerHTML = detailInfo;
                }

                // Status'u güncelle
                const statusElement = commentItem.querySelector('.comment-status');
                if (statusElement) {
                    statusElement.className = 'comment-status completed';
                    statusElement.innerHTML = '✅ Tamamlandı';
                }
            }

            // Progress header'ı güncelle
            const headerElement = document.querySelector('.comment-details-header');
            if (headerElement && result.filledCount && result.totalCount) {
                const progressPercentage = Math.round((result.filledCount / result.totalCount) * 100);
                headerElement.innerHTML = `
                    <h4>Yorum Detayları (${result.filledCount}/${result.totalCount} Tamamlandı)</h4>
                    <div class="details-progress">
                        <div class="details-progress-bar">
                            <div class="details-progress-fill" style="width: ${progressPercentage}%"></div>
                        </div>
                        <span class="details-progress-text">${progressPercentage}%</span>
                    </div>
                `;
            }

            // Event listener'ları yeniden ekle
            setTimeout(() => {
                setupCommentDetailsEventListeners(orderId);
            }, 100);

            // Dashboard güncellemesi (daha hızlı)
            setTimeout(() => {
                loadOrdersData();
            }, 200);

        } else {
            const error = await response.json();
            throw new Error(error.error || 'API hatası');
        }

    } catch (error) {
        console.error('❌ Yorum detayları kaydetme hatası:', error);
        showAlert('Yorum detayları kaydedilirken hata oluştu: ' + error.message, 'error');
    } finally {
        // Re-enable button only if not part of a larger modal update
        if (!document.getElementById('orderDetailsModal')?.contains(saveBtn)) {
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Yorum Detaylarını Kaydet';
            saveBtn.disabled = false;
        }
    }
}

// Helper function to update comment details display in modal
function updateCommentDetailsDisplay(container, commentDetails, totalComments, orderId) {
    const filledCount = commentDetails.filter(detail => 
        detail.order_number && detail.order_number.trim() !== ''
    ).length;

    let html = `
        <div class="comment-details-header">
            <h4>Yorum Detayları (${filledCount}/${totalComments} Tamamlandı)</h4>
            <div class="details-progress">
                <div class="details-progress-bar">
                    <div class="details-progress-fill" style="width: ${(filledCount/totalComments)*100}%"></div>
                </div>
                <span class="details-progress-text">${Math.round((filledCount/totalComments)*100)}%</span>
            </div>
        </div>
        <div class="comment-details-list">
    `;

    for (let i = 1; i <= totalComments; i++) {
        const detail = commentDetails.find(d => d.comment_index === i);
        const isCompleted = detail && detail.order_number && detail.order_number.trim() !== '';

        html += `
            <div class="comment-detail-item ${isCompleted ? 'completed' : 'pending'}" id="comment-item-${i}">
                <div class="comment-detail-header">
                    <span class="comment-number">Yorum ${i}</span>
                    <span class="comment-status ${isCompleted ? 'completed' : 'pending'}">
                        ${isCompleted ? '✅ Tamamlandı' : '⏳ Bekliyor'}
                    </span>
                </div>

                ${!isCompleted ? `
                <div class="comment-detail-form" id="form-${i}">
                    <div class="form-group">
                        <label>Order Number:</label>
                        <input type="text" class="order-number-input" data-comment-index="${i}" placeholder="Order numarasını girin..." value="${detail?.order_number || ''}">
                    </div>
                    <div class="form-group">
                        <label>Tracking Number:</label>
                        <input type="text" class="tracking-number-input" data-comment-index="${i}" placeholder="Tracking numarasını girin..." value="${detail?.tracking_number || ''}">
                    </div>
                    <div class="form-group">
                        <label>Shipping Status:</label>
                        <select class="shipping-status-select" data-comment-index="${i}">
                            <option value="not_shipped" ${(detail?.shipping_status || 'not_shipped') === 'not_shipped' ? 'selected' : ''}>Henüz Gönderilmedi</option>
                            <option value="shipped" ${detail?.shipping_status === 'shipped' ? 'selected' : ''}>Gönderildi</option>
                            <option value="in_transit" ${detail?.shipping_status === 'in_transit' ? 'selected' : ''}>Yolda</option>
                            <option value="delivered" ${detail?.shipping_status === 'delivered' ? 'selected' : ''}>Teslim Edildi</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Notlar:</label>
                        <textarea class="shipping-notes-input" data-comment-index="${i}" placeholder="Ek notlar...">${detail?.shipping_notes || ''}</textarea>
                    </div>
                    <button class="btn btn-primary btn-small save-comment-detail" data-comment-index="${i}" data-order-id="${orderId}">
                        <i class="fas fa-save"></i>
                        Kaydet
                    </button>
                </div>
                ` : `
                <div class="comment-detail-info">
                    <div class="detail-row">
                        <span class="detail-label">Order Number:</span>
                        <span class="detail-value">${detail.order_number}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Tracking Number:</span>
                        <span class="detail-value">${detail.tracking_number || 'Belirtilmemiş'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Shipping Status:</span>
                        <span class="detail-value">${getShippingStatusText(detail.shipping_status)}</span>
                    </div>
                    ${detail.shipping_notes ? `
                    <div class="detail-row">
                        <span class="detail-label">Notlar:</span>
                        <span class="detail-value">${detail.shipping_notes}</span>
                    </div>
                    ` : ''}
                    <button class="btn btn-outline btn-small edit-comment-detail" data-comment-index="${i}" data-order-id="${orderId}">
                        <i class="fas fa-edit"></i>
                        Düzenle
                    </button>
                </div>
                `}
            </div>
        `;
    }

    html += '</div>';

    // Container'ı güncelle, ancak sadece değişen kısımları güncelle
    const existingList = container.querySelector('.comment-details-list');
    if (existingList) {
        // Sadece değişen comment item'ları güncelle
        container.innerHTML = html;
    } else {
        container.innerHTML = html;
    }

    // Event listener'ları yeniden ekle, ancak rate limiting ile
    setTimeout(() => {
        setupCommentDetailsEventListeners(orderId);
    }, 100);
}

// Modal içeriğini yenile (modalı kapatmadan)
async function refreshOrderDetailsContent(orderId) {
    try {
        console.log('🔄 Modal içeriği yenileniyor, Order ID:', orderId);

        const existingModal = document.getElementById('orderDetailsModal');
        if (!existingModal) {
            console.log('⚠️ Modal bulunamadı, yenileme iptal ediliyor');
            return;
        }

        // Güncel sipariş bilgilerini al
        const response = await fetch(`/api/admin/orders/${orderId}`);
        if (!response.ok) {
            console.error('❌ Sipariş bilgileri alınamadı');
            return;
        }

        const orderData = await response.json();
        const order = orderData.order || orderData;

        // Modal içeriğindeki progress ve comment details kısmını güncelle
        const progressElement = existingModal.querySelector('.progress-fill');
        const progressTextElement = existingModal.querySelector('.progress-text');

        if (progressElement && order.progress !== undefined) {
            progressElement.style.width = `${order.progress}%`;
        }

        if (progressTextElement && order.progress !== undefined) {
            progressTextElement.textContent = `${order.progress}% Tamamlandı`;
        }

        // Comment details section'ını yenile
        const commentDetailsContainer = existingModal.querySelector('#commentDetailsContainer');
        if (commentDetailsContainer && order.comment_details) {
            updateCommentDetailsDisplay(commentDetailsContainer, order.comment_details, order.comment_count, orderId);
        }

        // Status güncelle
        const statusElement = existingModal.querySelector('.order-status');
        if (statusElement && order.status) {
            statusElement.className = `order-status ${order.status}`;
            statusElement.textContent = getStatusText(order.status);
        }

        console.log('✅ Modal içeriği başarıyla yenilendi');

    } catch (error) {
        console.error('❌ Modal içeriği yenileme hatası:', error);
    }
}

// Event listeners for comment details form submission and editing
function setupCommentDetailsEventListeners(orderId) {
    // Save listeners
    document.querySelectorAll('.save-comment-detail').forEach(button => {
        // Remove existing listener to prevent duplicates
        button.removeEventListener('click', saveCommentDetailListener);
        button.addEventListener('click', saveCommentDetailListener);
    });

    // Edit listeners
    document.querySelectorAll('.edit-comment-detail').forEach(button => {
        // Remove existing listener to prevent duplicates
        button.removeEventListener('click', editCommentDetailListener);
        button.addEventListener('click', editCommentDetailListener);
    });
}

// Listener for saving a single comment detail
function saveCommentDetailListener(e) {
    e.preventDefault(); // Prevent form submission if it were a form submit event

    const button = e.target.closest('button');
    const commentIndex = button.getAttribute('data-comment-index');
    const orderId = button.getAttribute('data-order-id');

    console.log(`💾 Kaydetme işlemi başlatılıyor - Yorum: ${commentIndex}, Sipariş: ${orderId}`);

    const orderNumberInput = document.querySelector(`.order-number-input[data-comment-index="${commentIndex}"]`);
    const trackingNumberInput = document.querySelector(`.tracking-number-input[data-comment-index="${commentIndex}"]`);
    const shippingStatusInput = document.querySelector(`.shipping-status-select[data-comment-index="${commentIndex}"]`);
    const shippingNotesInput = document.querySelector(`.shipping-notes-input[data-comment-index="${commentIndex}"]`);

    if (!orderNumberInput || !trackingNumberInput || !shippingStatusInput) {
        console.error('❌ Gerekli input elementleri bulunamadı!');
        return;
    }

    const orderNumber = orderNumberInput.value.trim();
    const trackingNumber = trackingNumberInput.value.trim();
    const shippingStatus = shippingStatusInput.value;
    const shippingNotes = shippingNotesInput.value.trim();

    if (!orderNumber && !trackingNumber) {
        showAlert('Lütfen Order Number veya Tracking Number girin!', 'warning');
        return;
    }

    // Disable button and show loading
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    button.disabled = true;

    // Backend API'ye gönder
    fetch('/api/admin/orders/manual-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            orderId: orderId,
            commentIndex: parseInt(commentIndex),
            orderNumber: orderNumber,
            trackingNumber: trackingNumber,
            shippingStatus: shippingStatus,
            shippingNotes: shippingNotes
        })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showAlert('Yorum detayı başarıyla kaydedildi! ✅', 'success');

            // Admin panel sync sinyali gönder
            localStorage.setItem('admin-comment-details-update', JSON.stringify({
                action: 'comment-details-updated', // Or a more specific update action
                orderId: orderId,
                commentIndex: parseInt(commentIndex),
                filledCount: result.filledCount,
                totalCount: result.totalCount,
                timestamp: Date.now()
            }));

            // Comment item'ı güncelle
            const commentItem = document.getElementById(`comment-item-${commentIndex}`);
            if (commentItem) {
                commentItem.className = 'comment-detail-item completed';

                const detailInfo = `
                    <div class="comment-detail-info">
                        <div class="detail-row">
                            <span class="detail-label">Order Number:</span>
                            <span class="detail-value">${orderNumber}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Tracking Number:</span>
                            <span class="detail-value">${trackingNumber || 'Belirtilmemiş'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Shipping Status:</span>
                            <span class="detail-value">${getShippingStatusText(shippingStatus)}</span>
                        </div>
                        ${shippingNotes ? `
                        <div class="detail-row">
                            <span class="detail-label">Notlar:</span>
                            <span class="detail-value">${shippingNotes}</span>
                        </div>
                        ` : ''}
                        <button class="btn btn-outline btn-small edit-comment-detail" data-comment-index="${commentIndex}" data-order-id="${orderId}">
                            <i class="fas fa-edit"></i>
                            Düzenle
                        </button>
                    </div>
                `;
                const formContainer = commentItem.querySelector('.comment-detail-form');
                if (formContainer) {
                    formContainer.outerHTML = detailInfo;
                }
            }

            // Status'u güncelle
            const statusElement = commentItem.querySelector('.comment-status');
            if (statusElement) {
                statusElement.className = 'comment-status completed';
                statusElement.innerHTML = '✅ Tamamlandı';
            }

            // Progress header'ı güncelle
            const headerElement = document.querySelector('.comment-details-header');
            if (headerElement && result.filledCount && result.totalCount) {
                const progressPercentage = Math.round((result.filledCount / result.totalCount) * 100);
                headerElement.innerHTML = `
                    <h4>Yorum Detayları (${result.filledCount}/${result.totalCount} Tamamlandı)</h4>
                    <div class="details-progress">
                        <div class="details-progress-bar">
                            <div class="details-progress-fill" style="width: ${progressPercentage}%"></div>
                        </div>
                        <span class="details-progress-text">${progressPercentage}%</span>
                    </div>
                `;
            }

            // Event listener'ları yeniden ekle
            setTimeout(() => {
                setupCommentDetailsEventListeners(orderId);
            }, 100);

            // Dashboard güncellemesi
            setTimeout(() => {
                loadOrdersData();
            }, 200);

        } else {
            showAlert(result.error || 'Kaydetme başarısız!', 'error');
        }
    })
    .catch(error => {
        console.error('❌ Yorum detayı kaydetme hatası:', error);
        showAlert('Bir hata oluştu, lütfen tekrar deneyin.', 'error');
    })
    .finally(() => {
        // Re-enable button only if not part of a larger modal update
        if (!document.getElementById('orderDetailsModal')?.contains(button)) {
            button.innerHTML = '<i class="fas fa-save"></i> Kaydet';
            button.disabled = false;
        }
    });
}

// Listener for editing a comment detail
function editCommentDetailListener(e) {
    e.preventDefault();

    const button = e.target.closest('button');
    const commentIndex = button.getAttribute('data-comment-index');
    const orderId = button.getAttribute('data-order-id');

    console.log(`✏️ Düzenleme işlemi başlatılıyor - Yorum: ${commentIndex}, Sipariş: ${orderId}`);

    const commentItem = document.getElementById(`comment-item-${commentIndex}`);
    if (!commentItem) {
        console.error('❌ Comment item bulunamadı!');
        return;
    }

    // Mevcut comment-detail-info içeriğini al
    const detailInfoDiv = commentItem.querySelector('.comment-detail-info');
    if (!detailInfoDiv) {
        console.error('❌ Detail info div bulunamadı!');
        return;
    }

    // Get current values for pre-filling the form
    const orderNumber = detailInfoDiv.querySelector('.detail-value:nth-of-type(1)')?.textContent || '';
    const trackingNumber = detailInfoDiv.querySelector('.detail-value:nth-of-type(2)')?.textContent || '';
    const shippingStatusText = detailInfoDiv.querySelector('.detail-value:nth-of-type(3)')?.textContent;
    let shippingStatusValue = 'not_shipped'; // Default value

    if (shippingStatusText) {
        if (shippingStatusText.includes('Henüz Kargoya Verilmedi')) shippingStatusValue = 'not_shipped';
        else if (shippingStatusText.includes('Kargoya Verildi')) shippingStatusValue = 'shipped';
        else if (shippingStatusText.includes('Dağıtımda')) shippingStatusValue = 'in_transit';
        else if (shippingStatusText.includes('Teslim Edildi')) shippingStatusValue = 'delivered';
    }

    const shippingNotes = detailInfoDiv.querySelector('.detail-value:last-child:not(.detail-label)')?.textContent || '';

    // Create the form HTML
    const formHTML = `
        <div class="comment-detail-form" id="form-${commentIndex}">
            <div class="form-group">
                <label>Order Number:</label>
                <input type="text" class="order-number-input" data-comment-index="${commentIndex}" placeholder="Order numarasını girin..." value="${orderNumber}">
            </div>
            <div class="form-group">
                <label>Tracking Number:</label>
                <input type="text" class="tracking-number-input" data-comment-index="${commentIndex}" placeholder="Tracking numarasını girin..." value="${trackingNumber}">
            </div>
            <div class="form-group">
                <label>Shipping Status:</label>
                <select class="shipping-status-select" data-comment-index="${commentIndex}">
                    <option value="not_shipped" ${shippingStatusValue === 'not_shipped' ? 'selected' : ''}>Henüz Gönderilmedi</option>
                    <option value="shipped" ${shippingStatusValue === 'shipped' ? 'selected' : ''}>Gönderildi</option>
                    <option value="in_transit" ${shippingStatusValue === 'in_transit' ? 'selected' : ''}>Yolda</option>
                    <option value="delivered" ${shippingStatusValue === 'delivered' ? 'selected' : ''}>Teslim Edildi</option>
                </select>
            </div>
            <div class="form-group">
                <label>Notlar:</label>
                <textarea class="shipping-notes-input" data-comment-index="${commentIndex}" placeholder="Ek notlar...">${shippingNotes}</textarea>
            </div>
            <button class="btn btn-primary btn-small save-comment-detail" data-comment-index="${commentIndex}" data-order-id="${orderId}">
                <i class="fas fa-save"></i>
                Kaydet
            </button>
        </div>
    `;

    // Replace the detail info with the form
    detailInfoDiv.outerHTML = formHTML;
}

// Interval for checking storage changes for comment details update
setInterval(() => {
    const updateSignal = localStorage.getItem('admin-comment-details-update');
    if (updateSignal) {
        try {
            const updateData = JSON.parse(updateSignal);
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

                // Order details modalı açık mı kontrol et - MODAL KAPATMA YERİNE SADECe İÇERİĞİ YENİLE
                const detailsModal = document.getElementById('orderDetailsModal');
                if (detailsModal && updateData.orderId) {
                    // Modalın içeriğini yenile, modalı kapatma
                    setTimeout(() => {
                        refreshOrderDetailsContent(updateData.orderId);
                    }, 300);
                }

                // Siparişleri anında yenile (daha hızlı)
                if (currentSection === 'orders') {
                    setTimeout(() => {
                        loadOrdersData();
                    }, 100);
                }

                console.log('🔔 Yorum detayları güncelleme bildirimi gönderildi!');
            }
            // Clear the signal after processing
            localStorage.removeItem('admin-comment-details-update');
        } catch (error) {
            console.error('Error processing comment details update signal:', error);
            localStorage.removeItem('admin-comment-details-update'); // Clear corrupted signal
        }
    }
}, 500); // Check every 500ms

// Helper to show a toast notification for success
function showSuccessToast(message, title) {
    // Implement a toast notification system if available, otherwise use showAlert
    if (typeof Toastify !== 'undefined') {
        Toastify({
            text: message,
            duration: 3000,
            gravity: 'bottom',
            position: 'right',
            stopOnFocus: true,
            style: {
                background: 'linear-gradient(135deg, #00d4aa, #00b894)',
                color: '#0a0b1e',
                borderRadius: '10px',
                padding: '15px 25px',
                fontWeight: 600
            },
            close: true,
            offset: {
                y: 30
            }
        }).showToast();
    } else {
        // Fallback to showAlert if Toastify is not available
        showAlert(message, 'success');
    }
}

// Event listeners for comment details form submission and editing
function setupCommentDetailsEventListeners(orderId) {
    // Save listeners
    document.querySelectorAll('.save-comment-detail').forEach(button => {
        // Remove existing listener to prevent duplicates
        button.removeEventListener('click', saveCommentDetailListener);
        button.addEventListener('click', saveCommentDetailListener);
    });

    // Edit listeners
    document.querySelectorAll('.edit-comment-detail').forEach(button => {
        // Remove existing listener to prevent duplicates
        button.removeEventListener('click', editCommentDetailListener);
        button.addEventListener('click', editCommentDetailListener);
    });
}

// Listener for saving a single comment detail
function saveCommentDetailListener(e) {
    e.preventDefault(); // Prevent form submission if it were a form submit event

    const button = e.target.closest('button');
    const commentIndex = button.getAttribute('data-comment-index');
    const orderId = button.getAttribute('data-order-id');

    console.log(`💾 Kaydetme işlemi başlatılıyor - Yorum: ${commentIndex}, Sipariş: ${orderId}`);

    const orderNumberInput = document.querySelector(`.order-number-input[data-comment-index="${commentIndex}"]`);
    const trackingNumberInput = document.querySelector(`.tracking-number-input[data-comment-index="${commentIndex}"]`);
    const shippingStatusInput = document.querySelector(`.shipping-status-select[data-comment-index="${commentIndex}"]`);
    const shippingNotesInput = document.querySelector(`.shipping-notes-input[data-comment-index="${commentIndex}"]`);

    if (!orderNumberInput || !trackingNumberInput || !shippingStatusInput) {
        console.error('❌ Gerekli input elementleri bulunamadı!');
        return;
    }

    const orderNumber = orderNumberInput.value.trim();
    const trackingNumber = trackingNumberInput.value.trim();
    const shippingStatus = shippingStatusInput.value;
    const shippingNotes = shippingNotesInput.value.trim();

    if (!orderNumber && !trackingNumber) {
        showAlert('Lütfen Order Number veya Tracking Number girin!', 'warning');
        return;
    }

    // Disable button and show loading
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    button.disabled = true;

    // Backend API'ye gönder
    fetch('/api/admin/orders/manual-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            orderId: orderId,
            commentIndex: parseInt(commentIndex),
            orderNumber: orderNumber,
            trackingNumber: trackingNumber,
            shippingStatus: shippingStatus,
            shippingNotes: shippingNotes
        })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showAlert('Yorum detayı başarıyla kaydedildi! ✅', 'success');

            // Admin panel sync sinyali gönder
            localStorage.setItem('admin-comment-details-update', JSON.stringify({
                action: 'comment-details-updated', // Or a more specific update action
                orderId: orderId,
                commentIndex: parseInt(commentIndex),
                filledCount: result.filledCount,
                totalCount: result.totalCount,
                timestamp: Date.now()
            }));

            // Comment item'ı güncelle
            const commentItem = document.getElementById(`comment-item-${commentIndex}`);
            if (commentItem) {
                commentItem.className = 'comment-detail-item completed';

                const detailInfo = `
                    <div class="comment-detail-info">
                        <div class="detail-row">
                            <span class="detail-label">Order Number:</span>
                            <span class="detail-value">${orderNumber}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Tracking Number:</span>
                            <span class="detail-value">${trackingNumber || 'Belirtilmemiş'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Shipping Status:</span>
                            <span class="detail-value">${getShippingStatusText(shippingStatus)}</span>
                        </div>
                        ${shippingNotes ? `
                        <div class="detail-row">
                            <span class="detail-label">Notlar:</span>
                            <span class="detail-value">${shippingNotes}</span>
                        </div>
                        ` : ''}
                        <button class="btn btn-outline btn-small edit-comment-detail" data-comment-index="${commentIndex}" data-order-id="${orderId}">
                            <i class="fas fa-edit"></i>
                            Düzenle
                        </button>
                    </div>
                `;
                const formContainer = commentItem.querySelector('.comment-detail-form');
                if (formContainer) {
                    formContainer.outerHTML = detailInfo;
                }
            }

            // Status'u güncelle
            const statusElement = commentItem.querySelector('.comment-status');
            if (statusElement) {
                statusElement.className = 'comment-status completed';
                statusElement.innerHTML = '✅ Tamamlandı';
            }

            // Progress header'ı güncelle
            const headerElement = document.querySelector('.comment-details-header');
            if (headerElement && result.filledCount && result.totalCount) {
                const progressPercentage = Math.round((result.filledCount / result.totalCount) * 100);
                headerElement.innerHTML = `
                    <h4>Yorum Detayları (${result.filledCount}/${result.totalCount} Tamamlandı)</h4>
                    <div class="details-progress">
                        <div class="details-progress-bar">
                            <div class="details-progress-fill" style="width: ${progressPercentage}%"></div>
                        </div>
                        <span class="details-progress-text">${progressPercentage}%</span>
                    </div>
                `;
            }

            // Event listener'ları yeniden ekle
            setTimeout(() => {
                setupCommentDetailsEventListeners(orderId);
            }, 100);

            // Dashboard güncellemesi
            setTimeout(() => {
                loadOrdersData();
            }, 200);

        } else {
            showAlert(result.error || 'Kaydetme başarısız!', 'error');
        }
    })
    .catch(error => {
        console.error('❌ Yorum detayı kaydetme hatası:', error);
        showAlert('Bir hata oluştu, lütfen tekrar deneyin.', 'error');
    })
    .finally(() => {
        // Re-enable button only if not part of a larger modal update
        if (!document.getElementById('orderDetailsModal')?.contains(button)) {
            button.innerHTML = '<i class="fas fa-save"></i> Kaydet';
            button.disabled = false;
        }
    });
}

// Listener for editing a comment detail
function editCommentDetailListener(e) {
    e.preventDefault();

    const button = e.target.closest('button');
    const commentIndex = button.getAttribute('data-comment-index');
    const orderId = button.getAttribute('data-order-id');

    console.log(`✏️ Düzenleme işlemi başlatılıyor - Yorum: ${commentIndex}, Sipariş: ${orderId}`);

    const commentItem = document.getElementById(`comment-item-${commentIndex}`);
    if (!commentItem) {
        console.error('❌ Comment item bulunamadı!');
        return;
    }

    // Mevcut comment-detail-info içeriğini al
    const detailInfoDiv = commentItem.querySelector('.comment-detail-info');
    if (!detailInfoDiv) {
        console.error('❌ Detail info div bulunamadı!');
        return;
    }

    // Get current values for pre-filling the form
    const orderNumber = detailInfoDiv.querySelector('.detail-value:nth-of-type(1)')?.textContent || '';
    const trackingNumber = detailInfoDiv.querySelector('.detail-value:nth-of-type(2)')?.textContent || '';
    const shippingStatusText = detailInfoDiv.querySelector('.detail-value:nth-of-type(3)')?.textContent;
    let shippingStatusValue = 'not_shipped'; // Default value

    if (shippingStatusText) {
        if (shippingStatusText.includes('Henüz Kargoya Verilmedi')) shippingStatusValue = 'not_shipped';
        else if (shippingStatusText.includes('Kargoya Verildi')) shippingStatusValue = 'shipped';
        else if (shippingStatusText.includes('Dağıtımda')) shippingStatusValue = 'in_transit';
        else if (shippingStatusText.includes('Teslim Edildi')) shippingStatusValue = 'delivered';
    }

    const shippingNotes = detailInfoDiv.querySelector('.detail-value:last-child:not(.detail-label)')?.textContent || '';

    // Create the form HTML
    const formHTML = `
        <div class="comment-detail-form" id="form-${commentIndex}">
            <div class="form-group">
                <label>Order Number:</label>
                <input type="text" class="order-number-input" data-comment-index="${commentIndex}" placeholder="Order numarasını girin..." value="${orderNumber}">
            </div>
            <div class="form-group">
                <label>Tracking Number:</label>
                <input type="text" class="tracking-number-input" data-comment-index="${commentIndex}" placeholder="Tracking numarasını girin..." value="${trackingNumber}">
            </div>
            <div class="form-group">
                <label>Shipping Status:</label>
                <select class="shipping-status-select" data-comment-index="${commentIndex}">
                    <option value="not_shipped" ${shippingStatusValue === 'not_shipped' ? 'selected' : ''}>Henüz Gönderilmedi</option>
                    <option value="shipped" ${shippingStatusValue === 'shipped' ? 'selected' : ''}>Gönderildi</option>
                    <option value="in_transit" ${shippingStatusValue === 'in_transit' ? 'selected' : ''}>Yolda</option>
                    <option value="delivered" ${shippingStatusValue === 'delivered' ? 'selected' : ''}>Teslim Edildi</option>
                </select>
            </div>
            <div class="form-group">
                <label>Notlar:</label>
                <textarea class="shipping-notes-input" data-comment-index="${commentIndex}" placeholder="Ek notlar...">${shippingNotes}</textarea>
            </div>
            <button class="btn btn-primary btn-small save-comment-detail" data-comment-index="${commentIndex}" data-order-id="${orderId}">
                <i class="fas fa-save"></i>
                Kaydet
            </button>
        </div>
    `;

    // Replace the detail info with the form
    detailInfoDiv.outerHTML = formHTML;
}

// Interval for checking storage changes for comment details update
setInterval(() => {
    const updateSignal = localStorage.getItem('admin-comment-details-update');
    if (updateSignal) {
        try {
            const updateData = JSON.parse(updateSignal);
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

                // Order details modalı açık mı kontrol et - MODAL KAPATMA YERİNE SADECe İÇERİĞİ YENİLE
                const detailsModal = document.getElementById('orderDetailsModal');
                if (detailsModal && updateData.orderId) {
                    // Modalın içeriğini yenile, modalı kapatma
                    setTimeout(() => {
                        refreshOrderDetailsContent(updateData.orderId);
                    }, 300);
                }

                // Siparişleri anında yenile (daha hızlı)
                if (currentSection === 'orders') {
                    setTimeout(() => {
                        loadOrdersData();
                    }, 100);
                }

                console.log('🔔 Yorum detayları güncelleme bildirimi gönderildi!');
            }
            // Clear the signal after processing
            localStorage.removeItem('admin-comment-details-update');
        } catch (error) {
            console.error('Error processing comment details update signal:', error);
            localStorage.removeItem('admin-comment-details-update'); // Clear corrupted signal
        }
    }
}, 500); // Check every 500ms

// Helper to show a toast notification for success
function showSuccessToast(message, title) {
    // Implement a toast notification system if available, otherwise use showAlert
    if (typeof Toastify !== 'undefined') {
        Toastify({
            text: message,
            duration: 3000,
            gravity: 'bottom',
            position: 'right',
            stopOnFocus: true,
            style: {
                background: 'linear-gradient(135deg, #00d4aa, #00b894)',
                color: '#0a0b1e',
                borderRadius: '10px',
                padding: '15px 25px',
                fontWeight: 600
            },
            close: true,
            offset: {
                y: 30
            }
        }).showToast();
    } else {
        // Fallback to showAlert if Toastify is not available
        showAlert(message, 'success');
    }
}

// Event listeners for comment details form submission and editing
function setupCommentDetailsEventListeners(orderId) {
    // Save listeners
    document.querySelectorAll('.save-comment-detail').forEach(button => {
        // Remove existing listener to prevent duplicates
        button.removeEventListener('click', saveCommentDetailListener);
        button.addEventListener('click', saveCommentDetailListener);
    });

    // Edit listeners
    document.querySelectorAll('.edit-comment-detail').forEach(button => {
        // Remove existing listener to prevent duplicates
        button.removeEventListener('click', editCommentDetailListener);
        button.addEventListener('click', editCommentDetailListener);
    });
}

// Listener for saving a single comment detail
function saveCommentDetailListener(e) {
    e.preventDefault(); // Prevent form submission if it were a form submit event

    const button = e.target.closest('button');
    const commentIndex = button.getAttribute('data-comment-index');
    const orderId = button.getAttribute('data-order-id');

    console.log(`💾 Kaydetme işlemi başlatılıyor - Yorum: ${commentIndex}, Sipariş: ${orderId}`);

    const orderNumberInput = document.querySelector(`.order-number-input[data-comment-index="${commentIndex}"]`);
    const trackingNumberInput = document.querySelector(`.tracking-number-input[data-comment-index="${commentIndex}"]`);
    const shippingStatusInput = document.querySelector(`.shipping-status-select[data-comment-index="${commentIndex}"]`);
    const shippingNotesInput = document.querySelector(`.shipping-notes-input[data-comment-index="${commentIndex}"]`);

    if (!orderNumberInput || !trackingNumberInput || !shippingStatusInput) {
        console.error('❌ Gerekli input elementleri bulunamadı!');
        return;
    }

    const orderNumber = orderNumberInput.value.trim();
    const trackingNumber = trackingNumberInput.value.trim();
    const shippingStatus = shippingStatusInput.value;
    const shippingNotes = shippingNotesInput.value.trim();

    if (!orderNumber && !trackingNumber) {
        showAlert('Lütfen Order Number veya Tracking Number girin!', 'warning');
        return;
    }

    // Disable button and show loading
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    button.disabled = true;

    // Backend API'ye gönder
    fetch('/api/admin/orders/manual-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            orderId: orderId,
            commentIndex: parseInt(commentIndex),
            orderNumber: orderNumber,
            trackingNumber: trackingNumber,
            shippingStatus: shippingStatus,
            shippingNotes: shippingNotes
        })
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showAlert('Yorum detayı başarıyla kaydedildi! ✅', 'success');

            // Admin panel sync sinyali gönder
            localStorage.setItem('admin-comment-details-update', JSON.stringify({
                action: 'comment-details-updated', // Or a more specific update action
                orderId: orderId,
                commentIndex: parseInt(commentIndex),
                filledCount: result.filledCount,
                totalCount: result.totalCount,
                timestamp: Date.now()
            }));

            // Comment item'ı güncelle
            const commentItem = document.getElementById(`comment-item-${commentIndex}`);
            if (commentItem) {
                commentItem.className = 'comment-detail-item completed';

                const detailInfo = `
                    <div class="comment-detail-info">
                        <div class="detail-row">
                            <span class="detail-label">Order Number:</span>
                            <span class="detail-value">${orderNumber}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Tracking Number:</span>
                            <span class="detail-value">${trackingNumber || 'Belirtilmemiş'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Shipping Status:</span>
                            <span class="detail-value">${getShippingStatusText(shippingStatus)}</span>
                        </div>
                        ${shippingNotes ? `
                        <div class="detail-row">
                            <span class="detail-label">Notlar:</span>
                            <span class="detail-value">${shippingNotes}</span>
                        </div>
                        ` : ''}
                        <button class="btn btn-outline btn-small edit-comment-detail" data-comment-index="${commentIndex}" data-order-id="${orderId}">
                            <i class="fas fa-edit"></i>
                            Düzenle
                        </button>
                    </div>
                `;
                const formContainer = commentItem.querySelector('.comment-detail-form');
                if (formContainer) {
                    formContainer.outerHTML = detailInfo;
                }
            }

            // Status'u güncelle
            const statusElement = commentItem.querySelector('.comment-status');
            if (statusElement) {
                statusElement.className = 'comment-status completed';
                statusElement.innerHTML = '✅ Tamamlandı';
            }

            // Progress header'ı güncelle
            const headerElement = document.querySelector('.comment-details-header');
            if (headerElement && result.filledCount && result.totalCount) {
                const progressPercentage = Math.round((result.filledCount / result.totalCount) * 100);
                headerElement.innerHTML = `
                    <h4>Yorum Detayları (${result.filledCount}/${result.totalCount} Tamamlandı)</h4>
                    <div class="details-progress">
                        <div class="details-progress-bar">
                            <div class="details-progress-fill" style="width: ${progressPercentage}%"></div>
                        </div>
                        <span class="details-progress-text">${progressPercentage}%</span>
                    </div>
                `;
            }

            // Event listener'ları yeniden ekle
            setTimeout(() => {
                setupCommentDetailsEventListeners(orderId);
            }, 100);

            // Dashboard güncellemesi
            setTimeout(() => {
                loadOrdersData();
            }, 200);

        } else {
            showAlert(result.error || 'Kaydetme başarısız!', 'error');
        }
    })
    .catch(error => {
        console.error('❌ Yorum detayı kaydetme hatası:', error);
        showAlert('Bir hata oluştu, lütfen tekrar deneyin.', 'error');
    })
    .finally(() => {
        // Re-enable button only if not part of a larger modal update
        if (!document.getElementById('orderDetailsModal')?.contains(button)) {
            button.innerHTML = '<i class="fas fa-save"></i> Kaydet';
            button.disabled = false;
        }
    });
}

// Listener for editing a comment detail
function editCommentDetailListener(e) {
    e.preventDefault();

    const button = e.target.closest('button');
    const commentIndex = button.getAttribute('data-comment-index');
    const orderId = button.getAttribute('data-order-id');

    console.log(`✏️ Düzenleme işlemi başlatılıyor - Yorum: ${commentIndex}, Sipariş: ${orderId}`);

    const commentItem = document.getElementById(`comment-item-${commentIndex}`);
    if (!commentItem) {
        console.error('❌ Comment item bulunamadı!');
        return;
    }

    // Mevcut comment-detail-info içeriğini al
    const detailInfoDiv = commentItem.querySelector('.comment-detail-info');
    if (!detailInfoDiv) {
        console.error('❌ Detail info div bulunamadı!');
        return;
    }

    // Get current values for pre-filling the form
    const orderNumber = detailInfoDiv.querySelector('.detail-value:nth-of-type(1)')?.textContent || '';
    const trackingNumber = detailInfoDiv.querySelector('.detail-value:nth-of-type(2)')?.textContent || '';
    const shippingStatusText = detailInfoDiv.querySelector('.detail-value:nth-of-type(3)')?.textContent;
    let shippingStatusValue = 'not_shipped'; // Default value

    if (shippingStatusText) {
        if (shippingStatusText.includes('Henüz Kargoya Verilmedi')) shippingStatusValue = 'not_shipped';
        else if (shippingStatusText.includes('Kargoya Verildi')) shippingStatusValue = 'shipped';
        else if (shippingStatusText.includes('Dağıtımda')) shippingStatusValue = 'in_transit';
        else if (shippingStatusText.includes('Teslim Edildi')) shippingStatusValue = 'delivered';
    }

    const shippingNotes = detailInfoDiv.querySelector('.detail-value:last-child:not(.detail-label)')?.textContent || '';

    // Create the form HTML
    const formHTML = `
        <div class="comment-detail-form" id="form-${commentIndex}">
            <div class="form-group">
                <label>Order Number:</label>
                <input type="text" class="order-number-input" data-comment-index="${commentIndex}" placeholder="Order numarasını girin..." value="${orderNumber}">
            </div>
            <div class="form-group">
                <label>Tracking Number:</label>
                <input type="text" class="tracking-number-input" data-comment-index="${commentIndex}" placeholder="Tracking numarasını girin..." value="${trackingNumber}">
            </div>
            <div class="form-group">
                <label>Shipping Status:</label>
                <select class="shipping-status-select" data-comment-index="${commentIndex}">
                    <option value="not_shipped" ${shippingStatusValue === 'not_shipped' ? 'selected' : ''}>Henüz Gönderilmedi</option>
                    <option value="shipped" ${shippingStatusValue === 'shipped' ? 'selected' : ''}>Gönderildi</option>
                    <option value="in_transit" ${shippingStatusValue === 'in_transit' ? 'selected' : ''}>Yolda</option>
                    <option value="delivered" ${shippingStatusValue === 'delivered' ? 'selected' : ''}>Teslim Edildi</option>
                </select>
            </div>
            <div class="form-group">
                <label>Notlar:</label>
                <textarea class="shipping-notes-input" data-comment-index="${commentIndex}" placeholder="Ek notlar...">${shippingNotes}</textarea>
            </div>
            <button class="btn btn-primary btn-small save-comment-detail" data-comment-index="${commentIndex}" data-order-id="${orderId}">
                <i class="fas fa-save"></i>
                Kaydet
            </button>
        </div>
    `;

    // Replace the detail info with the form
    detailInfoDiv.outerHTML = formHTML;
}