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
let uploadedPhotos = [];

// Chart instances
let salesChart = null;
let platformChart = null;
let satisfactionChart = null;

// Global initialization flag
let dashboardInitialized = false;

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

// DOM yüklendiğinde çalış
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Dashboard initializing...');

    // Check authentication
    if (!checkAuthStatus()) {
        console.log('❌ User not authenticated, redirecting...');
        window.location.href = 'auth.html';
        return;
    }

    // Initialize dashboard
    initializeDashboard();

    // Load user data
    loadUserData();

    // Setup navigation
    setupNavigation();

    // Initialize forms
    initializeRatingForm();

    // Load initial data
    loadDashboardData();

    // Setup real-time sync with admin panel
    setupAdminPanelSync();

    console.log('✅ Dashboard initialized successfully');
});

function checkAuthStatus() {
    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    const user = localStorage.getItem(CONFIG.USER_KEY);
    return token && user;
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
        if (e.key === 'admin-order-update' || e.key === 'admin-progress-update') {
            console.log('📊 Admin panelden güncelleme sinyali alındı:', e.key);

            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update' || updateData.action === 'order-progress') {
                    console.log(`📈 Sipariş ${updateData.orderId} progress güncelleniyor: ${updateData.progress}%`);

                    // Hemen siparişleri yenile
                    if (currentSection === 'orders') {
                        loadOrdersData();
                    }

                    // Dashboard stats'ları güncelle
                    updateDashboardStats();
                }
            } catch (error) {
                console.error('❌ Admin sync parse error:', error);
            }
        }

        // Order sync signals
        if (e.key === 'admin-order-sync' || e.key === 'order-progress-sync') {
            console.log('🔄 Order sync signal received');
            setTimeout(() => {
                loadOrdersData();
                updateDashboardStats();
            }, 500);
        }
    });

    // Custom event listeners for same-tab updates
    window.addEventListener('adminProgressUpdate', function(event) {
        console.log('📊 Admin progress update event received:', event.detail);

        if (currentSection === 'orders') {
            loadOrdersData();
        }
        updateDashboardStats();
    });

    // Periodic sync check
    setInterval(() => {
        syncWithAdminPanel();
    }, 10000); // Her 10 saniyede bir sync kontrolü

    console.log('✅ Admin panel senkronizasyonu kuruldu');
}

// Admin panel ile senkronizasyon fonksiyonu
async function syncWithAdminPanel() {
    try {
        // Backend'den güncel verileri al
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);
        if (!token) return;

        const response = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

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
    } catch (error) {
        console.log('⚠️ Admin sync error (normal during development):', error);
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
    const navItems = document.querySelectorAll('.nav-item');
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            if (section) {
                showSection(section);
                updateActiveNavItem(this, navItems);
            }
        });
    });

    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            if (section) {
                showSection(section);
                // Update nav item as well
                const targetNavItem = document.querySelector(`[data-section="${section}"]`);
                if (targetNavItem) {
                    updateActiveNavItem(targetNavItem, navItems);
                }
            }
        });
    });
}

function showSection(sectionName) {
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
        case "analytics-dashboard":
            loadAnalyticsData();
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
    setupPhotoUpload();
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

    deliveryOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove active from all
            deliveryOptions.forEach(opt => opt.classList.remove('selected'));

            // Add selected to clicked
            this.classList.add('selected');

            // Update selected delivery
            selectedDelivery = this.getAttribute('data-delivery');

            console.log('Delivery selected:', selectedDelivery);
        });
    });
}

function setupPhotoUpload() {
    const uploadArea = document.getElementById('photoUploadArea');
    const photoInput = document.getElementById('photoInput');
    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');

    if (!uploadArea || !photoInput) return;

    // Click to upload
    uploadArea.addEventListener('click', function() {
        photoInput.click();
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('drag-over');
    });

    uploadArea.addEventListener('dragleave', function() {
        this.classList.remove('drag-over');
    });

    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');

        const files = Array.from(e.dataTransfer.files);
        handlePhotoFiles(files);
    });

    // File input change
    photoInput.addEventListener('change', function() {
        const files = Array.from(this.files);
        handlePhotoFiles(files);
    });
}

function handlePhotoFiles(files) {
    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');
    if (!uploadedPhotosContainer) return;

    files.forEach(file => {
        if (file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024) {
            const reader = new FileReader();

            reader.onload = function(e) {
                const photoData = {
                    name: file.name,
                    size: file.size,
                    data: e.target.result
                };

                uploadedPhotos.push(photoData);
                displayUploadedPhoto(photoData);
            };

            reader.readAsDataURL(file);
        }
    });
}

function displayUploadedPhoto(photoData) {
    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');
    if (!uploadedPhotosContainer) return;

    const photoElement = document.createElement('div');
    photoElement.className = 'uploaded-photo';
    photoElement.innerHTML = `
        <img src="${photoData.data}" alt="${photoData.name}">
        <div class="photo-info">
            <span class="photo-name">${photoData.name}</span>
            <button class="remove-photo-btn" onclick="removePhoto('${photoData.name}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    uploadedPhotosContainer.appendChild(photoElement);
}

function removePhoto(photoName) {
    uploadedPhotos = uploadedPhotos.filter(photo => photo.name !== photoName);

    // Remove from DOM
    const photoElements = document.querySelectorAll('.uploaded-photo');
    photoElements.forEach(element => {
        const nameElement = element.querySelector('.photo-name');
        if (nameElement && nameElement.textContent === photoName) {
            element.remove();
        }
    });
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
        // Validate form
        if (!selectedPlatform) {
            showAlert('Lütfen bir platform seçin!', 'error');
            return;
        }

        const productUrl = document.getElementById('productUrl').value;
        if (!productUrl) {
            showAlert('Lütfen ürün URL\'sini girin!', 'error');
            return;
        }

        // Prepare order data
        const orderData = {
            platform: selectedPlatform,
            productUrl: productUrl,
            customComment: document.getElementById('customComment').value,
            keywords: document.getElementById('keywords').value,
            rating: selectedRating,
            commentCount: parseInt(document.getElementById('commentCount').value) || 5,
            deliveryOption: selectedDelivery,
            totalPrice: calculateOrderPrice(),
            uploadedImages: uploadedPhotos
        };

        showAlert('Sipariş gönderiliyor...', 'info');

        const token = localStorage.getItem(CONFIG.TOKEN_KEY);
        const response = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (response.ok) {
            showAlert('Sipariş başarıyla oluşturuldu!', 'success');

            // LocalStorage'a da ekle (admin panel sync için)
            const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            userOrders.unshift(result.order);
            localStorage.setItem('userOrders', JSON.stringify(userOrders));

            // Admin panel'e sinyali gönder
            localStorage.setItem('admin-order-sync', JSON.stringify({
                action: 'order-created',
                order: result.order,
                timestamp: Date.now()
            }));

            // Custom event dispatch
            const event = new CustomEvent('orderCreated', {
                detail: { order: result.order }
            });
            document.dispatchEvent(event);

            resetRatingForm();

            // Refresh orders if on orders page
            if (currentSection === 'orders') {
                loadOrdersData();
            }

            // Update dashboard stats
            updateDashboardStats();

        } else {
            showAlert(result.error || 'Sipariş oluşturulamadı!', 'error');
        }

    } catch (error) {
        console.error('Order submission error:', error);
        showAlert('Sipariş gönderilirken hata oluştu!', 'error');
    }
}

function calculateOrderPrice() {
    const commentCountInput = document.getElementById('commentCount');
    const commentCount = commentCountInput ? parseInt(commentCountInput.value) || 5 : 5;
    const basePrice = 2.99;
    const deliveryMultiplier = selectedDelivery === '24hours' ? 1.5 :
                             selectedDelivery === '3days' ? 1.0 : 0.8;

    return (commentCount * basePrice * deliveryMultiplier).toFixed(2);
}

function setupPriceCalculation() {
    const commentCountInput = document.getElementById('commentCount');
    const totalPriceDisplay = document.getElementById('totalPriceDisplay');

    if (commentCountInput && totalPriceDisplay) {
        const updatePrice = () => {
            const calculatedPrice = calculateOrderPrice();
            totalPriceDisplay.textContent = `$${calculatedPrice}`;
        };

        commentCountInput.addEventListener('input', updatePrice);
        // Initial price calculation
        updatePrice();
    }
}

function resetRatingForm() {
    // Reset platform selection
    document.querySelectorAll('.platform-option').forEach(opt => opt.classList.remove('active'));
    selectedPlatform = null;

    // Reset form fields
    const form = document.getElementById('orderForm');
    if (form) form.reset();

    // Reset uploaded photos
    uploadedPhotos = [];
    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');
    if (uploadedPhotosContainer) {
        uploadedPhotosContainer.innerHTML = '';
    }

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
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);

        // Load orders for stats - Backend'den önce localStorage'dan al
        let orders = JSON.parse(localStorage.getItem('userOrders') || '[]');

        // Backend'den de al ve karşılaştır
        try {
            const ordersResponse = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (ordersResponse.ok) {
                const backendOrders = await ordersResponse.json();

                // Backend verilerini prioritize et ama localStorage'ı da güncelle
                if (backendOrders.length > 0) {
                    orders = backendOrders;
                    localStorage.setItem('userOrders', JSON.stringify(orders));
                }

                console.log('📊 Dashboard stats güncellendi - Backend verileri kullanıldı');
            } else {
                console.log('📊 Dashboard stats - localStorage verileri kullanıldı');
            }
        } catch (apiError) {
            console.log('📊 Dashboard stats - API error, localStorage fallback:', apiError);
        }

        updateStatsDisplay(orders);

    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

function updateStatsDisplay(orders) {
    const totalComments = orders.reduce((sum, order) => sum + (order.comment_count || 0), 0);
    const avgRating = orders.length > 0 ?
        (orders.reduce((sum, order) => sum + (order.rating || 5), 0) / orders.length).toFixed(1) : '0.0';
    const totalSpent = orders.reduce((sum, order) => sum + parseFloat(order.total_price || 0), 0);
    const completedOrders = orders.filter(order => order.status === 'completed').length;

    // Update stat cards
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        const label = card.querySelector('.stat-label').textContent;
        const numberElement = card.querySelector('.stat-number');

        if (label.includes('Yorum') && numberElement) {
            numberElement.textContent = totalComments.toString();
        } else if (label.includes('Rating') && numberElement) {
            numberElement.textContent = avgRating;
        } else if (label.includes('Bütçe') && numberElement) {
            numberElement.textContent = `$${totalSpent.toFixed(2)}`;
        } else if (label.includes('Tamamlanan') && numberElement) {
            numberElement.textContent = completedOrders.toString();
        } else if (label.includes('Toplam') && numberElement) {
            numberElement.textContent = orders.length.toString();
        }
    });
}

function loadRecentActivities() {
    const activityList = document.querySelector('.activity-list');
    if (!activityList) return;

    // Get recent orders for activities
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const recentOrders = orders.slice(0, 5); // Son 5 sipariş

    const activities = recentOrders.map(order => ({
        icon: order.status === 'completed' ? 'fas fa-check' : 'fas fa-clock',
        message: `${order.platform?.toUpperCase()} siparişi ${getStatusText(order.status)}`,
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

        // Backend'den güncel verileri al
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/orders`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const backendOrders = await response.json();
                orders = backendOrders;

                // localStorage'ı güncel verilerle güncelle
                localStorage.setItem('userOrders', JSON.stringify(orders));

                console.log('📦 Siparişler backend\'den yüklendi ve localStorage güncellendi');
            } else {
                console.log('📦 Siparişler localStorage\'dan yüklendi (backend error)');
            }
        } catch (apiError) {
            console.log('📦 API error, localStorage fallback kullanıldı:', apiError);
        }

        displayOrders(orders);

    } catch (error) {
        console.error('Error loading orders:', error);

        // Fallback: localStorage'dan yükle
        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        displayOrders(orders);
    }
}

function displayOrders(orders) {
    const ordersContainer = document.getElementById('orders-list');
    if (!ordersContainer) return;

    if (orders.length === 0) {
        ordersContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Henüz sipariş yok</h3>
                <p>İlk siparişinizi oluşturmak için "Yorum & Rating Yap" bölümüne gidin</p>
            </div>
        `;
        return;
    }

    ordersContainer.innerHTML = orders.map(order => `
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
                    <span class="value">${order.comment_count}</span>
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
        </div>
    `).join('');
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

function loadSupportData() {
    console.log('Loading support data...');
    // Implementation for loading support tickets, FAQ, etc.
}

function loadAnalyticsData() {
    console.log('Loading analytics data...');
    // Implementation for analytics charts and data
}

// Utility functions
function showAlert(message, type = 'info') {
    const alertContainer = document.getElementById('alert-container') || createAlertContainer();

    const alertElement = document.createElement('div');
    alertElement.className = `alert alert-${type}`;
    alertElement.innerHTML = `
        <div class="alert-content">
            <i class="fas fa-${getAlertIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="alert-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;

    alertContainer.appendChild(alertElement);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alertElement.parentNode) {
            alertElement.remove();
        }
    }, 5000);
}

function createAlertContainer() {
    const container = document.createElement('div');
    container.id = 'alert-container';
    container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        display: flex;
        flex-direction: column;
        gap: 10px;
    `;

    document.body.appendChild(container);
    return container;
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

// Export functions for global access
window.showSection = showSection;
window.removePhoto = removePhoto;
window.submitOrder = submitOrder;

console.log('✅ Dashboard.js loaded with admin panel sync');