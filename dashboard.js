// Dashboard.js - Kullanıcı Dashboard Yönetimi

// Configuration
const CONFIG = {
    API_BASE_URL: window.location.hostname.includes('replit.dev')
        ? '/api'
        : 'https://be2c1ca5-98f9-4b1b-9736-2005317eaa89-00-h9twhurjczu4.pike.replit.dev:5000/api',
    TOKEN_KEY: 'trustreviewz_token',
    USER_KEY: 'trustreviewz_user'
};

// Global değişkenler
let currentSection = 'rating-maker';
let selectedPlatform = null;
let selectedRating = 5;
let selectedDelivery = '3days';
let uploadedPhotos = [];

// DOM yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Dashboard yükleniyor...');

    // Check authentication on page load
    const token = localStorage.getItem('trustreviewz_token');
    if (!token) {
        console.log('No auth token found, redirecting to login');
        window.location.href = 'auth.html';
        return;
    }

    // Sayfa yüklenme animasyonu
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);

    // Hoş geldin mesajı
    setTimeout(() => {
        showAlert('Hoş geldiniz! Dashboard\'a başarıyla giriş yaptınız.', 'success');
    }, 1000);

    // Tüm başlangıç fonksiyonlarını çalıştır
    initializeDashboard();
    initializeSidebar();
    initializeNavigation();
    initializeRatingMaker();
    initializePlatformChart();
    initializeSearch();
    initializeMobileNavigation();
    initializeLiveChat();
    initializeNotifications();
    updateDashboardStats();
    updateSpentBudget();

    // Varsayılan olarak rating-maker bölümünü göster ve navigasyonu ayarla
    showSection('rating-maker');

    // Sol panelde rating-maker'ı aktif et
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    const ratingMakerNavItem = document.querySelector('.nav-item[data-section="rating-maker"]');
    if (ratingMakerNavItem) {
        ratingMakerNavItem.classList.add('active');
    }

    // Mobil navigasyonu da güncelle
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    mobileNavItems.forEach(item => item.classList.remove('active'));
    const ratingMakerMobileNavItem = document.querySelector('.mobile-nav-item[data-section="rating-maker"]');
    if (ratingMakerMobileNavItem) {
        ratingMakerMobileNavItem.classList.add('active');
    }

    console.log('✅ Dashboard başarıyla yüklendi');
});

// Dashboard başlatma
function initializeDashboard() {
    console.log('🚀 Dashboard başlatılıyor...');

    // Admin panel ile senkronizasyonu başlat
    initializeAdminSync();

    // Charts'ı başlat (eğer canvas elementleri varsa)
    setTimeout(() => {
        initializeCharts();
    }, 1000);
}

// Charts initialization
function initializeCharts() {
    console.log('📊 Initializing charts...');

    // Sales chart
    const salesCanvas = document.getElementById('salesChart');
    if (salesCanvas) {
        console.log('✅ Sales chart canvas found');
        // Chart kodu buraya eklenebilir
    } else {
        console.log('❌ Sales chart canvas not found');
    }

    // Platform chart
    const platformCanvas = document.getElementById('platformChart');
    if (platformCanvas) {
        console.log('✅ Platform chart canvas found');
        // Chart kodu buraya eklenebilir
    } else {
        console.log('❌ Platform chart canvas not found');
    }
}

// Sidebar yönetimi
function initializeSidebar() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            toggleSidebar();
        });
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            toggleMobileSidebar();
        });
    }

    // Sidebar dışına tıklanınca kapat (mobil)
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');

    if (sidebar && mainContent) {
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('expanded');
    }
}

function toggleMobileSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// Navigasyon yönetimi
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');

    // Sidebar navigasyon
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionName = this.getAttribute('data-section');
            if (sectionName) {
                showSection(sectionName);
                updateActiveNavItem(this, navItems);

                // Mobil sidebar'ı kapat
                const sidebar = document.querySelector('.sidebar');
                if (sidebar && window.innerWidth <= 1024) {
                    sidebar.classList.remove('active');
                }
            }
        });
    });

    // Mobil navigasyon
    mobileNavItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionName = this.getAttribute('data-section');
            if (sectionName) {
                showSection(sectionName);
                updateActiveNavItem(this, mobileNavItems);
            }
        });
    });

    // Hızlı işlem butonları
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const sectionName = this.getAttribute('data-section');
            if (sectionName) {
                showSection(sectionName);

                // Sidebar navigasyonunu da güncelle
                const targetNavItem = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
                if (targetNavItem) {
                    updateActiveNavItem(targetNavItem, navItems);
                }

                // Mobil navigasyonu da güncelle
                const targetMobileNavItem = document.querySelector(`.mobile-nav-item[data-section="${sectionName}"]`);
                if (targetMobileNavItem) {
                    updateActiveNavItem(targetMobileNavItem, mobileNavItems);
                }
            }
        });
    });
}

function showSection(sectionName) {
    // Mevcut aktif bölümü gizle
    const currentActiveSection = document.querySelector('.content-section.active');
    if (currentActiveSection) {
        currentActiveSection.classList.remove('active');
    }

    // Yeni bölümü göster
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionName;

        // Sayfa başlığını güncelle
        updatePageTitle(sectionName);

        // Bölüm özel işlemlerini çalıştır
        handleSectionSpecificTasks(sectionName);

        console.log('📄 Bölüm değiştirildi:', sectionName);
    }
}

function updateActiveNavItem(activeItem, allItems) {
    allItems.forEach(item => item.classList.remove('active'));
    activeItem.classList.add('active');
}

function updatePageTitle(sectionName) {
    const pageTitle = document.querySelector('.page-title');
    const titles = {
        'dashboard': 'Ana Sayfa',
        'rating-maker': 'Yorum & Rating Yap',
        'reviews': 'Yorum Yönetimi',
        'orders': 'Siparişlerim',
        'profile': 'Profil Ayarları',
        'support': 'Destek Merkezi'
    };

    if (pageTitle && titles[sectionName]) {
        pageTitle.textContent = titles[sectionName];
    }
}

function handleSectionSpecificTasks(sectionName) {
    switch(sectionName) {
        case 'dashboard':
            updateDashboardStats();
            break;
        case 'rating-maker':
            resetRatingForm();
            break;
        case 'orders':
            loadOrdersData();
            break;
        case 'profile':
            loadProfileData();
            break;
        case 'support':
            loadSupportData();
            break;
    }
}

// Rating Maker bölümü
function initializeRatingMaker() {
    initializePlatformSelector();
    initializeRatingSelector();
    initializePhotoUpload();
    initializeDeliveryOptions();
    initializePriceCalculator();
    initializeSubmitButton();
}

function initializePlatformSelector() {
    const platformOptions = document.querySelectorAll('.platform-option');
    const productUrlInput = document.getElementById('productUrl');

    platformOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Önceki seçimi temizle
            platformOptions.forEach(opt => opt.classList.remove('active'));

            // Yeni seçimi işaretle
            this.classList.add('active');
            selectedPlatform = this.getAttribute('data-platform');

            // Platform'a göre URL placeholder'ını güncelle
            if (productUrlInput) {
                updateUrlPlaceholder(selectedPlatform, productUrlInput);
            }

            console.log('🌐 Platform seçildi:', selectedPlatform);
            updatePrice();
        });
    });
}

function updateUrlPlaceholder(platform, inputElement) {
    const placeholders = {
        'etsy': 'https://www.etsy.com/listing/123456789/urun-adi',
        'ebay': 'https://www.ebay.com/itm/123456789012',
        'fiverr': 'https://www.fiverr.com/kullanici-adi/hizmet-adi'
    };

    const examples = {
        'etsy': 'Örnek: https://www.etsy.com/listing/123456789/handmade-jewelry',
        'ebay': 'Örnek: https://www.ebay.com/itm/123456789012',
        'fiverr': 'Örnek: https://www.fiverr.com/john_doe/logo-design-service'
    };

    if (placeholders[platform]) {
        inputElement.placeholder = placeholders[platform];
        inputElement.title = examples[platform];

        // Varolan değeri temizle (opsiyonel)
        if (inputElement.value && !inputElement.value.includes(platform === 'etsy' ? 'etsy.com' : platform === 'ebay' ? 'ebay.com' : 'fiverr.com')) {
            inputElement.value = '';
        }

        console.log(`📝 ${platform.toUpperCase()} için URL formatı güncellendi`);
    }
}

function initializeRatingSelector() {
    const stars = document.querySelectorAll('.star-rating i');
    const ratingText = document.querySelector('.rating-text');

    stars.forEach((star, index) => {
        star.addEventListener('click', function() {
            selectedRating = index + 1;
            updateStarDisplay();
            updatePrice();
        });

        star.addEventListener('mouseenter', function() {
            highlightStars(index + 1);
        });
    });

    const starRating = document.querySelector('.star-rating');
    if (starRating) {
        starRating.addEventListener('mouseleave', function() {
            updateStarDisplay();
        });
    }

    function highlightStars(rating) {
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    function updateStarDisplay() {
        highlightStars(selectedRating);
        if (ratingText) {
            ratingText.textContent = `${selectedRating} Yıldız`;
        }
    }

    // İlk yükleme
    updateStarDisplay();
}

function initializePhotoUpload() {
    const photoUploadArea = document.getElementById('photoUploadArea');
    const photoInput = document.getElementById('photoInput');
    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');

    if (photoUploadArea && photoInput) {
        // Tıklama ile dosya seçimi
        photoUploadArea.addEventListener('click', function() {
            photoInput.click();
        });

        // Dosya seçildiğinde
        photoInput.addEventListener('change', function() {
            handleFileSelection(this.files);
        });

        // Sürükle bırak
        photoUploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('dragover');
        });

        photoUploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
        });

        photoUploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
            handleFileSelection(e.dataTransfer.files);
        });
    }

    function handleFileSelection(files) {
        Array.from(files).forEach(file => {
            if (file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024) {
                addPhotoToUpload(file);
            } else {
                showAlert('Geçersiz dosya formatı veya boyutu (Max 5MB, sadece resim)', 'error');
            }
        });
    }

    function addPhotoToUpload(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const photoId = Date.now().toString();
            uploadedPhotos.push({
                id: photoId,
                file: file,
                url: e.target.result
            });

            displayUploadedPhoto(photoId, e.target.result);
        };
        reader.readAsDataURL(file);
    }

    function displayUploadedPhoto(photoId, url) {
        if (uploadedPhotosContainer) {
            const photoElement = document.createElement('div');
            photoElement.className = 'photo-item';
            photoElement.setAttribute('data-photo-id', photoId);

            photoElement.innerHTML = `
                <img src="${url}" alt="Uploaded photo">
                <button class="photo-remove" onclick="removePhoto('${photoId}')">
                    <i class="fas fa-times"></i>
                </button>
            `;

            uploadedPhotosContainer.appendChild(photoElement);
        }
    }
}

function removePhoto(photoId) {
    // Fotoğrafı listeden kaldır
    uploadedPhotos = uploadedPhotos.filter(photo => photo.id !== photoId);

    // DOM'dan kaldır
    const photoElement = document.querySelector(`[data-photo-id="${photoId}"]`);
    if (photoElement) {
        photoElement.remove();
    }
}

function initializeDeliveryOptions() {
    const deliveryOptions = document.querySelectorAll('input[name="delivery"]');

    deliveryOptions.forEach(option => {
        option.addEventListener('change', function() {
            selectedDelivery = this.value;
            updatePrice();
        });
    });
}

function initializePriceCalculator() {
    const commentCountSelect = document.getElementById('commentCount');

    if (commentCountSelect) {
        commentCountSelect.addEventListener('change', function() {
            updatePrice();
        });
    }

    // İlk fiyat hesaplaması
    updatePrice();
}

function updatePrice() {
    const commentCount = document.getElementById('commentCount')?.value || 5;
    let basePrice = parseInt(commentCount) * 8; // Her yorum $8

    // Yorum sayısına göre indirim hesaplama
    let discountPercent = 0;
    let discountAmount = 0;

    if (parseInt(commentCount) >= 30) {
        discountPercent = 15; // %15 indirim
    } else if (parseInt(commentCount) >= 25) {
        discountPercent = 10; // %10 indirim
    } else if (parseInt(commentCount) >= 15) {
        discountPercent = 5; // %5 indirim
    }

    if (discountPercent > 0) {
        discountAmount = Math.round((basePrice * discountPercent) / 100);
        basePrice = basePrice - discountAmount;
    }

    let deliveryPrice = 0;
    switch(selectedDelivery) {
        case '24h':
            deliveryPrice = 20; // $20 express
            break;
        case '3days':
            deliveryPrice = 0;
            break;
    }

    const totalPrice = basePrice + deliveryPrice;

    // Fiyat alanlarını güncelle
    const basePriceElement = document.getElementById('basePrice');
    const deliveryPriceElement = document.getElementById('deliveryPrice');
    const totalPriceElement = document.getElementById('totalPrice');
    const discountElement = document.getElementById('discountPrice');

    if (basePriceElement) {
        if (discountPercent > 0) {
            const originalPrice = parseInt(commentCount) * 8;
            basePriceElement.innerHTML = `<span style="text-decoration: line-through; color: #a0a0a0;">$${originalPrice}</span> $${basePrice}`;
        } else {
            basePriceElement.textContent = `$${basePrice}`;
        }
    }

    const discountRowElement = document.getElementById('discountRow');
    if (discountElement) {
        if (discountPercent > 0) {
            discountElement.textContent = `-$${discountAmount} (%${discountPercent} indirim)`;
            if (discountRowElement) discountRowElement.style.display = 'flex';
        } else {
            if (discountRowElement) discountRowElement.style.display = 'none';
        }
    }

    if (deliveryPriceElement) {
        deliveryPriceElement.textContent = deliveryPrice >= 0 ? `$${deliveryPrice}` : `-$${Math.abs(deliveryPrice)}`;
    }
    if (totalPriceElement) totalPriceElement.textContent = `$${totalPrice}`;
}

function initializeSubmitButton() {
    const submitBtn = document.querySelector('.rating-submit-btn');
    if (submitBtn) {
        submitBtn.addEventListener('click', async function(e) { // async eklendi
            e.preventDefault();
            await handleOrderSubmission(); // await eklendi
        });
    }
}

// Sipariş gönderme fonksiyonu
async function handleOrderSubmission() { // async yapıldı
    // Form verilerini topla
    const productUrl = document.getElementById('productUrl')?.value;
    const customComment = document.getElementById('customComment')?.value;
    const keywords = document.getElementById('keywords')?.value;
    const commentCount = document.getElementById('commentCount')?.value;
    const deliveryOption = document.querySelector('input[name="delivery"]:checked')?.value;

    // Validasyon
    if (!selectedPlatform) {
        showAlert('Lütfen bir platform seçin!', 'error');
        return;
    }

    if (!productUrl) {
        showAlert('Lütfen ürün URL\'si girin!', 'error');
        return;
    }

    if (!customComment) {
        showAlert('Lütfen bir yorum yazın!', 'error');
        return;
    }

    // Loading durumu
    const submitBtn = document.querySelector('.rating-submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sipariş Oluşturuluyor...';
    submitBtn.disabled = true;

    // Sipariş verilerini hazırla
    const orderData = {
        platform: selectedPlatform,
        productUrl: productUrl,
        customComment: customComment,
        keywords: keywords,
        commentCount: commentCount,
        rating: selectedRating,
        delivery: deliveryOption,
        photos: uploadedPhotos,
        timestamp: new Date().toISOString()
    };

    // Simülasyon - gerçek projede API çağrısı yapılır
    setTimeout(() => {
        // Sipariş başarılı - WhatsApp popup göster
        showPaymentWhatsAppPopup();

        // Bildirim ekle
        addNotification('success', 'Sipariş Oluşturuldu',
            `${selectedPlatform.toUpperCase()} için ${commentCount} yorumlu siparişiniz başarıyla oluşturuldu.`);

        // Sipariş verilerini localStorage'a kaydet
        const existingOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        const totalPrice = document.getElementById('totalPrice')?.textContent?.replace('$', '') || '0';

        // Sipariş objesi oluştur
        const orderId = 'ORD-' + Date.now();
        const order = {
            id: orderId,
            ...orderData,
            totalPrice: totalPrice,
            status: 'pending',
            createdAt: new Date().toISOString(),
            progress: 0,
            user_id: localStorage.getItem('trustreviewz_user') ? JSON.parse(localStorage.getItem('trustreviewz_user')).id : 'guest'
        };

        // Sipariş bilgilerini kaydet
        // Sipariş verildikten sonra backend API'ye kaydetme
        try {
            // Backend API'ye sipariş gönder
            const token = localStorage.getItem('trustreviewz_token');
            const userData = JSON.parse(localStorage.getItem('trustreviewz_user') || '{}');

            console.log('📦 API\'ye sipariş gönderiliyor:', order);

            fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    platform: order.platform,
                    product_url: order.productUrl,
                    comment_count: order.commentCount,
                    rating: order.rating,
                    custom_comment: order.customComment,
                    keywords: order.keywords,
                    delivery_option: order.delivery,
                    total_price: order.totalPrice
                })
            })
            .then(response => {
                console.log('📦 API Response Status:', response.status);
                if (response.ok) {
                    return response.json();
                } else {
                    // Hata durumunda bile local kayıt yap
                    console.error('❌ Sipariş API hatası:', response.status);
                    throw new Error('Sipariş API hatası: ' + response.status);
                }
            })
            .then(result => {
                console.log('✅ Sipariş API\'ye kaydedildi:', result);

                // API'den gelen order ID ile güncelle
                if (result.order) {
                    order.id = result.order.id;
                    order.user_id = result.order.user_id;
                    order.createdAt = result.order.created_at;
                }

                // Local storage'a kaydet ve admin sync yap
                saveOrderLocallyAndSync(order);
            })
            .catch(apiError => {
                console.error('❌ Sipariş API hatası:', apiError);
                // API başarısız olsa bile local kayıt yap
                saveOrderLocallyAndSync(order);
            });
        } catch (error) {
            console.error('❌ Sipariş API bağlantı hatası:', error);
            // Fallback: local kayıt yap
            saveOrderLocallyAndSync(order);
        }

        // Helper function to save to local storage and sync with admin
        function saveOrderLocallyAndSync(orderToSave) {
            const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            userOrders.push(orderToSave);
            localStorage.setItem('userOrders', JSON.stringify(userOrders));

            // Admin paneli için senkronizasyon sinyali gönder
            localStorage.setItem('admin-order-sync', JSON.stringify({
                action: 'order-created',
                order: orderToSave,
                timestamp: Date.now()
            }));

            showAlert('Sipariş başarıyla oluşturuldu! 🎉', 'success');
            updateOrdersDisplay();
            updateSpentBudget(); // Renamed from updateBudgetDisplay to match existing function
            // closeModal('orderModal'); // Assuming orderModal is the ID of the modal to close
        }

        // Bütçe istatistiklerini güncelle
        updateSpentBudget();

        // Siparişler bölümünü güncelle
        updateOrdersDisplay();

        // Formu temizle
        resetRatingForm();

        // Butonu eski haline getir
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Orders bölümüne yönlendir
        setTimeout(() => {
            showSection('orders');

            // Sol panelde de orders menüsünü aktif et
            const navItems = document.querySelectorAll('.nav-item');
            navItems.forEach(item => item.classList.remove('active'));
            const ordersNavItem = document.querySelector('.nav-item[data-section="orders"]');
            if (ordersNavItem) {
                ordersNavItem.classList.add('active');
            }

            // Mobil navigasyonu da güncelle
            const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
            mobileNavItems.forEach(item => item.classList.remove('active'));
            const ordersMobileNavItem = document.querySelector('.mobile-nav-item[data-section="orders"]');
            if (ordersMobileNavItem) {
                ordersMobileNavItem.classList.add('active');
            }
        }, 2000);

        console.log('✅ Sipariş gönderildi:', orderData);

    }, 2000);
}

// Form temizleme fonksiyonu
function resetRatingForm() {
    // Form inputlarını temizle
    const productUrl = document.getElementById('productUrl');
    const customComment = document.getElementById('customComment');
    const keywords = document.getElementById('keywords');
    const commentCount = document.getElementById('commentCount');

    if (productUrl) productUrl.value = '';
    if (customComment) customComment.value = '';
    if (keywords) keywords.value = '';
    if (commentCount) commentCount.selectedIndex = 0;

    // Platform seçimini temizle
    const platformOptions = document.querySelectorAll('.platform-option');
    platformOptions.forEach(option => option.classList.remove('active'));
    selectedPlatform = null;

    // Rating'i sıfırla
    selectedRating = 5;
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach((star, index) => {
        if (index < 5) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
    const ratingText = document.querySelector('.rating-text');
    if (ratingText) ratingText.textContent = '5 Yıldız';

    // Teslimat seçimini sıfırla
    const deliveryRadios = document.querySelectorAll('input[name="delivery"]');
    deliveryRadios.forEach(radio => {
        if (radio.value === '3days') {
            radio.checked = true;
        } else {
            radio.checked = false;
        }
    });
    selectedDelivery = '3days';

    // Fotoğrafları temizle
    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');
    if (uploadedPhotosContainer) {
        uploadedPhotosContainer.innerHTML = '';
    }
    uploadedPhotos = [];

    // Fiyatı güncelle
    updatePrice();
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

// Arama fonksiyonu
function initializeSearch() {
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            console.log('🔍 Arama yapılıyor:', searchTerm);
            // Arama özelliği gelecekte geliştirilebilir
        });
    }
}

// Mobil navigasyon
function initializeMobileNavigation() {
    // Zaten initializeNavigation() içinde yapılmış
    console.log('📱 Mobil navigasyon hazır');
}

// Dashboard istatistiklerini güncelleme
function updateDashboardStats() {
    // Bu fonksiyon gerçek verilerle güncellenecek
    console.log('📊 Dashboard istatistikleri güncelleniyor...');
    updateSpentBudget();
}

// Harcanan bütçe verilerini güncelleme
function updateSpentBudget() {
    // Sipariş verilerinden toplam harcamayı hesapla
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    let totalSpent = 0;
    let totalComments = 0;
    let completedOrders = 0;
    let pendingOrders = 0;
    let totalProducts = 0;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const platforms = { etsy: 0, ebay: 0, fiverr: 0 };
    const monthlySpending = [];

    orders.forEach(order => {
        const orderDate = new Date(order.createdAt || order.timestamp);
        const price = parseFloat(order.totalPrice || 0);
        const comments = parseInt(order.commentCount || 0);

        // Platform sayısını artır
        if (platforms.hasOwnProperty(order.platform)) {
            platforms[order.platform]++;
        }

        // Durum bazlı sayım
        if (order.status === 'completed') completedOrders++;
        if (order.status === 'pending' || order.status === 'processing') pendingOrders++;

        totalProducts++;

        // Bu ay harcaması
        if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
            totalSpent += price;
            totalComments += comments;
        }

        // Toplam yorum sayısını hesapla (tüm zamanlar)
        let allTimeComments = 0;
        orders.forEach(order => {
            const comments = parseInt(order.commentCount || 0);
            allTimeComments += comments;
        });

        // Stat kartlarını güncelle
        updateStatCard(1, allTimeComments, 'Toplam Yorumlar', 'fas fa-comment');
        updateStatCard(2, calculateAverageRating(orders).toFixed(1), 'Ortalama Rating', 'fas fa-star');
        updateStatCard(3, `$${totalSpent.toFixed(0)}`, 'Bu Ay Harcanan', 'fas fa-credit-card');

        // Yeni stat kartları ekle
        addDashboardStats({
            totalProducts,
            completedOrders,
            pendingOrders,
            platforms,
            totalSpent: orders.reduce((sum, order) => sum + parseFloat(order.totalPrice || 0), 0)
        });

        console.log('💰 Dashboard istatistikleri güncellendi:', {
            totalSpent,
            allTimeComments,
            totalProducts,
            completedOrders,
            pendingOrders
        });
    });
}

function updateStatCard(index, value, label, icon) {
    const statCard = document.querySelector(`.stat-card:nth-child(${index})`);
    if (statCard) {
        const numberEl = statCard.querySelector('.stat-number');
        const labelEl = statCard.querySelector('.stat-label');
        const iconEl = statCard.querySelector('.stat-icon i');

        if (numberEl) numberEl.textContent = value;
        if (labelEl) labelEl.textContent = label;
        if (iconEl) iconEl.className = icon;
    }
}

function calculateAverageRating(orders) {
    if (orders.length === 0) return 0;
    const totalRating = orders.reduce((sum, order) => sum + (parseFloat(order.rating || 5)), 0);
    return totalRating / orders.length;
}

function addDashboardStats(stats) {
    const dashboardSection = document.getElementById('dashboard');
    if (!dashboardSection) return;

    // Mevcut extra stats ve platform summary'yi temizle
    let existingExtra = dashboardSection.querySelector('.extra-stats-grid');
    if (existingExtra) existingExtra.remove();

    let existingPlatform = dashboardSection.querySelector('.platform-summary');
    if (existingPlatform) existingPlatform.remove();

    const extraStatsHTML = `
        <div class="extra-stats-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0;">
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-box"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.totalProducts}</h3>
                    <p class="stat-label">Toplam Ürün</p>
                    <span class="stat-change neutral">Tüm zamanlar</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-check-circle" style="color: #28a745;"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.completedOrders}</h3>
                    <p class="stat-label">Tamamlanan</p>
                    <span class="stat-change positive">+${stats.completedOrders} sipariş</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-clock" style="color: #ffc107;"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.pendingOrders}</h3>
                    <p class="stat-label">Bekleyen</p>
                    <span class="stat-change neutral">Devam eden</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-chart-pie"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">$${stats.totalSpent.toFixed(0)}</h3>
                    <p class="stat-label">Toplam Harcama</p>
                    <span class="stat-change positive">Tüm zamanlar</span>
                </div>
            </div>
        </div>

        <div class="platform-summary" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 16px; padding: 24px; margin: 20px 0;">
            <h3 style="color: #ffffff; margin-bottom: 20px; display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-chart-pie" style="color: #00d4aa;"></i>
                Platform Dağılımı
            </h3>
            <div style="background: rgba(0, 212, 170, 0.1); border-radius: 12px; padding: 20px;">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; margin-bottom: 16px;">
                    <div style="background: rgba(255, 165, 0, 0.1); border: 1px solid rgba(255, 165, 0, 0.3); border-radius: 8px; padding: 12px; text-align: center;">
                        <i class="fas fa-shopping-bag" style="font-size: 24px; color: #ffa500; margin-bottom: 8px;"></i>
                        <div style="color: #ffffff; font-weight: 700; font-size: 18px;">${stats.platforms.etsy || 0}</div>
                        <div style="color: #ffa500; font-size: 12px; font-weight: 600;">Etsy Siparişi</div>
                    </div>
                    <div style="background: rgba(0, 123, 255, 0.1); border: 1px solid rgba(0, 123, 255, 0.3); border-radius: 8px; padding: 12px; text-align: center;">
                        <i class="fas fa-gavel" style="font-size: 24px; color: #007bff; margin-bottom: 8px;"></i>
                        <div style="color: #ffffff; font-weight: 700; font-size: 18px;">${stats.platforms.ebay || 0}</div>
                        <div style="color: #007bff; font-size: 12px; font-weight: 600;">eBay Siparişi</div>
                    </div>
                    <div style="background: rgba(40, 167, 69, 0.1); border: 1px solid rgba(40, 167, 69, 0.3); border-radius: 8px; padding: 12px; text-align: center;">
                        <i class="fas fa-briefcase" style="font-size: 24px; color: #28a745; margin-bottom: 8px;"></i>
                        <div style="color: #ffffff; font-weight: 700; font-size: 18px;">${stats.platforms.fiverr || 0}</div>
                        <div style="color: #28a745; font-size: 12px; font-weight: 600;">Fiverr Siparişi</div>
                    </div>
                </div>
                <div style="text-align: center; color: #a0a0a0; font-size: 13px; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 12px;">
                    <i class="fas fa-info-circle" style="margin-right: 6px;"></i>
                    Toplam ${(stats.platforms.etsy || 0) + (stats.platforms.ebay || 0) + (stats.platforms.fiverr || 0)} platform siparişi
                </div>
            </div>
        </div>
    `;

    const statsGrid = dashboardSection.querySelector('.stats-grid');
    if (statsGrid) {
        statsGrid.insertAdjacentHTML('afterend', extraStatsHTML);
    }
}

// Siparişleri yükleme
function loadOrdersData() {
    console.log('📦 Sipariş verileri yükleniyor...');
    updateOrdersDisplay();
}

// Siparişleri görüntüleme fonksiyonu
function updateOrdersDisplay() {
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const ordersContainer = document.querySelector('.orders-container');
    const emptyOrders = document.querySelector('.empty-orders');

    if (orders.length === 0) {
        if (emptyOrders) emptyOrders.style.display = 'block';
        return;
    }

    if (emptyOrders) emptyOrders.style.display = 'none';

    // Siparişleri göster
    let ordersHTML = '';
    orders.forEach(order => {
        // Undefined değerleri kontrol et
        const orderId = order.id || 'Sipariş #' + Date.now();
        const statusText = getStatusText(order.status || 'pending');
        const statusClass = getStatusClass(order.status || 'pending');
        const platformIcon = getPlatformIcon(order.platform || 'etsy');
        const orderDate = new Date(order.createdAt || order.timestamp).toLocaleDateString('tr-TR');
        const progress = order.progress !== undefined ? order.progress : 0;

        ordersHTML += `
            <div class="order-card">
                <div class="order-header">
                    <div class="order-info">
                        <h4>Sipariş ${orderId}</h4>
                        ${order.manual_order_number ? `
                        <div class="manual-order-number" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 6px; padding: 0.25rem 0.5rem; margin: 0.5rem 0; display: inline-block;">
                            <span style="color: #00d4aa; font-size: 0.8rem; font-weight: 600;">
                                <i class="fas fa-receipt"></i> Order No: ${order.manual_order_number}
                            </span>
                        </div>
                        ` : ''}
                        <div class="order-platform">
                            <i class="${platformIcon}"></i>
                            <span>${order.platform.toUpperCase()}</span>
                        </div>
                    </div>
                    <div class="order-status">
                        <span class="status ${statusClass}">${statusText}</span>
                    </div>
                </div>

                <div class="order-details">
                    <div class="order-detail-row">
                        <span class="detail-label">Ürün URL:</span>
                        <span class="detail-value">${order.productUrl}</span>
                    </div>
                    <div class="order-detail-row">
                        <span class="detail-label">Yorum Sayısı:</span>
                        <span class="detail-value">${order.commentCount || order.comment_count || 0} yorum</span>
                    </div>
                    <div class="order-detail-row">
                        <span class="detail-label">Rating:</span>
                        <span class="detail-value">${order.rating} yıldız</span>
                    </div>
                    <div class="order-detail-row">
                        <span class="detail-label">Teslimat:</span>
                        <span class="detail-value">${getDeliveryText(order.delivery)}</span>
                    </div>
                    <div class="order-detail-row">
                        <span class="detail-label">Tutar:</span>
                        <span class="detail-value">$${order.totalPrice}</span>
                    </div>
                    <div class="order-detail-row">
                        <span class="detail-label">Tarih:</span>
                        <span class="detail-value">${orderDate}</span>
                    </div>
                </div>

                ${order.shipping_tracking_number ? `
                <div class="shipping-tracking" style="background: linear-gradient(135deg, rgba(0, 212, 170, 0.1), rgba(0, 184, 148, 0.1)); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 12px; padding: 1rem; margin: 1rem 0;">
                    <h4 style="color: #00d4aa; margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem;">
                        <i class="fas fa-truck"></i>
                        Kargo Takip
                    </h4>
                    <div class="tracking-info">
                        <div class="tracking-row" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <span style="color: #a0a0a0; font-size: 0.8rem;">Takip Numarası:</span>
                            <span style="color: #00d4aa; font-family: monospace; font-weight: 600; font-size: 0.85rem;">${order.shipping_tracking_number}</span>
                        </div>
                        <div class="tracking-row" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <span style="color: #a0a0a0; font-size: 0.8rem;">Kargo Durumu:</span>
                            <span class="shipping-status ${getShippingStatusClass(order.shipping_status)}" style="font-size: 0.75rem; padding: 0.25rem 0.5rem;">${getShippingStatusText(order.shipping_status)}</span>
                        </div>
                        ${order.shipping_notes ? `
                        <div class="tracking-notes" style="margin-top: 0.75rem; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                            <span style="color: #a0a0a0; font-size: 0.75rem; display: block; margin-bottom: 0.25rem;">Kargo Notları:</span>
                            <span style="color: #ffffff; font-size: 0.8rem;">${order.shipping_notes}</span>
                        </div>
                        ` : ''}
                    </div>
                </div>
                ` : ''}

                <div class="order-progress">
                    <div class="progress-info">
                        <span>İlerleme</span>
                        <span>${progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>

                <div class="order-actions">
                    <button class="btn btn-outline btn-small" onclick="viewOrderDetails('${order.id}')">
                        <i class="fas fa-eye"></i>
                        Detaylar
                    </button>
                    <button class="btn btn-outline btn-small" onclick="downloadOrderReport('${order.id}')">
                        <i class="fas fa-download"></i>
                        Rapor
                    </button>
                </div>
            </div>
        `;
    });

    if (ordersContainer) {
        ordersContainer.innerHTML = ordersHTML;
    }

    // İstatistikleri güncelle
    updateOrderStats(orders);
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

function getDeliveryText(delivery) {
    const deliveryMap = {
        '24h': '24 Saat (Express)',
        '3days': '3 Gün (Standart)'
    };
    return deliveryMap[delivery] || 'Standart';
}

function getShippingStatusText(status) {
    const statusMap = {
        'not_shipped': 'Henüz Kargoya Verilmedi',
        'preparing': 'Hazırlanıyor',
        'shipped': 'Kargoya Verildi',
        'in_transit': 'Dağıtımda',
        'delivered': 'Teslim Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getShippingStatusClass(status) {
    const classMap = {
        'not_shipped': 'pending',
        'preparing': 'processing',
        'shipped': 'processing',
        'in_transit': 'processing',
        'delivered': 'completed'
    };
    return classMap[status] || 'pending';
}

function updateOrderStats(orders) {
    const total = orders.length;
    const processing = orders.filter(o => o.status === 'processing').length;
    const completed = orders.filter(o => o.status === 'completed').length;
    const cancelled = orders.filter(o => o.status === 'cancelled').length;

    // Stat kartlarını güncelle
    const statCards = document.querySelectorAll('.order-stat-card h3');
    if (statCards[0]) statCards[0].textContent = total;
    if (statCards[1]) statCards[1].textContent = processing;
    if (statCards[2]) statCards[2].textContent = completed;
    if (statCards[3]) statCards[3].textContent = cancelled;
}

function viewOrderDetails(orderId) {
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        showAlert('Sipariş bulunamadı!', 'error');
        return;
    }

    // Modal oluştur
    const modalHTML = `
        <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="order-details-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 700px; max-height: 90vh; overflow-y: auto; animation: slideUp 0.3s ease;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(255, 107, 53, 0.05);">
                    <h3 style="color: var(--text-primary); margin: 0; font-size: 1.5rem;">📋 Sipariş Detayları</h3>
                    <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer; padding: 0.5rem; border-radius: var(--border-radius); transition: all 0.3s ease;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div style="display: grid; gap: 1.5rem;">
                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-info-circle"></i> Genel Bilgiler
                            </h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem; align-items: center;">
                                    <strong style="color: var(--text-secondary);">Sipariş ID:</strong>
                                    <span style="color: var(--text-primary); font-family: monospace;">${order.id}</span>

                                    ${order.manual_order_number ? `
                                    <strong style="color: var(--text-secondary);">Order No:</strong>
                                    <span style="color: var(--primary-color); font-weight: 700; background: rgba(0, 212, 170, 0.1); padding: 0.25rem 0.5rem; border-radius: 4px;">${order.manual_order_number}</span>
                                    ` : ''}

                                    <strong style="color: var(--text-secondary);">Platform:</strong>
                                    <span style="color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
                                        <i class="${getPlatformIcon(order.platform)}"></i>
                                        ${order.platform.toUpperCase()}
                                    </span>

                                    <strong style="color: var(--text-secondary);">Tarih:</strong>
                                    <span style="color: var(--text-primary);">${new Date(order.createdAt || order.timestamp).toLocaleDateString('tr-TR', {
                                        year: 'numeric',
                                        month: '2-digit',
                                        day: '2-digit',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}</span>

                                    <strong style="color: var(--text-secondary);">Durum:</strong>
                                    <span class="status ${getStatusClass(order.status)}">${getStatusText(order.status)}</span>
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shopping-cart"></i> Ürün Bilgileri
                            </h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; gap: 0.75rem;">
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Ürün URL:</span>
                                        <div style="margin-top: 0.25rem;">
                                            <a href="${order.productUrl}" target="_blank" style="color: var(--primary-color); text-decoration: none; word-break: break-all; font-size: 0.9rem;">
                                                ${order.productUrl}
                                            </a>
                                        </div>
                                    </div>

                                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                        <div>
                                            <span style="color: var(--text-secondary); font-weight: 600;">Yorum Sayısı:</span>
                                            <div style="color: var(--text-primary); font-size: 1.1rem; font-weight: 600;">${order.commentCount} yorum</div>
                                        </div>

                                        <div>
                                            <span style="color: var(--text-secondary); font-weight: 600;">Rating:</span>
                                            <div style="color: var(--text-primary); font-size: 1.1rem;">
                                                ${'★'.repeat(order.rating)}${'☆'.repeat(5-order.rating)}
                                            </div>
                                        </div>
                                    </div>

                                    ${order.customComment ? `
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Özel Yorum:</span>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; font-style: italic;">
                                            "${order.customComment}"
                                        </div>
                                    </div>
                                    ` : ''}

                                    ${order.keywords ? `
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Anahtar Kelimeler:</span>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem;">${order.keywords}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-truck"></i> Teslimat ve Ödeme
                            </h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Teslimat Süresi:</span>
                                        <div style="color: var(--text-primary); font-weight: 600;">${getDeliveryText(order.delivery || order.deliveryOption)}</div>
                                    </div>

                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Toplam Tutar:</span>
                                        <div style="color: var(--primary-color); font-size: 1.2rem; font-weight: 700;">$${order.totalPrice}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-chart-line"></i> İlerleme Durumu
                            </h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <div class="progress-info" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                    <span style="color: var(--text-secondary);">İlerleme</span>
                                    <span style="color: var(--text-primary); font-weight: 600;">${order.progress || 0}%</span>
                                </div>
                                <div style="background: rgba(51, 51, 68, 0.4); height: 12px; border-radius: 6px; overflow: hidden;">
                                    <div style="background: linear-gradient(90deg, var(--primary-color), var(--secondary-color)); height: 100%; width: ${order.progress || 0}%; border-radius: 6px; transition: width 0.3s ease;"></div>
                                </div>
                                <div style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">
                                    ${order.progress >= 100 ? '🎉 Sipariş tamamlandı!' :
                                      order.progress >= 75 ? '🔄 Son aşamada...' :
                                      order.progress >= 50 ? '⚡ Hızla ilerliyor...' :
                                      order.progress >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...'}
                                </div>
                            </div>
                        </div>

                        ${order.shipping_tracking_number ? `
                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shipping-fast"></i> Kargo Takip
                            </h4>
                            <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; gap: 0.75rem;">
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Takip Numarası:</span>
                                        <div style="color: var(--primary-color); font-family: monospace; font-size: 1.1rem; font-weight: 600;">${order.shipping_tracking_number}</div>
                                    </div>
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Kargo Durumu:</span>
                                        <div style="color: var(--text-primary); font-weight: 600;">${getShippingStatusText(order.shipping_status)}</div>
                                    </div>
                                    ${order.shipping_notes ? `
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Notlar:</span>
                                        <div style="color: var(--text-primary);">${order.shipping_notes}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                        ` : ''}

                        <!-- Yorum Bilgileri Bölümü -->
                        ${(() => {
                            const commentCount = order.commentCount || 0;
                            console.log(`📝 Dashboard detaylarında ${commentCount} yorum için kart oluşturuluyor`);

                            if (commentCount === 0) {
                                return '';
                            }

                            let commentCardsHTML = `
                            <div class="detail-section">
                                <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                    <i class="fas fa-comments"></i> Yorum Bilgileri - ${commentCount} Adet
                                </h4>
                                <div style="display: grid; gap: 1rem;">
                            `;

                            for (let i = 1; i <= commentCount; i++) {
                                // Comment details verisini kontrol et
                                const commentDetail = order.comment_details ? 
                                    order.comment_details.find(detail => 
                                        (detail.comment_index === i || detail.commentIndex === i)
                                    ) : null;

                                const orderNumber = commentDetail?.order_number || commentDetail?.orderNumber || null;
                                const trackingNumber = commentDetail?.tracking_number || commentDetail?.trackingNumber || null;
                                const shippingStatus = commentDetail?.shipping_status || commentDetail?.shippingStatus || 'not_shipped';
                                const shippingNotes = commentDetail?.shipping_notes || commentDetail?.shippingNotes || null;

                                const hasData = orderNumber || trackingNumber || shippingNotes;

                                commentCardsHTML += `
                                <div class="comment-info-card" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1rem; position: relative;">
                                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                                        <div style="width: 28px; height: 28px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 0.8rem;">
                                            ${i}
                                        </div>
                                        <span style="color: var(--text-primary); font-weight: 600; font-size: 1rem;">${i}. Yorum</span>
                                        <span style="color: var(--text-secondary); font-size: 0.8rem; margin-left: auto;">
                                            <i class="fas fa-comment"></i> ${i}/${commentCount}
                                        </span>
                                        ${hasData ? 
                                            '<span style="color: var(--primary-color); font-size: 0.7rem; background: rgba(0, 212, 170, 0.1); padding: 0.2rem 0.4rem; border-radius: 4px; margin-left: 0.5rem;"><i class="fas fa-check"></i> Bilgiler Mevcut</span>' : 
                                            '<span style="color: var(--text-secondary); font-size: 0.7rem; background: rgba(255, 255, 255, 0.05); padding: 0.2rem 0.4rem; border-radius: 4px; margin-left: 0.5rem;"><i class="fas fa-clock"></i> Bilgi Bekleniyor</span>'
                                        }
                                    </div>

                                    ${hasData ? `
                                    <div style="display: grid; gap: 0.75rem;">
                                        ${orderNumber ? `
                                        <div style="display: flex; justify-content: space-between; align-items: center;">
                                            <span style="color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-receipt" style="color: var(--primary-color);"></i>
                                                Order No:
                                            </span>
                                            <span style="color: var(--primary-color); font-family: monospace; font-weight: 700; background: rgba(0, 212, 170, 0.1); padding: 0.25rem 0.5rem; border-radius: 4px;">${orderNumber}</span>
                                        </div>
                                        ` : ''}

                                        ${trackingNumber ? `
                                        <div style="display: flex; justify-content: space-between; align-items: center;">
                                            <span style="color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-truck" style="color: var(--primary-color);"></i>
                                                Kargo Takip:
                                            </span>
                                            <span style="color: var(--primary-color); font-family: monospace; font-weight: 700;">${trackingNumber}</span>
                                        </div>
                                        ` : ''}

                                        <div style="display: flex; justify-content: space-between; align-items: center;">
                                            <span style="color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-shipping-fast" style="color: var(--primary-color);"></i>
                                                Durum:
                                            </span>
                                            <span class="shipping-status ${getShippingStatusClass(shippingStatus)}" style="font-size: 0.8rem; padding: 0.25rem 0.5rem;">${getShippingStatusText(shippingStatus)}</span>
                                        </div>

                                        ${shippingNotes ? `
                                        <div style="border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 0.75rem; margin-top: 0.25rem;">
                                            <span style="color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-sticky-note" style="color: var(--primary-color);"></i>
                                                Notlar:
                                            </span>
                                            <div style="color: var(--text-primary); font-style: italic; background: rgba(51, 51, 68, 0.3); padding: 0.5rem; border-radius: 4px; font-size: 0.9rem;">
                                                "${shippingNotes}"
                                            </div>
                                        </div>
                                        ` : ''}
                                    </div>
                                    ` : `
                                    <div style="text-align: center; padding: 1.5rem; background: rgba(255, 255, 255, 0.02); border: 1px dashed rgba(255, 255, 255, 0.1); border-radius: 6px;">
                                        <i class="fas fa-clock" style="font-size: 1.5rem; color: var(--text-secondary); margin-bottom: 0.5rem;"></i>
                                        <p style="color: var(--text-secondary); margin: 0; font-size: 0.9rem;">Bu yorum için henüz bilgi girilmemiş</p>
                                        <small style="color: var(--text-secondary); opacity: 0.7;">Admin panelden Order No ve Kargo Takip bilgileri eklenecek</small>
                                    </div>
                                    `}
                                </div>
                                `;
                            }

                            commentCardsHTML += `
                                </div>
                                <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 6px; padding: 0.75rem; margin-top: 1rem;">
                                    <div style="display: flex; align-items: center; gap: 0.5rem; color: var(--primary-color);">
                                        <i class="fas fa-info-circle"></i>
                                        <small><strong>Bilgi:</strong> Her yorum için ayrı Order No ve Kargo Takip numarası admin tarafından atanacaktır.</small>
                                    </div>
                                </div>
                            </div>
                            `;

                            console.log(`✅ ${commentCount} adet yorum kartı oluşturuldu`);
                            return commentCardsHTML;
                        })()}
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color); display: flex; gap: 1rem; justify-content: flex-end; background: rgba(255, 107, 53, 0.02);">
                    <button onclick="downloadOrderReport('${order.id}')" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-download"></i> Rapor İndir
                    </button>
                    <button onclick="closeOrderDetailsModal()" class="btn btn-outline">Kapat</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function downloadOrderReport(orderId) {
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        showAlert('Sipariş bulunamadı!', 'error');
        return;
    }

    // Rapor verilerini hazırla
    const reportData = {
        'Sipariş Bilgileri': {
            'Sipariş ID': order.id,
            'Platform': order.platform.toUpperCase(),
            'Durum': getStatusText(order.status),
            'Oluşturma Tarihi': new Date(order.createdAt || order.timestamp).toLocaleString('tr-TR'),
            'Toplam Tutar': `$${order.totalPrice}`
        },
        'Ürün Detayları': {
            'Ürün URL': order.productUrl,
            'Yorum Sayısı': `${order.commentCount} adet`,
            'Rating': `${order.rating}/5 yıldız`,
            'Teslimat Seçeneği': getDeliveryText(order.delivery)
        },
        'İçerik Bilgileri': {
            'Özel Yorum': order.customComment || 'Belirtilmemiş',
            'Anahtar Kelimeler': order.keywords || 'Belirtilmemiş'
        },
        'İlerleme': {
            'Tamamlanma Oranı': `${order.progress || 0}%`,
            'Durum Açıklaması': order.progress === 100 ? 'Sipariş tamamlandı' :
                              order.progress >= 75 ? 'Son aşamada' :
                              order.progress >= 50 ? 'Hızla ilerliyor' :
                              order.progress >= 25 ? 'İşlem başladı' : 'Sipariş alındı'
        }
    };

    // Raporu oluştur
    let reportContent = `TrustReviewz Sipariş Raporu\n`;
    reportContent += `=====================================\n\n`;
    reportContent += `Rapor Tarihi: ${new Date().toLocaleString('tr-TR')}\n\n`;

    Object.entries(reportData).forEach(([section, data]) => {
        reportContent += `${section}:\n`;
        reportContent += `-`.repeat(section.length + 1) + `\n`;
        Object.entries(data).forEach(([key, value]) => {
            reportContent += `${key}: ${value}\n`;
        });
        reportContent += `\n`;
    });

    reportContent += `\n=====================================\n`;
    reportContent += `Bu rapor TrustReviewz tarafından otomatik olarak oluşturulmuştur.\n`;
    reportContent += `Destek için: 0544 432 84 33\n`;

    // Dosyayı indir
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `TrustReviewz_Siparis_Raporu_${order.id}_${new Date().toISOString().split('T')[0]}.txt`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    showAlert('📄 Sipariş raporu başarıyla indirildi!', 'success');

    // Modal kapatma fonksiyonu ekle
    closeOrderDetailsModal();
}

// Profil verilerini yükleme
function loadProfileData() {
    console.log('👤 Profil verileri yükleniyor...');
}

// Destek verilerini yükleme
function loadSupportData() {
    console.log('🎧 Destek verileri yükleniyor...');
    loadSupportTickets();
}

function loadSupportTickets() {
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticketsContainer = document.querySelector('.tickets-container');
    const emptyTickets = document.querySelector('.empty-tickets');

    if (tickets.length === 0) {
        if (emptyTickets) emptyTickets.style.display = 'block';
        if (ticketsContainer) ticketsContainer.innerHTML = '';
        return;
    }

    if (emptyTickets) emptyTickets.style.display = 'none';

    let ticketsHTML = '';
    tickets.forEach(ticket => {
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
                        <button class="btn btn-outline btn-small" onclick="viewTicketDetails('${ticket.id}')">
                            <i class="fas fa-eye"></i>
                            Görüntüle
                        </button>
                        <button class="btn btn-outline btn-small" onclick="replyToTicket('${ticket.id}')">
                            <i class="fas fa-reply"></i>
                            Yanıtla
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    if (ticketsContainer) {
        ticketsContainer.innerHTML = ticketsHTML;
    }

    // İstatistikleri güncelle
    updateOrderStats(orders);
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

function getPriorityClass(priority) {
    const classMap = {
        'low': 'priority-low',
        'medium': 'priority-medium',
        'high': 'priority-high',
        'urgent': 'priority-urgent'
    };
    return classMap[priority] || 'priority-medium';
}

function getPriorityText(priority) {
    const textMap = {
        'low': 'Düşük',
        'medium': 'Orta',
        'high': 'Yüksek',
        'urgent': 'Acil'
    };
    return textMap[priority] || 'Orta';
}

function getCategoryText(category) {
    const categoryMap = {
        'technical': 'Teknik Sorun',
        'billing': 'Fatura/Ödeme',
        'order': 'Sipariş Sorunu',
        'account': 'Hesap Ayarları',
        'general': 'Genel Sorular'
    };
    return categoryMap[category] || 'Genel';
}

// Sipariş detayları modal fonksiyonu
function viewOrderDetails(orderId) {
    console.log(`🔍 Sipariş detayları görüntüleniyor, ID: ${orderId}`);

    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const order = orders.find(o => o.id === orderId || o.id === parseInt(orderId));

    if (!order) {
        showAlert('Sipariş bulunamadı!', 'error');
        return;
    }

    // Modal HTML oluştur
    const modalHTML = `
        <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="order-details-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 700px; max-height: 90vh; overflow-y: auto; animation: slideUp 0.3s ease;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(255, 107, 53, 0.05);">
                    <h3 style="color: var(--text-primary); margin: 0; font-size: 1.5rem; font-weight: 700; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-receipt"></i> Sipariş Detayları
                    </h3>
                    <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer; padding: 0.5rem; border-radius: var(--border-radius); transition: all 0.3s ease;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div style="display: grid; gap: 1.5rem;">
                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-info-circle"></i> Genel Bilgiler
                            </h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem; align-items: center;">
                                    <strong style="color: var(--text-secondary);">Sipariş ID:</strong>
                                    <span style="color: var(--text-primary); font-family: monospace;">${order.id}</span>

                                    ${order.manual_order_number ? `
                                    <strong style="color: var(--text-secondary);">Order No:</strong>
                                    <span style="color: var(--primary-color); font-weight: 700; background: rgba(0, 212, 170, 0.1); padding: 0.25rem 0.5rem; border-radius: 4px;">${order.manual_order_number}</span>
                                    ` : ''}

                                    <strong style="color: var(--text-secondary);">Platform:</strong>
                                    <span style="color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
                                        <i class="${getPlatformIcon(order.platform)}"></i>
                                        ${order.platform.toUpperCase()}
                                    </span>

                                    <strong style="color: var(--text-secondary);">Tarih:</strong>
                                    <span style="color: var(--text-primary);">${new Date(order.createdAt || order.timestamp).toLocaleDateString('tr-TR', {
                                        year: 'numeric',
                                        month: '2-digit',
                                        day: '2-digit',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}</span>

                                    <strong style="color: var(--text-secondary);">Durum:</strong>
                                    <span class="status ${getStatusClass(order.status)}">${getStatusText(order.status)}</span>
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shopping-cart"></i> Ürün Bilgileri
                            </h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; gap: 0.75rem;">
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Ürün URL:</span>
                                        <div style="margin-top: 0.25rem;">
                                            <a href="${order.productUrl}" target="_blank" style="color: var(--primary-color); text-decoration: none; word-break: break-all; font-size: 0.9rem;">
                                                ${order.productUrl}
                                            </a>
                                        </div>
                                    </div>

                                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                        <div>
                                            <span style="color: var(--text-secondary); font-weight: 600;">Yorum Sayısı:</span>
                                            <div style="color: var(--text-primary); font-size: 1.1rem; font-weight: 600;">${order.commentCount} yorum</div>
                                        </div>

                                        <div>
                                            <span style="color: var(--text-secondary); font-weight: 600;">Rating:</span>
                                            <div style="color: var(--text-primary); font-size: 1.1rem;">
                                                ${'★'.repeat(order.rating)}${'☆'.repeat(5 - order.rating)}
                                            </div>
                                        </div>
                                    </div>

                                    ${order.customComment ? `
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Özel Yorum:</span>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; font-style: italic;">
                                            "${order.customComment}"
                                        </div>
                                    </div>
                                    ` : ''}

                                    ${order.keywords ? `
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Anahtar Kelimeler:</span>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem;">${order.keywords}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-truck"></i> Teslimat ve Ödeme
                            </h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Teslimat Süresi:</span>
                                        <div style="color: var(--text-primary); font-weight: 600;">${getDeliveryText(order.delivery || order.deliveryOption)}</div>
                                    </div>

                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Toplam Tutar:</span>
                                        <div style="color: var(--primary-color); font-size: 1.2rem; font-weight: 700;">$${order.totalPrice}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-chart-line"></i> İlerleme Durumu
                            </h4>
                            <div style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 8px; padding: 1rem;">
                                <div class="progress-info" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                    <span style="color: var(--text-secondary);">İlerleme</span>
                                    <span style="color: var(--text-primary); font-weight: 600;">${order.progress || 0}%</span>
                                </div>
                                <div style="background: rgba(51, 51, 68, 0.4); height: 12px; border-radius: 6px; overflow: hidden;">
                                    <div style="background: linear-gradient(90deg, var(--primary-color), var(--secondary-color)); height: 100%; width: ${order.progress || 0}%; border-radius: 6px; transition: width 0.3s ease;"></div>
                                </div>
                                <div style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">
                                    ${order.progress >= 100 ? '🎉 Sipariş tamamlandı!' :
                                      order.progress >= 75 ? '🔄 Son aşamada...' :
                                      order.progress >= 50 ? '⚡ Hızla ilerliyor...' :
                                      order.progress >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...'}
                                </div>
                            </div>
                        </div>

                        ${order.shipping_tracking_number ? `
                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shipping-fast"></i> Kargo Takip
                            </h4>
                            <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; gap: 0.75rem;">
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Takip Numarası:</span>
                                        <div style="color: var(--primary-color); font-family: monospace; font-size: 1.1rem; font-weight: 600;">${order.shipping_tracking_number}</div>
                                    </div>
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Kargo Durumu:</span>
                                        <div style="color: var(--text-primary); font-weight: 600;">${getShippingStatusText(order.shipping_status)}</div>
                                    </div>
                                    ${order.shipping_notes ? `
                                    <div>
                                        <span style="color: var(--text-secondary); font-weight: 600;">Notlar:</span>
                                        <div style="color: var(--text-primary);">${order.shipping_notes}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                        ` : ''}

                        <!-- Yorum Bilgileri Bölümü -->
                        ${(() => {
                            const commentCount = order.commentCount || 0;
                            console.log(`📝 Dashboard detaylarında ${commentCount} yorum için kart oluşturuluyor`);

                            if (commentCount === 0) {
                                return '';
                            }

                            let commentCardsHTML = `
                            <div class="detail-section">
                                <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                    <i class="fas fa-comments"></i> Yorum Bilgileri - ${commentCount} Adet
                                </h4>
                                <div style="display: grid; gap: 1rem;">
                            `;

                            for (let i = 1; i <= commentCount; i++) {
                                // Comment details verisini kontrol et
                                const commentDetail = order.comment_details ? 
                                    order.comment_details.find(detail => 
                                        (detail.comment_index === i || detail.commentIndex === i)
                                    ) : null;

                                const orderNumber = commentDetail?.order_number || commentDetail?.orderNumber || null;
                                const trackingNumber = commentDetail?.tracking_number || commentDetail?.trackingNumber || null;
                                const shippingStatus = commentDetail?.shipping_status || commentDetail?.shippingStatus || 'not_shipped';
                                const shippingNotes = commentDetail?.shipping_notes || commentDetail?.shippingNotes || null;

                                const hasData = orderNumber || trackingNumber || shippingNotes;

                                commentCardsHTML += `
                                <div class="comment-info-card" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1rem; position: relative;">
                                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
                                        <div style="width: 28px; height: 28px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 0.8rem;">
                                            ${i}
                                        </div>
                                        <span style="color: var(--text-primary); font-weight: 600; font-size: 1rem;">${i}. Yorum</span>
                                        <span style="color: var(--text-secondary); font-size: 0.8rem; margin-left: auto;">
                                            <i class="fas fa-comment"></i> ${i}/${commentCount}
                                        </span>
                                        ${hasData ? 
                                            '<span style="color: var(--primary-color); font-size: 0.7rem; background: rgba(0, 212, 170, 0.1); padding: 0.2rem 0.4rem; border-radius: 4px; margin-left: 0.5rem;"><i class="fas fa-check"></i> Bilgiler Mevcut</span>' : 
                                            '<span style="color: var(--text-secondary); font-size: 0.7rem; background: rgba(255, 255, 255, 0.05); padding: 0.2rem 0.4rem; border-radius: 4px; margin-left: 0.5rem;"><i class="fas fa-clock"></i> Bilgi Bekleniyor</span>'
                                        }
                                    </div>

                                    ${hasData ? `
                                    <div style="display: grid; gap: 0.75rem;">
                                        ${orderNumber ? `
                                        <div style="display: flex; justify-content: space-between; align-items: center;">
                                            <span style="color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-receipt" style="color: var(--primary-color);"></i>
                                                Order No:
                                            </span>
                                            <span style="color: var(--primary-color); font-family: monospace; font-weight: 700; background: rgba(0, 212, 170, 0.1); padding: 0.25rem 0.5rem; border-radius: 4px;">${orderNumber}</span>
                                        </div>
                                        ` : ''}

                                        ${trackingNumber ? `
                                        <div style="display: flex; justify-content: space-between; align-items: center;">
                                            <span style="color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-truck" style="color: var(--primary-color);"></i>
                                                Kargo Takip:
                                            </span>
                                            <span style="color: var(--primary-color); font-family: monospace; font-weight: 700;">${trackingNumber}</span>
                                        </div>
                                        ` : ''}

                                        <div style="display: flex; justify-content: space-between; align-items: center;">
                                            <span style="color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-shipping-fast" style="color: var(--primary-color);"></i>
                                                Durum:
                                            </span>
                                            <span class="shipping-status ${getShippingStatusClass(shippingStatus)}" style="font-size: 0.8rem; padding: 0.25rem 0.5rem;">${getShippingStatusText(shippingStatus)}</span>
                                        </div>

                                        ${shippingNotes ? `
                                        <div style="border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 0.75rem; margin-top: 0.25rem;">
                                            <span style="color: var(--text-secondary); font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-sticky-note" style="color: var(--primary-color);"></i>
                                                Notlar:
                                            </span>
                                            <div style="color: var(--text-primary); font-style: italic; background: rgba(51, 51, 68, 0.3); padding: 0.5rem; border-radius: 4px; font-size: 0.9rem;">
                                                "${shippingNotes}"
                                            </div>
                                        </div>
                                        ` : ''}
                                    </div>
                                    ` : `
                                    <div style="text-align: center; padding: 1.5rem; background: rgba(255, 255, 255, 0.02); border: 1px dashed rgba(255, 255, 255, 0.1); border-radius: 6px;">
                                        <i class="fas fa-clock" style="font-size: 1.5rem; color: var(--text-secondary); margin-bottom: 0.5rem;"></i>
                                        <p style="color: var(--text-secondary); margin: 0; font-size: 0.9rem;">Bu yorum için henüz bilgi girilmemiş</p>
                                        <small style="color: var(--text-secondary); opacity: 0.7;">Admin panelden Order No ve Kargo Takip bilgileri eklenecek</small>
                                    </div>
                                    `}
                                </div>
                                `;
                            }

                            commentCardsHTML += `
                                </div>
                                <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 6px; padding: 0.75rem; margin-top: 1rem;">
                                    <div style="display: flex; align-items: center; gap: 0.5rem; color: var(--primary-color);">
                                        <i class="fas fa-info-circle"></i>
                                        <small><strong>Bilgi:</strong> Her yorum için ayrı Order No ve Kargo Takip numarası admin tarafından atanacaktır.</small>
                                    </div>
                                </div>
                            </div>
                            `;

                            console.log(`✅ ${commentCount} adet yorum kartı oluşturuldu`);
                            return commentCardsHTML;
                        })()}
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color); display: flex; gap: 1rem; justify-content: flex-end; background: rgba(255, 107, 53, 0.02);">
                    <button onclick="downloadOrderReport('${order.id}')" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-download"></i> Rapor İndir
                    </button>
                    <button onclick="closeOrderDetailsModal()" class="btn btn-outline">Kapat</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeTicketDetailsModal() {
    const modal = document.getElementById('ticketDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function replyToTicket(ticketId) {
    showAlert('Yanıtlama özelliği yakında eklenecek!', 'info');
}

// Bildirimler
function initializeNotifications() {
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            toggleNotificationPanel();
        });
    }

    // User menu functionality
    const userMenuBtn = document.querySelector('.user-menu-btn');
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleUserMenu();
        });
    }

    // Close menus when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.user-menu') && !e.target.closest('.notification-btn')) {
            closeAllMenus();
        }
    });

    // Bildirim sayısını güncelle
    updateNotificationCount();

    // Periyodik olarak bildirimleri kontrol et
    setInterval(updateNotificationCount, 30000); // 30 saniyede bir
}

function toggleNotificationPanel() {
    // Mevcut paneli kaldır
    const existingPanel = document.querySelector('.notification-panel');
    if (existingPanel) {
        existingPanel.remove();
        return;
    }

    // Yeni bildirim paneli oluştur
    const notificationPanel = document.createElement('div');
    notificationPanel.className = 'notification-panel';
    notificationPanel.innerHTML = `
        <div class="notification-header">
            <h3>Bildirimler</h3>
            <button class="clear-all-btn" onclick="clearAllNotifications()">
                <i class="fas fa-trash"></i>
                Tümünü Temizle
            </button>
        </div>
        <div class="notification-list" id="notificationList">
            ${generateNotificationItems()}
        </div>
    `;

    // Paneli header'ın altına ekle
    const header = document.querySelector('.dashboard-header');
    if (header) {
        header.appendChild(notificationPanel);
    }

    // Animasyon ekle
    setTimeout(() => {
        notificationPanel.classList.add('active');
    }, 10);

    // Dışarı tıklanınca kapat
    setTimeout(() => {
        document.addEventListener('click', function closePanel(e) {
            if (!notificationPanel.contains(e.target) && !e.target.closest('.notification-btn')) {
                notificationPanel.classList.remove('active');
                setTimeout(() => {
                    notificationPanel.remove();
                }, 300);
                document.removeEventListener('click', closePanel);
            }
        });
    }, 100);
}

function generateNotificationItems() {
    const notifications = getNotifications();

    if (notifications.length === 0) {
        return `
            <div class="empty-notifications">
                <i class="fas fa-bell-slash"></i>
                <p>Henüz bildiriminiz yok</p>
            </div>
        `;
    }

    return notifications.map(notification => `
        <div class="notification-item ${notification.read ? 'read' : 'unread'}" data-id="${notification.id}">
            <div class="notification-icon ${notification.type}">
                <i class="fas fa-${getNotificationIcon(notification.type)}"></i>
            </div>
            <div class="notification-content">
                <h4>${notification.title}</h4>
                <p>${notification.message}</p>
                <span class="notification-time">${formatTime(notification.timestamp)}</span>
            </div>
            <button class="notification-close" onclick="removeNotification('${notification.id}')">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

function getNotifications() {
    // LocalStorage'dan bildirimleri al
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');

    // Eğer bildirim yoksa örnek bildirimler oluştur
    if (notifications.length === 0) {
        const sampleNotifications = [
            {
                id: 'notif-1',
                type: 'success',
                title: 'Sipariş Tamamlandı',
                message: 'Etsy siparişiniz başarıyla tamamlandı. 5 yıldızlı yorumlar eklendi.',
                timestamp: Date.now() - 3600000, // 1 saat önce
                read: false
            },
            {
                id: 'notif-2',
                type: 'info',
                title: 'Yeni Özellik',
                message: 'Fiverr entegrasyonu aktif! Artık Fiverr siparişlerinizi de verebilirsiniz.',
                timestamp: Date.now() - 7200000, // 2 saat önce
                read: false
            },
            {
                id: 'notif-3',
                type: 'warning',
                title: 'Ödeme Hatırlatması',
                message: 'Pro plan aboneliğiniz 3 gün içinde yenilenecek.',
                timestamp: Date.now() - 86400000, // 1 gün önce
                read: true
            }
        ];

        localStorage.setItem('notifications', JSON.stringify(sampleNotifications));
        return sampleNotifications;
    }

    return notifications.sort((a, b) => b.timestamp - a.timestamp);
}

function addNotification(type, title, message) {
    const notifications = getNotifications();
    const newNotification = {
        id: 'notif-' + Date.now(),
        type: type,
        title: title,
        message: message,
        timestamp: Date.now(),
        read: false
    };

    notifications.unshift(newNotification);

    // En fazla 50 bildirim sakla
    if (notifications.length > 50) {
        notifications.splice(50);
    }

    localStorage.setItem('notifications', JSON.stringify(notifications));
    updateNotificationCount();

    console.log('📢 Yeni bildirim eklendi:', title);
}

function removeNotification(notificationId) {
    const notifications = getNotifications();
    const filteredNotifications = notifications.filter(n => n.id !== notificationId);
    localStorage.setItem('notifications', JSON.stringify(filteredNotifications));

    // Paneli yeniden oluştur
    const notificationList = document.getElementById('notificationList');
    if (notificationList) {
        notificationList.innerHTML = generateNotificationItems();
    }

    updateNotificationCount();
}

function clearAllNotifications() {
    localStorage.setItem('notifications', JSON.stringify([]));

    // Paneli yeniden oluştur
    const notificationList = document.getElementById('notificationList');
    if (notificationList) {
        notificationList.innerHTML = generateNotificationItems();
    }

    updateNotificationCount();
    showAlert('Tüm bildirimler temizlendi!', 'success');
}

function toggleUserMenu() {
    // Mevcut user menu panelini kaldır
    const existingMenu = document.querySelector('.user-menu-panel');
    if (existingMenu) {
        existingMenu.remove();
        return;
    }

    // Notification panelini kapat
    const notificationPanel = document.querySelector('.notification-panel');
    if (notificationPanel) {
        notificationPanel.remove();
    }

    // User menu paneli oluştur
    const userMenuPanel = document.createElement('div');
    userMenuPanel.className = 'user-menu-panel';
    userMenuPanel.innerHTML = `
        <div class="user-menu-header">
            <div class="user-menu-avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="user-menu-info">
                <h4>Ahmet Yılmaz</h4>
                <p>ahmet.yilmaz@email.com</p>
                <span class="user-plan-badge">Pro Plan</span>
            </div>
        </div>
        <div class="user-menu-items">
            <a href="#profile" class="user-menu-item" data-section="profile">
                <i class="fas fa-user"></i>
                <span>Profil Ayarları</span>
            </a>
            <a href="#orders" class="user-menu-item" data-section="orders">
                <i class="fas fa-shopping-cart"></i>
                <span>Siparişlerim</span>
            </a>
            <div class="user-menu-item" onclick="showAccountSettings()">
                <i class="fas fa-cog"></i>
                <span>Hesap Ayarları</span>
            </div>
            <div class="user-menu-item" onclick="showBillingInfo()">
                <i class="fas fa-credit-card"></i>
                <span>Fatura & Ödeme</span>
            </div>
            <div class="user-menu-divider"></div>
            <div class="user-menu-item" onclick="showHelp()">
                <i class="fas fa-question-circle"></i>
                <span>Yardım</span>
            </div>
            <div class="user-menu-item logout-item" onclick="logout()">
                <i class="fas fa-sign-out-alt"></i>
                <span>Çıkış Yap</span>
            </div>
        </div>
    `;

    // Paneli header'ın altına ekle
    const header = document.querySelector('.dashboard-header');
    if (header) {
        header.appendChild(userMenuPanel);
    }

    // Animasyon ekle
    setTimeout(() => {
        userMenuPanel.classList.add('active');
    }, 10);

    // Menu item click handlers
    const menuItems = userMenuPanel.querySelectorAll('.user-menu-item[data-section]');
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionName = this.getAttribute('data-section');
            if (sectionName) {
                showSection(sectionName);

                // Update navigation
                const navItems = document.querySelectorAll('.nav-item');
                navItems.forEach(nav => nav.classList.remove('active'));
                const targetNavItem = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
                if (targetNavItem) {
                    targetNavItem.classList.add('active');
                }

                // Close menu
                userMenuPanel.remove();
            }
        });
    });
}

function closeAllMenus() {
    const notificationPanel = document.querySelector('.notification-panel');
    const userMenuPanel = document.querySelector('.user-menu-panel');

    if (notificationPanel) {
        notificationPanel.classList.remove('active');
        setTimeout(() => {
            if (notificationPanel) notificationPanel.remove();
        }, 300);
    }

    if (userMenuPanel) {
        userMenuPanel.classList.remove('active');
        setTimeout(() => {
            if (userMenuPanel) userMenuPanel.remove();
        }, 300);
    }
}

function showAccountSettings() {
    showSection('profile');
    closeAllMenus();
    showAlert('Hesap ayarlarına yönlendiriliyorsunuz...', 'info');
}

function showBillingInfo() {
    showAlert('Fatura bilgileri yakında eklenecek!', 'info');
    closeAllMenus();
}

function showHelp() {
    showSection('support');
    closeAllMenus();
    showAlert('Yardım merkezine yönlendiriliyorsunuz...', 'info');
}

function logout() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        localStorage.removeItem('trustreviewz_token');
        localStorage.removeItem('trustreviewz_user');
        showAlert('Başarıyla çıkış yapıldı!', 'success');
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1000);
    }
    closeAllMenus();
}

function markNotificationAsRead(notificationId) {
    const notifications = getNotifications();
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('notifications', JSON.stringify(notifications));
        updateNotificationCount();
    }
}

function updateNotificationCount() {
    const notifications = getNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

    const badge = document.querySelector('.notification-badge');
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
            badge.style.display = 'block';
        } else {
            badge.style.display = 'none';
        }
    }
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-triangle',
        'warning': 'exclamation-circle',
        'info': 'info-circle'
    };
    return icons[type] || 'bell';
}

function formatTime(timestamp) {
    const now = Date.now();
    const diff = now - timestamp;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Şimdi';
    if (minutes < 60) return `${minutes} dakika önce`;
    if (hours < 24) return `${hours} saat önce`;
    if (days < 7) return `${days} gün önce`;

    return new Date(timestamp).toLocaleDateString('tr-TR');
}

// Canlı destek
function initializeLiveChat() {
    console.log('💬 Canlı destek başlatıldı');
}

function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    if (chatWindow) {
        chatWindow.classList.toggle('active');
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');

    if (chatInput && chatMessages && chatInput.value.trim()) {
        const message = chatInput.value.trim();

        // Kullanıcı mesajını ekle
        const userMessage = document.createElement('div');
        userMessage.className = 'chat-message user';
        userMessage.textContent = message;
        chatMessages.appendChild(userMessage);

        // Input'u temizle
        chatInput.value = '';

        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Otomatik cevap simülasyonu
        setTimeout(() => {
            const supportMessage = document.createElement('div');
            supportMessage.className = 'chat-message support';
            supportMessage.textContent = 'Mesajınızı aldık! En kısa sürede size dönüş yapacağız.';
            chatMessages.appendChild(supportMessage);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 1000);
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function startLiveChat() {
    toggleChat();
    showAlert('Canlı destek başlatıldı!', 'success');
}

// Destek fonksiyonları
function openNewTicket() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function submitSupportRequest() {
    const subject = document.getElementById('supportSubject')?.value;
    const category = document.getElementById('supportCategory')?.value;
    const priority = document.getElementById('supportPriority')?.value;
    const message = document.getElementById('supportMessage')?.value;

    if (!subject || !category || !message) {
        showAlert('Lütfen tüm zorunlu alanları doldurun!', 'error');
        return;
    }

    // Ticket verilerini hazırla
    const ticketId = 'TCK-' + Date.now();
    const ticket = {
        id: ticketId,
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        responses: []
    };

    // Mevcut ticketları al
    const existingTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    existingTickets.unshift(ticket);
    localStorage.setItem('supportTickets', JSON.stringify(existingTickets));

    // Başarı mesajı
    showAlert(`Destek talebiniz başarıyla oluşturuldu! Ticket ID: #${ticketId}`, 'success');
    closeSupportModal();

    // Formu temizle
    document.getElementById('supportSubject').value = '';
    document.getElementById('supportCategory').value = '';
    document.getElementById('supportPriority').value = 'medium';
    document.getElementById('supportMessage').value = '';

    // Ticket listesini güncelle
    loadSupportTickets();

    // Bildirim ekle
    addNotification('success', 'Yeni Ticket Oluşturuldu',
        `#${ticketId} - ${subject} konulu destek talebiniz oluşturuldu.`);
}

function openFAQ() {
    const faqSection = document.getElementById('faqSection');
    if (faqSection) {
        faqSection.style.display = faqSection.style.display === 'none' ? 'block' : 'none';
    }
}

function toggleFAQ(element) {
    const answer = element.nextElementSibling;

    if (answer.classList.contains('active')) {
        answer.classList.remove('active');
        element.classList.remove('active');
    } else {
        answer.classList.add('active');
        element.classList.add('active');

    }
}

function openVideoGuides() {
    showAlert('Video rehberler yakında eklenecek!', 'info');
}

function openWhatsApp() {
    window.open('https://wa.me/905444328433', '_blank');
}

// Ödeme WhatsApp popup fonksiyonu
function showPaymentWhatsAppPopup() {
    const popupHTML = `
        <div class="whatsapp-payment-popup-overlay" id="whatsappPaymentPopup" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="whatsapp-payment-popup" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 500px; padding: 2rem; text-align: center; animation: slideUp 0.3s ease;">
                <div class="popup-icon" style="width: 80px; height: 80px; background: linear-gradient(135deg, #25D366, #128C7E); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 8px 30px rgba(37, 211, 102, 0.3);">
                    <i class="fab fa-whatsapp" style="font-size: 2.5rem; color: white;"></i>
                </div>

                <h3 style="color: var(--text-primary); margin-bottom: 1rem; font-size: 1.5rem;">Siparişiniz Başarıyla Oluşturuldu! 🎉</h3>

                <p style="color: var(--text-secondary); margin-bottom: 1.5rem; line-height: 1.6;">
                    Ödeme işleminizi tamamlamak için müşteri temsilcimiz ile WhatsApp üzerinden iletişime geçebilirsiniz.
                </p>

                <div style="background: rgba(37, 211, 102, 0.1); border: 1px solid rgba(37, 211, 102, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
                    <p style="color: var(--text-primary); font-weight: 600; margin-bottom: 0.5rem;">
                        <i class="fas fa-phone" style="color: #25D366; margin-right: 0.5rem;"></i>
                        Müşteri Hizmetleri
                    </p>
                    <p style="color: #25D366; font-size: 1.25rem; font-weight: 700; margin: 0;">
                        0544 432 84 33
                    </p>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                    <button onclick="openPaymentWhatsApp()" style="background: linear-gradient(135deg, #25D366, #128C7E); color: white; border: none; padding: 1rem 2rem; border-radius: 8px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(37, 211, 102, 0.3);">
                        <i class="fab fa-whatsapp"></i>
                        WhatsApp'a Git
                    </button>

                    <button onclick="closePaymentWhatsAppPopup()" style="background: rgba(51, 51, 68, 0.4); color: var(--text-secondary); border: 1px solid var(--border-color); padding: 1rem 2rem; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">
                        Daha Sonra
                    </button>
                </div>

                <p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 1rem; margin-bottom: 0;">
                    Siparişinizi "Siparişlerim" bölümünden takip edebilirsiniz.
                </p>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', popupHTML);
}

function openPaymentWhatsApp() {
    const phoneNumber = '905444328433';
    const message = encodeURIComponent('Merhaba! Yeni bir sipariş oluşturdum ve ödeme işlemini tamamlamak istiyorum. Yardımcı olabilir misiniz?');
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
    closePaymentWhatsAppPopup();
}

function closePaymentWhatsAppPopup() {
    const popup = document.getElementById('whatsappPaymentPopup');
    if (popup) {
        popup.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            popup.remove();
        }, 300);
    }
}

// Alert sistemi
function showAlert(message, type = 'info') {
    // Mevcut alert'i kaldır
    const existingAlert = document.querySelector('.alert-notification');
    if (existingAlert) {
        existingAlert.remove();
    }

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert-notification alert-${type}`;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 16px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;

    // Tip'e göre renk
    switch(type) {
        case 'success':
            alertDiv.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            break;
        case 'error':
            alertDiv.style.background = 'linear-gradient(135deg, #dc3545, #e55a2e)';
            break;
        case 'warning':
            alertDiv.style.background = 'linear-gradient(135deg, #ffc107, #fd7e14)';
            break;
        default:
            alertDiv.style.background = 'linear-gradient(135deg, #17a2b8, #007bff)';
    }

    alertDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 18px; cursor: pointer; padding: 0 0 0 8px;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    document.body.appendChild(alertDiv);

    // Animasyon
    setTimeout(() => {
        alertDiv.style.transform = 'translateX(0)';
    }, 100);

    // Otomatik kaldırma
    setTimeout(() => {
        if (alertDiv) {
            alertDiv.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (alertDiv) alertDiv.remove();
            }, 300);
        }
    }, 5000);
}

// Window resize handler
window.addEventListener('resize', function() {
    const sidebar = document.querySelector('.sidebar');

    if (window.innerWidth > 1024 && sidebar) {
        sidebar.classList.remove('active');
    }
});

// Klavye kısayolları
document.addEventListener('keydown', function(e) {
    // ESC ile modal'ları kapat
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            activeModal.classList.remove('active');
        }

        const chatWindow = document.querySelector('.chat-window.active');
        if (chatWindow) {
            chatWindow.classList.remove('active');
        }
    }

    // Ctrl+1-6 ile bölümler arası geçiş
    if (e.ctrlKey && e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const sections = ['dashboard', 'rating-maker', 'reviews', 'orders', 'profile', 'support'];
        const sectionIndex = parseInt(e.key) - 1;
        if (sections[sectionIndex]) {
            showSection(sections[sectionIndex]);
        }
    }
});

// Sayfa görünürlük API - sayfa odaklandığında verileri yenile
document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        console.log('👁️ Sayfa odaklandı, veriler yenileniyor...');
        updateDashboardStats();
    }
});

// Modal kapatma fonksiyonu
function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

// Mobile menu functionality
    const hamburger = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.nav-mobile');

    if (hamburger && mobileNav) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileNav.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        const navLinkItems = document.querySelectorAll('.nav-mobile a');
        navLinkItems.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                mobileNav.classList.remove('active');
            });
        });
    }

console.log('✅ Dashboard.js başarıyla yüklendi!');

// Dashboard açılır açılmaz ana sayfa gösteriliyor, yorum ve rating yap açılsın
document.addEventListener('DOMContentLoaded', function() {
    console.log('📊 Dashboard yüklendi');

    try {
        // Varsayılan olarak rating-maker bölümünü göster
        showSection('rating-maker');

        // Dashboard stats'ları güncelle
        updateDashboardStats();
    } catch (error) {
        console.error('Dashboard yüklenirken hata:', error);
    }
});


// Admin Panel Senkronizasyon
function initializeAdminSync() {
    console.log('🔗 Admin panel senkronizasyonu başlatılıyor...');

    // Admin panelden veri değişikliklerini dinle
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-dashboard-sync') {
            console.log('📋 Admin panel veri değişikliği tespit edildi');
            syncAdminData();
        }
    });

    // Periyodik senkronizasyon
    setInterval(syncWithAdmin, 30000); // 30 saniyede bir

    // İlk senkronizasyon
    setTimeout(syncWithAdmin, 1000);
}

function syncAdminData() {
    try {
        const adminSyncData = localStorage.getItem('admin-dashboard-sync');
        if (adminSyncData) {
            const syncInfo = JSON.parse(adminSyncData);
            console.log('📊 Admin panel verisi alındı:', syncInfo.timestamp);

            // Dashboard'ı güncelle
            updateDashboardFromAdmin(syncInfo.data);
        }
    } catch (error) {
        console.error('❌ Admin senkronizasyon hatası:', error);
    }
}

function syncWithAdmin() {
    // Dashboard verilerini admin panele gönder
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');

    const dashboardData = {
        timestamp: new Date().toISOString(),
        orders: userOrders,
        notifications: notifications,
        userCount: 1, // Aktif kullanıcı sayısı
        totalSpent: userOrders.reduce((sum, order) => sum + (parseFloat(order.totalPrice) || 0), 0)
    };

    localStorage.setItem('dashboard-admin-sync', JSON.stringify(dashboardData));
}

function updateDashboardFromAdmin(adminData) {
    if (!adminData) return;

    // Admin panelden gelen ayarları uygula
    if (adminData.dashboard && adminData.dashboard.messages) {
        // Hoş geldin mesajını güncelle
        if (adminData.dashboard.messages.welcome) {
            // Chat widget'ında kullanılabilir
            updateWelcomeMessage(adminData.dashboard.messages.welcome);
        }
    }

    // Fiyatlandırma bilgilerini güncelle
    if (adminData.dashboard && adminData.dashboard.pricing) {
        updatePricingFromAdmin(adminData.dashboard.pricing);
    }
}

function updateWelcomeMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        const existingWelcome = chatMessages.querySelector('.chat-message.support');
        if (existingWelcome) {
            existingWelcome.textContent = message;
        }
    }
}

function updatePricingFromAdmin(pricing) {
    // Admin panelden gelen fiyatlandırma ayarlarını uygula
    if (pricing.pricePerComment) {
        // Yorum başına fiyatı güncelle
        console.log('💰 Yorum fiyatı güncellendi:', pricing.pricePerComment);
        updatePrice(); // Mevcut fiyat hesaplama fonksiyonunu çağır
    }
}

// Sipariş durumu güncellemelerini admin panelden al
function checkOrderUpdates() {
    const adminOrders = JSON.parse(localStorage.getItem('reviewboost-admin-orders') || '[]');
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');

    let hasUpdates = false;

    userOrders.forEach((userOrder, index) => {
        const adminOrder = adminOrders.find(ao => ao.id === userOrder.id);
        if (adminOrder && adminOrder.progress !== userOrder.progress) {
            userOrders[index].progress = adminOrder.progress;
            userOrders[index].status = adminOrder.status;
            hasUpdates = true;

            // Bildirim ekle
            addNotification('info', 'Sipariş Güncellendi',
                `Sipariş ${userOrder.id} durumu güncellendi. İlerleme: ${adminOrder.progress}%`);
        }
    });

    if (hasUpdates) {
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        updateOrdersDisplay();
        updateDashboardStats();
    }
}

// Sipariş admin senkronizasyonu
function syncOrderToAdmin(order) {
    try {
        // Admin panel orders listesi al
        const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

        // Yeni siparişi ekle
        adminOrders.unshift(order);

        // Admin orders'ı güncelle
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));

        // Admin panel senkronizasyon sinyali gönder
        const syncSignal = {
            action: 'order-created',
            timestamp: new Date().toISOString(),
            order: order
        };
        localStorage.setItem('admin-order-sync', JSON.stringify(syncSignal));

        console.log('📦 Sipariş admin panele senkronize edildi:', order.id);

        // Custom event dispatch et
        const event = new CustomEvent('orderCreated', {
            detail: { order: order, action: 'created' }
        });
        document.dispatchEvent(event);

    } catch (error) {
        console.error('❌ Admin senkronizasyon hatası:', error);
    }
}

// Periyodik sipariş durumu kontrolü - daha sık güncelleme
setInterval(checkOrderUpdates, 10000); // 10 saniyede bir

// Focus olduğunda anında güncelle
window.addEventListener('focus', function() {
    console.log('👁️ Sayfa odaklandı, veriler anında yenileniyor...');
    refreshAllData();
});

// Visibility change ile daha responsive güncellemeler
document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        console.log('👁️ Sayfa görünür oldu, veriler yenileniyor...');
        setTimeout(refreshAllData, 500); // Kısa gecikme ile güncelle
    }
});

// Enhanced real-time updates listener
window.addEventListener('storage', function(e) {
    // Admin order updates
    if (e.key === 'admin-order-update') {
        try {
            const updateData = JSON.parse(e.newValue);
            if (updateData.action === 'manual-info-updated') {
                console.log('📝 Manuel sipariş bilgisi güncellendi, veriler yenileniyor...');

                // Backend'den fresh data al
                refreshOrderData(updateData.orderId);

                // Bildirim göster
                addNotification('success', 'Sipariş Güncellendi',
                    `Sipariş ${updateData.orderId} için yeni bilgiler eklendi!`);

                // Signal'i temizle
                localStorage.removeItem('admin-order-update');
            }
        } catch (error) {
            console.error('Error parsing admin-order-update signal:', error);
        }
    }

    // Order status changes
    if (e.key === 'admin-order-status-change') {
        try {
            const statusData = JSON.parse(e.newValue);
            console.log('🔄 Sipariş durumu değişti:', statusData);

            refreshOrderData(statusData.orderId);
            addNotification('info', 'Sipariş Durumu Güncellendi',
                `Sipariş ${statusData.orderId} durumu: ${statusData.newStatus}`);

            localStorage.removeItem('admin-order-status-change');
        } catch (error) {
            console.error('Error parsing admin-order-status-change signal:', error);
        }
    }

    // New order notifications for admin
    if (e.key === 'admin-order-sync') {
        try {
            const syncData = JSON.parse(e.newValue);
            if (syncData.action === 'order-created') {
                console.log('🎉 Admin: Yeni sipariş bildirimi alındı');
                refreshAllData();
            }
        } catch (error) {
            console.error('Error parsing admin-order-sync signal:', error);
        }
    }
});

// Fresh data alma fonksiyonu
async function refreshOrderData(orderId) {
    try {
        // API'den güncel sipariş verisini al
        const response = await fetch('/api/orders/user-orders', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('trustreviewz_token')}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            const orders = data.orders || [];

            // LocalStorage'ı güncelle
            localStorage.setItem('userOrders', JSON.stringify(orders));

            // Display'i güncelle
            updateOrdersDisplay();
            updateDashboardStats();

            console.log(`✅ Sipariş ${orderId} verileri backend'den güncellendi`);
        }
    } catch (error) {
        console.error('❌ Sipariş verisi güncelleme hatası:', error);
        // Fallback: localStorage'dan güncelle
        updateOrdersDisplay();
    }
}

// Tüm verileri yenileme
async function refreshAllData() {
    await refreshOrderData();
    updateDashboardStats();
    updateSpentBudget();
}