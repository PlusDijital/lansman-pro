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

// Global initialization flag
let dashboardInitialized = false;

// DOM yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', function() {
    if (dashboardInitialized) {
        console.log('⚠️ Dashboard zaten initialize edilmiş, tekrar çalışmıyor');
        return;
    }

    console.log('🚀 Dashboard yükleniyor...');
    dashboardInitialized = true;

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

    // Tüm başlangıç fonksiyonlarını çalıştır
    try {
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

        // Ana sayfa için dashboard bölümünü başlangıçta göster
        showSection('dashboard');

        // Sol panelde dashboard'ı aktif et
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => item.classList.remove('active'));
        const dashboardNavItem = document.querySelector('.nav-item[data-section="dashboard"]');
        if (dashboardNavItem) {
            dashboardNavItem.classList.add('active');
        }

        // Mobil navigasyonu da güncelle
        const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
        mobileNavItems.forEach(item => item.classList.remove('active'));
        const dashboardMobileNavItem = document.querySelector('.mobile-nav-item[data-section="dashboard"]');
        if (dashboardMobileNavItem) {
            dashboardMobileNavItem.classList.add('active');
        }

        // Hoş geldin mesajı
        setTimeout(() => {
            showAlert('Hoş geldiniz! Dashboard\'a başarıyla giriş yaptınız.', 'success');
        }, 1000);

        console.log('✅ Dashboard başarıyla yüklendi');
    } catch (error) {
        console.error('❌ Dashboard yüklenirken hata:', error);
        showAlert('Dashboard yüklenirken bir hata oluştu', 'error');
        
        // Hata durumunda da en azından dashboard bölümünü göster
        try {
            showSection('dashboard');
        } catch (fallbackError) {
            console.error('❌ Fallback section gösterimi de başarısız:', fallbackError);
        }
    }
});

// Dashboard başlatma
function initializeDashboard() {
    console.log('🚀 Dashboard başlatılıyor...');

    try {
        // Admin panel ile senkronizasyonu başlat
        initializeAdminSync();

        // Charts'ı başlat (eğer canvas elementleri varsa)
        setTimeout(() => {
            try {
                initializeCharts();
            } catch (chartError) {
                console.error('📊 Chart başlatma hatası:', chartError);
            }
        }, 1000);
    } catch (error) {
        console.error('❌ Dashboard başlatma hatası:', error);
        showAlert('Dashboard başlatılırken bir hata oluştu', 'error');
    }
}

// Charts initialization
function initializeCharts() {
    console.log('📊 Chart initialization kontrol ediliyor...');

    // Sales chart
    const salesCanvas = document.getElementById('salesChart');
    if (salesCanvas) {
        console.log('✅ Sales chart canvas found');
        // Chart kodu buraya eklenebilir
    }

    // Platform chart
    const platformCanvas = document.getElementById('platformChart');
    if (platformCanvas) {
        console.log('✅ Platform chart canvas found');
        // Chart kodu buraya eklenebilir
    }

    // Chart elementleri bulunamadıysa sessizce devam et
    if (!salesCanvas && !platformCanvas) {
        console.log('📊 Chart elementleri bulunamadı, atlanıyor');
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
    initializeProductFetcher(); // Yeni fonksiyon eklendi
}

// Product Fetcher fonksiyonu
function initializeProductFetcher() {
    const productUrlInput = document.getElementById('productUrl');
    const fetchProductBtn = document.getElementById('fetchProductBtn');
    const productInfoPreview = document.getElementById('productInfoPreview');

    if (productUrlInput && fetchProductBtn && productInfoPreview) {
        // Input değiştiğinde URL doğrula ve platform otomatik seç
        productUrlInput.addEventListener('input', function() {
            const url = this.value.trim();

            // URL'den platform otomatik seç
            if (url) {
                autoSelectPlatform(url);
            }

            // Buton görünürlüğü
            const shouldShowButton = selectedPlatform && url.length > 10;
            fetchProductBtn.style.display = shouldShowButton ? 'block' : 'none';

            // Platform seçili değilse uyarı göster
            if (url.length > 10 && !selectedPlatform) {
                showAlert('Lütfen önce platform seçin veya desteklenen bir URL girin!', 'warning');
            }

            // Preview'ı temizle
            productInfoPreview.style.display = 'none';
            productInfoPreview.innerHTML = '';
        });

        // Butona tıklandığında ürün bilgilerini çek
        fetchProductBtn.addEventListener('click', async function() {
            await fetchProductInfo();
        });

        // Enter tuşu ile de çekebilsin
        productUrlInput.addEventListener('keypress', async function(e) {
            if (e.key === 'Enter' && selectedPlatform && this.value.trim()) {
                e.preventDefault();
                await fetchProductInfo();
            }
        });
    }

    // Ürün çekme fonksiyonu
    async function fetchProductInfo() {
        const url = productUrlInput.value.trim();

        // Validasyon
        if (!url) {
            showAlert('Lütfen ürün URL\'si girin!', 'warning');
            productUrlInput.focus();
            return;
        }

        if (!selectedPlatform) {
            showAlert('Lütfen platform seçin!', 'warning');
            return;
        }

        // URL format kontrolü
        if (!isValidUrl(url, selectedPlatform)) {
            showAlert(`Geçerli bir ${selectedPlatform.toUpperCase()} URL\'si girin!`, 'error');
            return;
        }

        // Loading state
        fetchProductBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Çekiliyor...';
        fetchProductBtn.disabled = true;
        productInfoPreview.innerHTML = `
            <div style="text-align: center; padding: 20px; background: rgba(0, 212, 170, 0.1); border-radius: 8px;">
                <i class="fas fa-spinner fa-spin" style="font-size: 24px; color: var(--primary-color); margin-bottom: 10px;"></i>
                <p style="color: var(--primary-color); margin: 0; font-weight: 600;">Ürün bilgileri ${selectedPlatform.toUpperCase()}'den çekiliyor...</p>
                <small style="color: var(--text-secondary);">Bu işlem birkaç saniye sürebilir</small>
            </div>
        `;
        productInfoPreview.style.display = 'block';

        try {
            console.log('🔄 API isteği gönderiliyor:', { url, platform: selectedPlatform });

            // Timeout kontrolü - daha uzun süre
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 saniye timeout

            const response = await fetch('/api/products/fetch', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('trustreviewz_token')}`
                },
                body: JSON.stringify({ url: url, platform: selectedPlatform }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);
            console.log('📡 API yanıtı alındı, status:', response.status);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Sunucu hatası' }));
                throw new Error(errorData.message || `HTTP ${response.status} hatası`);
            }

            const productData = await response.json();
            console.log('✅ Ürün bilgileri alındı:', productData);

            if (!productData.success) {
                throw new Error(productData.message || 'Ürün bilgileri alınamadı');
            }

            // UI'yi güncelle
            displayProductInfo(productData);
            showAlert('✅ Ürün bilgileri başarıyla çekildi!', 'success');

        } catch (error) {
            console.error('❌ Ürün çekme hatası:', error);

            let errorMessage = 'Ürün bilgileri alınamadı';
            if (error.name === 'AbortError') {
                errorMessage = 'İstek zaman aşımına uğradı. Lütfen tekrar deneyin.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            showAlert(`❌ ${errorMessage}`, 'error');
            productInfoPreview.innerHTML = `
                <div style="text-align: center; padding: 20px; background: rgba(220, 53, 69, 0.1); border: 1px solid rgba(220, 53, 69, 0.3); border-radius: 8px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 24px; color: #dc3545; margin-bottom: 10px;"></i>
                    <p style="color: #dc3545; margin: 0; font-weight: 600;">${errorMessage}</p>
                    <small style="color: var(--text-secondary);">Farklı bir URL deneyin veya destek ile iletişime geçin</small>
                </div>
            `;
        } finally {
            // Reset button state
            fetchProductBtn.innerHTML = '<i class="fas fa-search"></i> Bilgi Çek';
            fetchProductBtn.disabled = false;
        }
    }

    // URL'den platform otomatik seçimi
    function autoSelectPlatform(url) {
        const platformOptions = document.querySelectorAll('.platform-option');

        if (url.includes('etsy.com')) {
            selectPlatformOption('etsy', platformOptions);
        } else if (url.includes('ebay.com')) {
            selectPlatformOption('ebay', platformOptions);
        } else if (url.includes('fiverr.com')) {
            selectPlatformOption('fiverr', platformOptions);
        }
    }

    // Platform seçim yardımcı fonksiyonu
    function selectPlatformOption(platform, platformOptions) {
        platformOptions.forEach(opt => opt.classList.remove('active'));
        const targetOption = document.querySelector(`.platform-option[data-platform="${platform}"]`);
        if (targetOption) {
            targetOption.classList.add('active');
            selectedPlatform = platform;
            console.log('🌐 Platform otomatik seçildi:', platform);
        }
    }

    // URL validasyon fonksiyonu
    function isValidUrl(url, platform) {
        const patterns = {
            'etsy': /etsy\.com\/listing\/\d+/,
            'ebay': /ebay\.com\/itm\/\d+/,
            'fiverr': /fiverr\.com\/[^\/]+\/[^\/]+/
        };

        return patterns[platform] ? patterns[platform].test(url) : false;
    }
}

function displayProductInfo(product) {
    const productInfoPreview = document.getElementById('productInfoPreview');

    if (productInfoPreview) {
        const productName = product.name || 'Ürün Adı Bulunamadı';
        const productPrice = product.price || 0;
        const platform = product.platform || selectedPlatform;
        const currency = product.currency || 'USD';

        productInfoPreview.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(0, 212, 170, 0.1), rgba(0, 184, 148, 0.1)); border: 1px solid rgba(0, 212, 170, 0.3); padding: 1rem; border-radius: 12px; margin: 1rem 0;">
                <h4 style="color: var(--primary-color); margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-check-circle"></i>
                    Ürün Bilgileri Çekildi
                </h4>

                <div style="display: flex; align-items: flex-start; gap: 1rem;">
                    ${product.imageUrl ?
                        `<img src="${product.imageUrl}" alt="Product Image" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 2px solid rgba(0, 212, 170, 0.3);">` :
                        `<div style="width: 80px; height: 80px; background: rgba(255, 255, 255, 0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255, 255, 255, 0.2);">
                            <i class="fas fa-image" style="font-size: 2rem; color: rgba(255, 255, 255, 0.5);"></i>
                        </div>`
                    }

                    <div style="flex: 1;">
                        <h5 style="color: var(--text-primary); margin: 0 0 0.5rem 0; font-size: 1.1rem; line-height: 1.3;">${productName}</h5>

                        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
                            <span style="color: var(--primary-color); font-size: 1.3rem; font-weight: 700;">
                                ${currency === 'USD' ? '$' : currency}${productPrice.toFixed(2)}
                            </span>
                            <span style="background: rgba(0, 212, 170, 0.2); color: var(--primary-color); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">
                                ${platform}
                            </span>
                        </div>

                        ${product.rating ? `
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <div style="color: #ffd700;">
                                ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
                            </div>
                            <span style="color: var(--text-primary); font-weight: 600;">${product.rating}/5</span>
                            ${product.reviewCount ? `<span style="color: var(--text-secondary); font-size: 0.9rem;">(${product.reviewCount} yorum)</span>` : ''}
                        </div>
                        ` : ''}

                        ${product.shopName || product.sellerName ? `
                        <div style="color: var(--text-secondary); font-size: 0.9rem;">
                            <i class="fas fa-store" style="margin-right: 0.5rem;"></i>
                            ${product.shopName || product.sellerName}
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                    <p style="color: var(--text-secondary); margin: 0; font-size: 0.85rem; text-align: center;">
                        <i class="fas fa-info-circle" style="margin-right: 0.5rem;"></i>
                        Ürün bilgileri başarıyla çekildi. Şimdi yorum ayarlarınızı yapabilirsiniz.
                    </p>
                </div>
            </div>
        `;
        productInfoPreview.style.display = 'block';

        // Fiyat hesaplamalarını güncelle
        updatePriceFromProduct(productPrice);

        console.log(`✅ Ürün bilgileri görüntülendi: ${productName} - $${productPrice}`);
    }
}

function updatePriceFromProduct(productPrice) {
    const commentCount = parseInt(document.getElementById('commentCount')?.value || 5);
    let basePrice = commentCount * 8; // Yorum başına $8

    // İndirim hesaplama
    let discountPercent = 0;
    let discountAmount = 0;

    if (parseInt(commentCount) >= 30) {
        discountPercent = 15;
    } else if (parseInt(commentCount) >= 25) {
        discountPercent = 10;
    } else if (parseInt(commentCount) >= 15) {
        discountPercent = 5;
    }

    if (discountPercent > 0) {
        discountAmount = Math.round((basePrice * discountPercent) / 100);
        basePrice = basePrice - discountAmount;
    }

    // Teslimat ücreti
    const deliveryRadios = document.querySelectorAll('input[name="delivery"]:checked');
    const selectedDelivery = deliveryRadios[0]?.value || '3days';
    let deliveryPrice = selectedDelivery === '24h' ? 20 : 0;

    const totalPrice = basePrice + deliveryPrice;

    // Fiyat alanlarını güncelle
    const basePriceElement = document.getElementById('basePrice');
    const deliveryPriceElement = document.getElementById('deliveryPrice');
    const totalPriceElement = document.getElementById('totalPrice');
    const discountElement = document.getElementById('discountPrice');
    const discountRowElement = document.getElementById('discountRow');

    if (basePriceElement) {
        if (discountPercent > 0) {
            const originalPrice = parseInt(commentCount) * 8;
            basePriceElement.innerHTML = `<span style="text-decoration: line-through; color: #a0a0a0;">$${originalPrice}</span> $${basePrice}`;
        } else {
            basePriceElement.textContent = `$${basePrice}`;
        }
    }

    if (discountElement && discountRowElement) {
        if (discountPercent > 0) {
            discountElement.textContent = `-$${discountAmount} (%${discountPercent} indirim)`;
            discountRowElement.style.display = 'flex';
        } else {
            discountRowElement.style.display = 'none';
        }
    }

    if (deliveryPriceElement) {
        deliveryPriceElement.textContent = `$${deliveryPrice}`;
    }
    if (totalPriceElement) totalPriceElement.textContent = `$${totalPrice}`;
}

function initializePlatformSelector() {
    const platformOptions = document.querySelectorAll('.platform-option');
    const productUrlInput = document.getElementById('productUrl');
    const fetchProductBtn = document.getElementById('fetchProductBtn');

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

            // Fetch butonunu görünür yap
            showFetchButton();

            console.log('🌐 Platform seçildi:', selectedPlatform);
            updatePrice();
        });
    });

    // URL input değiştiğinde de kontrol et
    if (productUrlInput) {
        productUrlInput.addEventListener('input', function() {
            showFetchButton();
        });
    }
}

function showFetchButton() {
    const fetchProductBtn = document.getElementById('fetchProductBtn');
    const productUrlInput = document.getElementById('productUrl');

    if (fetchProductBtn && productUrlInput) {
        const hasUrl = productUrlInput.value.trim().length > 10;
        const hasPlatform = selectedPlatform !== null;

        if (hasUrl && hasPlatform) {
            fetchProductBtn.style.display = 'block';
            fetchProductBtn.innerHTML = '<i class="fas fa-search"></i> Bilgi Çek';
            console.log('✅ Fetch buton görünür yapıldı');
        } else {
            fetchProductBtn.style.display = 'none';
            console.log('❌ Fetch buton gizlendi - URL:', hasUrl, 'Platform:', hasPlatform);
        }
    }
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
async function handleOrderSubmission() {
    // Form verilerini topla
    const productUrl = document.getElementById('productUrl')?.value?.trim();
    const customComment = document.getElementById('customComment')?.value?.trim();
    const keywords = document.getElementById('keywords')?.value?.trim();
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

    try {
        // Toplam fiyatı al
        const totalPrice = document.getElementById('totalPrice')?.textContent?.replace('$', '') || '0';

        // Auth token kontrolü
        const token = localStorage.getItem('trustreviewz_token');
        if (!token) {
            throw new Error('Oturum süresi dolmuş, lütfen tekrar giriş yapın');
        }

        // Sipariş verilerini API formatında hazırla
        const orderData = {
            platform: selectedPlatform,
            productUrl: productUrl,
            commentCount: parseInt(commentCount),
            rating: selectedRating,
            customComment: customComment,
            keywords: keywords || '',
            deliveryOption: deliveryOption,
            totalPrice: parseFloat(totalPrice)
        };

        console.log('📦 API\'ye sipariş gönderiliyor:', orderData);

        // Backend API'ye sipariş gönder
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(orderData)
        }).catch(error => {
            console.error('Network error:', error);
            throw new Error('Ağ bağlantısı hatası: ' + error.message);
        });

        console.log('📦 API Response Status:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Bilinmeyen hata' }));
            throw new Error(errorData.error || `HTTP ${response.status} hatası`);
        }

        const result = await response.json();
        console.log('✅ Sipariş API\'den başarılı:', result);

        // Kullanıcı verilerini al
        const userData = getUserData();

        // Local storage için sipariş objesi oluştur
        const localOrder = {
            id: result.order.id,
            platform: selectedPlatform,
            productUrl: productUrl,
            customComment: customComment,
            keywords: keywords,
            commentCount: parseInt(commentCount),
            rating: selectedRating,
            delivery: deliveryOption,
            totalPrice: totalPrice,
            status: 'pending', // Başlangıçta 'pending' olarak ayarla
            createdAt: result.order.created_at,
            progress: 0, // Başlangıçta progress 0
            user_id: result.order.user_id,
            user: result.order.user || userData.name, // Admin tarafından atanmış kullanıcı adı
            userEmail: result.order.user_email || userData.email, // Admin tarafından atanmış email
            email: userData.email // Kendi email'i
        };

        console.log('💾 Sipariş kaydediliyor, kullanıcı verileri:', {
            user: userData.name,
            email: userData.email,
            orderId: result.order.id
        });

        // Local storage'a kaydet
        const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        userOrders.unshift(localOrder); // En başa ekle
        localStorage.setItem('userOrders', JSON.stringify(userOrders));

        // Admin paneli senkronizasyonu
        await syncOrderToAdmin(localOrder);

        // Başarı mesajları
        showAlert('Sipariş başarıyla oluşturuldu! 🎉', 'success');
        addNotification('success', 'Sipariş Oluşturuldu',
            `${selectedPlatform.toUpperCase()} için ${commentCount} yorumlu siparişiniz başarıyla oluşturuldu.`);

        // WhatsApp ödeme popup'ı göster
        showPaymentWhatsAppPopup(localOrder, totalPrice); // orderData yerine localOrder kullanıldı

        // UI güncellemeleri
        updateOrdersDisplay();
        updateSpentBudget();
        resetRatingForm();

        // Orders bölümüne yönlendir
        setTimeout(() => {
            showSection('orders');
            updateNavigation('orders');
            showAlert('Siparişinizi "Siparişlerim" bölümünde görüntüleyebilirsiniz!', 'info');
        }, 2000);

    } catch (error) {
        console.error('❌ Sipariş oluşturma hatası:', error);

        // Hata mesajını göster
        if (error.message.includes('Oturum')) {
            showAlert('Oturum süresi dolmuş. Ana sayfaya yönlendiriliyorsunuz...', 'error');
            setTimeout(() => {
                window.location.href = 'auth.html?force=true';
            }, 2000);
        } else {
            showAlert('Sipariş oluşturulamadı: ' + error.message, 'error');
        }
    } finally {
        // Butonu eski haline getir
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Navigation güncelleme helper fonksiyonu
function updateNavigation(sectionName) {
    // Sol panelde navigation'ı güncelle
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    const targetNavItem = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
    if (targetNavItem) {
        targetNavItem.classList.add('active');
    }

    // Mobil navigasyonu da güncelle
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    mobileNavItems.forEach(item => item.classList.remove('active'));
    const targetMobileNavItem = document.querySelector(`.mobile-nav-item[data-section="${sectionName}"]`);
    if (targetMobileNavItem) {
        targetMobileNavItem.classList.add('active');
    }
}

// Form temizleme fonksiyonu
function resetRatingForm() {
    // Form inputlarını temizle
    const productUrl = document.getElementById('productUrl');
    const customComment = document.getElementById('customComment');
    const keywords = document.getElementById('keywords');
    const commentCount = document.getElementById('commentCount');
    const productInfoPreview = document.getElementById('productInfoPreview');
    const fetchProductBtn = document.getElementById('fetchProductBtn');

    if (productUrl) productUrl.value = '';
    if (customComment) customComment.value = '';
    if (keywords) keywords.value = '';
    if (commentCount) commentCount.selectedIndex = 0;

    // Platform seçimini temizle
    const platformOptions = document.querySelectorAll('.platform-option');
    platformOptions.forEach(option => option.classList.remove('active'));
    selectedPlatform = null;

    // Fetch butonunu gizle
    if (fetchProductBtn) {
        fetchProductBtn.style.display = 'none';
    }

    // Preview alanını temizle
    if (productInfoPreview) {
        productInfoPreview.style.display = 'none';
        productInfoPreview.innerHTML = '';
    }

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
        try {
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
            console.log('✅ Platform chart başarıyla oluşturuldu');
        } catch (error) {
            console.log('📊 Platform chart oluşturulamadı (normal - element yok)');
        }
    } else {
        console.log('📊 Platform chart elementi bulunamadı (normal)');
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
    try {
        // Sipariş verilerinden toplam harcamayı hesapla
        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        
        // Veri doğrulama
        if (!Array.isArray(orders)) {
            console.warn('⚠️ Orders verisi array değil, boş array kullanılıyor');
            localStorage.setItem('userOrders', JSON.stringify([]));
            return;
        }

        let totalSpent = 0;
        let totalComments = 0;
        let completedOrders = 0;
        let pendingOrders = 0;
        let totalProducts = 0;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const platforms = { etsy: 0, ebay: 0, fiverr: 0 };
    const monthlySpending = [];

    orders.forEach((order, index) => {
        try {
            // Null/undefined kontrolleri
            if (!order || typeof order !== 'object') {
                console.warn(`⚠️ Geçersiz sipariş verisi index ${index}:`, order);
                return;
            }

            const orderDate = new Date(order.createdAt || order.timestamp || Date.now());
            const price = parseFloat(order.totalPrice || 0);
            const comments = parseInt(order.commentCount || 0);

            // Platform sayısını artır
            if (order.platform && platforms.hasOwnProperty(order.platform)) {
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
        } catch (orderError) {
            console.error(`❌ Sipariş ${index} işleme hatası:`, orderError, order);
        }
    });

    } catch (error) {
        console.error('❌ Budget güncelleme hatası:', error);
        // Hata durumunda varsayılan değerlerle UI'yi güncelle
        updateStatCard(1, 0, 'Toplam Yorumlar', 'fas fa-comment');
        updateStatCard(2, '0.0', 'Ortalama Rating', 'fas fa-star');
        updateStatCard(3, '$0', 'Bu Ay Harcanan', 'fas fa-credit-card');
    }
}

function updateStatCard(index, value, label, icon) {
    try {
        const statCard = document.querySelector(`.stat-card:nth-child(${index})`);
        if (statCard) {
            const numberEl = statCard.querySelector('.stat-number');
            const labelEl = statCard.querySelector('.stat-label');
            const iconEl = statCard.querySelector('.stat-icon i');

            if (numberEl) numberEl.textContent = value || '0';
            if (labelEl) labelEl.textContent = label || '';
            if (iconEl) iconEl.className = icon || 'fas fa-question';
        } else {
            console.warn(`⚠️ Stat card bulunamadı: ${index}`);
        }
    } catch (error) {
        console.error(`❌ Stat card ${index} güncelleme hatası:`, error);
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
    try {
        let orders = [];
        try {
            const ordersData = localStorage.getItem('userOrders');
            if (ordersData && ordersData !== 'null' && ordersData !== 'undefined') {
                orders = JSON.parse(ordersData);
                if (!Array.isArray(orders)) {
                    console.warn('⚠️ Orders verisi array değil, boş array kullanılıyor');
                    orders = [];
                    localStorage.setItem('userOrders', JSON.stringify([]));
                }
            }
        } catch (parseError) {
            console.error('❌ Orders parse hatası:', parseError);
            orders = [];
            localStorage.setItem('userOrders', JSON.stringify([]));
        }

        const ordersContainer = document.querySelector('.orders-container');
        const emptyOrders = document.querySelector('.empty-orders');

        if (orders.length === 0) {
            if (emptyOrders) emptyOrders.style.display = 'block';
            if (ordersContainer) ordersContainer.innerHTML = '';
            return;
        }

    if (emptyOrders) emptyOrders.style.display = 'none';

    // Kullanıcı verilerini al
    const userData = getUserData();

    // Siparişleri göster
    let ordersHTML = '';
    orders.forEach(order => {
        // Undefined değerleri kontrol et
        const orderId = order.id || 'Sipariş #' + Date.now();
        const statusText = getStatusText(order.status || 'pending');
        const statusClass = getStatusClass(order.status || 'pending');
        const platformIcon = getPlatformIcon(order.platform || 'etsy');
        const orderDate = new Date(order.createdAt).toLocaleDateString('tr-TR');
        const progress = order.progress !== undefined ? order.progress : 0;

        // Kullanıcı bilgilerini öncelik sırasına göre al
        const orderUser = order.user || order.userEmail?.split('@')[0] || userData.name || 'Kullanıcı';
        const orderUserEmail = order.userEmail || order.email || userData.email || 'Email bulunamadı';

        console.log(`🔍 Sipariş ${orderId} kullanıcı verileri:`, {
            orderUser: order.user,
            orderEmail: order.userEmail || order.email,
            fallbackUser: userData.name,
            fallbackEmail: userData.email,
            finalUser: orderUser,
            finalEmail: orderUserEmail
        });

        ordersHTML += `
            <div class="order-card" data-order-id="${orderId}">
                <div class="order-header">
                    <div class="order-info">
                        <h4>Sipariş ${orderId}</h4>
                        <div class="order-user-info" style="margin: 0.5rem 0; padding: 0.5rem; background: rgba(0, 212, 170, 0.05); border-radius: 6px;">
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                                <i class="fas fa-user" style="color: #00d4aa; font-size: 0.8rem;"></i>
                                <span style="color: #ffffff; font-weight: 600; font-size: 0.9rem;">${orderUser}</span>
                            </div>
                            ${orderUserEmail ? `
                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-envelope" style="color: #a0a0a0; font-size: 0.7rem;"></i>
                                <span style="color: #a0a0a0; font-size: 0.8rem;">${orderUserEmail}</span>
                            </div>
                            ` : ''}
                        </div>
                        ${order.manual_order_number ? `
                        <div class="manual-order-number" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 6px; padding: 0.25rem 0.5rem; display: inline-block;">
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
                    <h4 style="color: #00d4aa; margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;">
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
                    <button class="btn-details" onclick="viewOrderDetails('${order.id}')" style="background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; transition: all 0.3s ease; text-decoration: none; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                        <i class="fas fa-eye"></i>
                        Detaylar
                    </button>
                    <button class="btn-outline btn-small" onclick="downloadOrderReport('${order.id}')">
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

// Sipariş detayları modal fonksiyonu - İyileştirilmiş versiyon
function viewOrderDetails(orderId) {
    console.log('🔍 Sipariş detayı görüntüleniyor:', orderId);

    // Hem userOrders hem de backend'den veri çek
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const allOrders = [...userOrders, ...adminOrders];

    console.log('📦 Toplam sipariş sayısı:', allOrders.length);

    // Daha esnek ID karşılaştırması
    const order = allOrders.find(o => 
        o.id === orderId || 
        o.id?.toString() === orderId?.toString() ||
        String(o.id) === String(orderId)
    );

    console.log('🎯 Bulunan sipariş:', order);

    if (!order) {
        console.error('❌ Sipariş bulunamadı:', orderId);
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
                                    ${order.progress >= 100 ? '🎉 Sipariş tamamlandı! Tüm yorumlar gönderildi.' :
                                      order.progress >= 90 ? '🔄 Son yorumlar gönderiliyor...' :
                                      order.progress >= 75 ? '📝 Yorumların çoğu tamamlandı, devam ediyor...' :
                                      order.progress >= 50 ? '⚡ Yorumlar aktif olarak gönderiliyor...' :
                                      order.progress >= 25 ? '🚀 İşlem başladı! Yorumlar hazırlanıyor...' :
                                      order.progress >= 10 ? '📋 Sipariş analiz ediliyor ve hazırlanıyor...' :
                                      '📝 Sipariş alındı, işleme alınacak...'}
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
                            const commentCount = parseInt(order.commentCount || order.comment_count || 0);
                            console.log(`📝 Dashboard detaylarında ${commentCount} yorum için kart oluşturuluyor`);
                            console.log('📋 Sipariş objesi:', order);

                            if (commentCount === 0) {
                                return `
                                <div class="detail-section">
                                    <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                        <i class="fas fa-comments"></i> Yorum Bilgileri
                                    </h4>
                                    <div style="text-align: center; padding: 2rem; background: rgba(255, 255, 255, 0.02); border-radius: 8px;">
                                        <i class="fas fa-info-circle" style="font-size: 2rem; color: var(--text-secondary); margin-bottom: 1rem;"></i>
                                        <p style="color: var(--text-secondary);">Bu sipariş için yorum bilgisi bulunmuyor.</p>
                                    </div>
                                </div>
                                `;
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

                                console.log(`🔍 Yorum ${i} detayı:`, commentDetail);

                                const orderNumber = commentDetail?.order_number || commentDetail?.orderNumber || commentDetail?.manual_order_number || null;
                                const trackingNumber = commentDetail?.tracking_number || commentDetail?.trackingNumber || commentDetail?.shipping_tracking_number || null;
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
                                            <span style="color: var(--primary-color); font-family: monospace; font-weight: 700;">${orderNumber}</span>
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
                                        <i class="fas fa-hourglass-half" style="font-size: 1.5rem; color: var(--text-secondary); margin-bottom: 0.5rem;"></i>
                                        <p style="color: var(--text-secondary); margin: 0; font-size: 0.9rem;">Sipariş bilgileri hazırlanıyor</p>
                                        <small style="color: var(--text-secondary); opacity: 0.7;">Order No ve Kargo Takip numaranız en kısa sürede eklenecektir</small>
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
                                        <small><strong>Bilgi:</strong> Siparişiniz işleme alındıktan sonra her yorum için ayrı Order No ve Kargo Takip numarası atanacaktır.</small>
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
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

function downloadOrderReport(orderId) {
    console.log('📄 Sipariş raporu indiriliyor:', orderId);

    // Mock rapor oluştur
    const reportData = {
        orderId: orderId,
        date: new Date().toLocaleDateString('tr-TR'),
        platform: 'Mock Platform',
        status: 'Completed'
    };

    const reportContent = `
TrustReviewz Sipariş Raporu
==============================
Sipariş ID: ${reportData.orderId}
Tarih: ${reportData.date}
Platform: ${reportData.platform}
Durum: ${reportData.status}
==============================
Bu rapor otomatik olarak oluşturulmuştur.
    `;

    // Dosya indirme simülasyonu
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `siparis-${orderId}-rapor.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    showAlert('Rapor indirildi!', 'success');

    // Modal kapatma fonksiyonu ekle
    closeOrderDetailsModal();
}

// Profil verilerini yükleme
function loadProfileData() {
    console.log('👤 Profil verileri yükleniyor...');

    const userData = getUserData();
    if (userData) {
        // Update profile display
        const userNameElements = document.querySelectorAll('.user-name');
        const userEmailElements = document.querySelectorAll('.profile-email');

        userNameElements.forEach(el => {
            if (el) el.textContent = userData.name || 'Kullanıcı';
        });

        userEmailElements.forEach(el => {
            if (el) el.textContent = userData.email || 'email@domain.com';
        });
    }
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
        const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR');
        const statusClass = getTicketStatusClass(ticket.status);
        const statusText = getTicketStatusText(ticket.status);
        const priorityClass = getPriorityClass(ticket.priority);
        const priorityText = getPriorityText(ticket.priority);
        const categoryText = getCategoryText(ticket.category);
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
function viewTicketDetails(ticketId) {
    console.log(`🔍 Ticket detayları görüntüleniyor, ID: ${ticketId}`);
    // This function is a placeholder and needs implementation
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
    console.log('🔔 Bildirimler başlatıldı');

    // Notification click handler
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            toggleNotifications();
        });
    }

    // User menu click handler
    const userMenuBtn = document.querySelector('.user-menu-btn');
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', function() {
            toggleUserMenu();
        });
    }

    // Initial update of notification count
    updateNotificationCount();
}

// Live Chat initialization
function initializeLiveChat() {
    console.log('💬 Live chat başlatıldı');
    
    // Chat window'u başlangıçta gizle
    const chatWindow = document.getElementById('chatWindow');
    if (chatWindow) {
        chatWindow.style.display = 'none';
    }
}

// Chat toggle function
function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    if (chatWindow) {
        if (chatWindow.style.display === 'none' || chatWindow.style.display === '') {
            chatWindow.style.display = 'flex';
        } else {
            chatWindow.style.display = 'none';
        }
    }
}

// Notification functions
function toggleNotifications() {
    console.log('🔔 Notification panel toggle');
    // Implementation placeholder
}

function toggleUserMenu() {
    console.log('👤 User menu toggle');
    // Implementation placeholder
}

function updateNotificationCount() {
    const notificationBadge = document.querySelector('.notification-badge');
    if (notificationBadge) {
        notificationBadge.textContent = '0';
    }
}

function addNotification(type, title, message) {
    console.log(`🔔 Yeni bildirim: ${type} - ${title}: ${message}`);
    // Simple implementation - just show as alert for now
    showAlert(`${title}: ${message}`, type);
}

function showNotifications() {
    toggleNotifications();
}

function showPaymentWhatsAppPopup(orderData, totalPrice) {
    const modalHTML = `
        <div class="whatsapp-payment-popup-overlay" id="whatsappPaymentPopup" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="whatsapp-payment-popup" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 500px; padding: 2rem; text-align: center; position: relative; animation: slideUp 0.3s ease;">
                <div class="popup-icon" style="width: 80px; height: 80px; background: linear-gradient(135deg, #25D366, #128C7E); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 8px 30px rgba(37, 211, 102, 0.3);">
                    <i class="fab fa-whatsapp" style="font-size: 2.5rem; color: white;"></i>
                </div>

                <h3 style="color: var(--text-primary); margin-bottom: 1rem; font-size: 1.5rem;">Siparişiniz Başarıyla Oluşturuldu! 🎉</h3>

                <p style="color: var(--text-secondary); margin-bottom: 1.5rem; line-height: 1.6;">
                    Ödeme işleminizi tamamlamak için müşteri temsilcimiz ile WhatsApp üzerinden iletişime geçebilirsiniz.
                </p>

                <div style="background: rgba(37, 211, 102, 0.1); border: 1px solid rgba(37, 211, 102, 0.3); border-radius: 12px; padding: 1rem; margin-bottom: 1.5rem;">
                    <p style="color: var(--text-primary); font-weight: 600; margin-bottom: 0.5rem;">
                        <i class="fas fa-phone" style="color: #25D366; margin-right: 0.5rem;"></i>
                        Müşteri Hizmetleri
                    </p>
                    <p style="color: #25D366; font-size: 1.25rem; font-weight: 700; margin: 0;">
                        0544 432 84 33
                    </p>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                    <button onclick="openPaymentWhatsApp()" style="background: linear-gradient(135deg, #25D366, #128C7E); color: white; border: none; border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(37, 211, 102, 0.3);">
                        <i class="fab fa-whatsapp"></i>
                        WhatsApp'a Git
                    </button>

                    <button onclick="closePaymentWhatsAppPopup()" style="background: rgba(51, 51, 68, 0.4); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">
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

function closePaymentWhatsAppPopup() {
    const popup = document.getElementById('whatsappPaymentPopup');
    if (popup) {
        popup.remove();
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

// User data helper function
function getUserData() {
    try {
        const storedUser = localStorage.getItem('trustreviewz_user');
        if (storedUser && storedUser !== 'null' && storedUser !== 'undefined') {
            try {
                const user = JSON.parse(storedUser);
                if (user && typeof user === 'object') {
                    return {
                        name: `${user.first_name || 'Kullanıcı'} ${user.last_name || ''}`.trim(),
                        email: user.email || 'user@example.com',
                        plan: user.plan || 'Pro Plan'
                    };
                }
            } catch (parseError) {
                console.error('User data parse hatası:', parseError);
                // Bozuk veriyi temizle
                localStorage.removeItem('trustreviewz_user');
            }
        }
    } catch (error) {
        console.error('❌ getUserData hatası:', error);
    }

    // Varsayılan değerler
    return {
        name: 'Kullanıcı',
        email: 'user@example.com',
        plan: 'Pro Plan'
    };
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

// Admin sync fonksiyonu - missing implementation fixed
async function syncOrderToAdmin(orderData) {
    try {
        console.log('🔄 Sipariş admin paneline senkronize ediliyor:', orderData.id);

        // Admin orders storage'ı güncelle
        const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

        // Sipariş zaten var mı kontrol et
        const existingOrderIndex = adminOrders.findIndex(order => order.id === orderData.id);

        if (existingOrderIndex !== -1) {
            // Mevcut siparişi güncelle
            adminOrders[existingOrderIndex] = { ...adminOrders[existingOrderIndex], ...orderData };
        } else {
            // Yeni sipariş ekle
            adminOrders.unshift(orderData);
        }

        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));

        // Admin paneline sinyal gönder
        const syncSignal = {
            action: 'order-created',
            order: orderData,
            timestamp: Date.now()
        };
        localStorage.setItem('admin-order-sync', JSON.stringify(syncSignal));

        console.log('✅ Sipariş admin paneline senkronize edildi');

    } catch (error) {
        console.error('❌ Admin senkronizasyon hatası:', error);
    }
}

// Dashboard için progress güncelleme fonksiyonu
function updateOrderProgressInDashboard(orderId, progress, status) {
    console.log(`📊 Dashboard'da sipariş ${orderId} güncelleniyor: ${progress}%`);

    // Local storage'daki user orders'ı güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const orderIndex = userOrders.findIndex(order => order.id == orderId);

    if (orderIndex !== -1) {
        userOrders[orderIndex].progress = progress;
        userOrders[orderIndex].status = status;
        userOrders[orderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));

        // Eğer orders bölümü görünürse UI'yi güncelle
        if (currentSection === 'orders') {
            updateOrdersDisplay();
        }

        // Dashboard stats'ı güncelle
        updateDashboardStats();

        console.log(`✅ Dashboard sipariş ${orderId} güncellendi`);
    }
}

// Admin ile senkronizasyon fonksiyonu
async function syncWithAdmin() {
    try {
        console.log('🔗 Admin panel senkronizasyonu başlıyor...');

        // API'den güncel verileri al
        const response = await fetch('/api/orders');
        if (response.ok) {
            const data = await response.json();
            console.log('📦 API\'den güncel sipariş verileri alındı:', data.orders?.length || 0);

            // Local storage ile senkronize et
            if (data.orders && data.orders.length > 0) {
                const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                let hasUpdates = false;

                data.orders.forEach(apiOrder => {
                    const localOrderIndex = userOrders.findIndex(order => order.id == apiOrder.id);
                    if (localOrderIndex !== -1) {
                        // Mevcut siparişi güncelle
                        const localOrder = userOrders[localOrderIndex];
                        if (localOrder.progress !== apiOrder.progress || localOrder.status !== apiOrder.status) {
                            userOrders[localOrderIndex] = { ...localOrder, ...apiOrder };
                            hasUpdates = true;
                            console.log(`📈 Sipariş ${apiOrder.id} senkronize edildi`);
                        }
                    }
                });

                if (hasUpdates) {
                    localStorage.setItem('userOrders', JSON.stringify(userOrders));
                    updateOrdersDisplay();
                    updateDashboardStats();
                    console.log('✅ Dashboard verileri güncellendi');
                }
            }
        }
    } catch (error) {
        console.error('❌ Senkronizasyon hatası:', error);
    }
}

// Order güncellemelerini dinleme
function listenForOrderUpdates() {
    // Custom event listener for real-time updates
    document.addEventListener('orderProgressUpdate', function(event) {
        const { orderId, progress, status } = event.detail;
        updateOrderProgressInDashboard(orderId, progress, status);
    });

    console.log('👂 Sipariş güncellemeleri dinleniyor');
}

// Debug modu toggle fonksiyonu
function toggleDashboardDebug() {
    const currentMode = localStorage.getItem('dashboard-debug') === 'true';
    localStorage.setItem('dashboard-debug', !currentMode);
    console.log(`🧪 Dashboard debug modu: ${!currentMode ? 'AÇIK' : 'KAPALI'}`);
    location.reload();
}

// Test fonksiyonu - manuel senkronizasyon testi
function testDashboardSync() {
    console.log('🧪 Dashboard senkronizasyon testi başlatılıyor...');

    // Test data
    const testOrder = {
        orderId: 'test_' + Date.now(),
        progress: Math.floor(Math.random() * 100),
        status: 'processing'
    };

    // Progress güncellemesi simüle et
    localStorage.setItem('admin-progress-update', JSON.stringify({
        action: 'progress-update',
        ...testOrder,
        timestamp: Date.now()
    }));

    console.log('✅ Test senkronizasyon sinyali gönderildi:', testOrder);
}

// Global olarak erişilebilir test fonksiyonları
window.testDashboardSync = testDashboardSync;
window.toggleDashboardDebug = toggleDashboardDebug;

// Custom event listener'lar ekle
    document.addEventListener('orderProgressUpdated', function(event) {
        const { orderId, progress, status } = event.detail;
        console.log(`🔄 Order progress event alındı: ${orderId} -> ${progress}%`);

        if (currentSection === 'orders') {
            updateSingleOrderProgressUI(orderId, progress, status);
        }

        // Progress tamamlandıysa notification göster
        if (progress >= 100) {
            addNotification('success', 'Sipariş Tamamlandı!', 
                `Sipariş #${orderId} başarıyla tamamlandı! 🎉`);
        }
    });

    document.addEventListener('orderStatusChanged', function(event) {
        const { orderId, newStatus } = event.detail;
        console.log(`📊 Order status event alındı: ${orderId} -> ${newStatus}`);

        if (currentSection === 'orders') {
            updateOrdersDisplay();
        }
    });

    console.log('✅ Dashboard başarıyla yüklendi!');

// Sipariş detayları modal fonksiyonu - İyileştirilmiş versiyon
function viewOrderDetails(orderId) {
    console.log('🔍 Sipariş detayı görüntüleniyor:', orderId);

    // Hem userOrders hem de backend'den veri çek
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const allOrders = [...userOrders, ...adminOrders];

    console.log('📦 Toplam sipariş sayısı:', allOrders.length);

    // Daha esnek ID karşılaştırması
    const order = allOrders.find(o => 
        o.id === orderId || 
        o.id?.toString() === orderId?.toString() ||
        String(o.id) === String(orderId)
    );

    console.log('🎯 Bulunan sipariş:', order);

    if (!order) {
        console.error('❌ Sipariş bulunamadı:', orderId);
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
                                    ${order.progress >= 100 ? '🎉 Sipariş tamamlandı! Tüm yorumlar gönderildi.' :
                                      order.progress >= 90 ? '🔄 Son yorumlar gönderiliyor...' :
                                      order.progress >= 75 ? '📝 Yorumların çoğu tamamlandı, devam ediyor...' :
                                      order.progress >= 50 ? '⚡ Yorumlar aktif olarak gönderiliyor...' :
                                      order.progress >= 25 ? '🚀 İşlem başladı! Yorumlar hazırlanıyor...' :
                                      order.progress >= 10 ? '📋 Sipariş analiz ediliyor ve hazırlanıyor...' :
                                      '📝 Sipariş alındı, işleme alınacak...'}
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
                            const commentCount = parseInt(order.commentCount || order.comment_count || 0);
                            console.log(`📝 Dashboard detaylarında ${commentCount} yorum için kart oluşturuluyor`);
                            console.log('📋 Sipariş objesi:', order);

                            if (commentCount === 0) {
                                return `
                                <div class="detail-section">
                                    <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                        <i class="fas fa-comments"></i> Yorum Bilgileri
                                    </h4>
                                    <div style="text-align: center; padding: 2rem; background: rgba(255, 255, 255, 0.02); border-radius: 8px;">
                                        <i class="fas fa-info-circle" style="font-size: 2rem; color: var(--text-secondary); margin-bottom: 1rem;"></i>
                                        <p style="color: var(--text-secondary);">Bu sipariş için yorum bilgisi bulunmuyor.</p>
                                    </div>
                                </div>
                                `;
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

                                console.log(`🔍 Yorum ${i} detayı:`, commentDetail);

                                const orderNumber = commentDetail?.order_number || commentDetail?.orderNumber || commentDetail?.manual_order_number || null;
                                const trackingNumber = commentDetail?.tracking_number || commentDetail?.trackingNumber || commentDetail?.shipping_tracking_number || null;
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
                                            <span style="color: var(--primary-color); font-family: monospace; font-weight: 700;">${orderNumber}</span>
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
                                        <i class="fas fa-hourglass-half" style="font-size: 1.5rem; color: var(--text-secondary); margin-bottom: 0.5rem;"></i>
                                        <p style="color: var(--text-secondary); margin: 0; font-size: 0.9rem;">Sipariş bilgileri hazırlanıyor</p>
                                        <small style="color: var(--text-secondary); opacity: 0.7;">Order No ve Kargo Takip numaranız en kısa sürede eklenecektir</small>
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
                                        <small><strong>Bilgi:</strong> Siparişiniz işleme alındıktan sonra her yorum için ayrı Order No ve Kargo Takip numarası atanacaktır.</small>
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

// Tek bir siparişin UI'sini güncelleme fonksiyonu
function updateSingleOrderProgressUI(orderId, progress, status) {
    const orderCard = document.querySelector(`[data-order-id="${orderId}"]`);
    if (!orderCard) {
        console.log(`⚠️ Order card bulunamadı: ${orderId}`);
        return;
    }

    try {
        // Progress bar güncelle
        const progressFill = orderCard.querySelector('.progress-fill');
        const progressText = orderCard.querySelector('.progress-info span:last-child');

        if (progressFill) {
            progressFill.style.width = `${progress}%`;
            progressFill.style.transition = 'width 0.8s ease-in-out';
        }

        if (progressText) {
            progressText.textContent = `${progress}%`;
        }

        // Status badge güncelle
        const statusBadge = orderCard.querySelector('.order-status');
        if (statusBadge) {
            statusBadge.textContent = getStatusText(status);
            statusBadge.className = `order-status ${getStatusClass(status)}`;
        }

        // Visual feedback ekle
        if (progress >= 100) {
            orderCard.style.borderColor = '#28a745';
            orderCard.style.boxShadow = '0 0 20px rgba(40, 167, 69, 0.3)';

            setTimeout(() => {
                orderCard.style.borderColor = '';
                orderCard.style.boxShadow = '';
            }, 3000);
        }

        console.log(`✨ UI güncellendi: ${orderId} -> ${progress}% (${status})`);

    } catch (error) {
        console.error('❌ UI güncelleme hatası:', error);
    }
}


// Progress güncelleme helper - İyileştirilmiş versiyon
function updateOrderProgressInStorage(orderId, progress) {
    const status = progress >= 100 ? 'completed' : 'processing';
    console.log(`📊 Progress güncelleniyor: ${orderId} -> ${progress}% (${status})`);

    try {
        // User orders güncelle
        const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        const userOrderIndex = userOrders.findIndex(order => 
            order.id == orderId || String(order.id) === String(orderId)
        );

        if (userOrderIndex !== -1) {
            userOrders[userOrderIndex].progress = progress;
            userOrders[userOrderIndex].status = status;
            userOrders[userOrderIndex].updated_at = new Date().toISOString();
            localStorage.setItem('userOrders', JSON.stringify(userOrders));
            console.log(`✅ User order ${orderId} güncellendi`);
        }

        // Admin orders güncelle
        const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
        const adminOrderIndex = adminOrders.findIndex(order => 
            order.id == orderId || String(order.id) === String(orderId)
        );

        if (adminOrderIndex !== -1) {
            adminOrders[adminOrderIndex].progress = progress;
            adminOrders[adminOrderIndex].status = status;
            adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
            localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
            console.log(`✅ Admin order ${orderId} güncellendi`);
        }

        // Dashboard'a senkronizasyon sinyali gönder
        const syncSignal = {
            action: 'progress-updated',
            orderId: orderId,
            progress: progress,
            status: status,
            timestamp: Date.now()
        };
        localStorage.setItem('order-sync-signal', JSON.stringify(syncSignal));

        // Custom event dispatch et
        document.dispatchEvent(new CustomEvent('orderProgressUpdated', {
            detail: { orderId, progress, status }
        }));

    } catch (error) {
        console.error('❌ Progress güncelleme hatası:', error);
        showAlert('Progress güncellenirken hata oluştu', 'error');
    }
}

// Enhanced real-time event listeners
    window.addEventListener('storage', function(e) {
        if (e.key === 'trustreviewz-users' || e.key === 'registered-users' || e.key === 'admin-user-sync' || e.key === 'admin-notification') {
            console.log('📊 Kullanıcı verilerinde değişiklik tespit edildi, güncelleniyor...', e.key);
        }

        // Gelişmiş sipariş senkronizasyonu
        if (e.key === 'userOrders' || e.key === 'admin-orders' || e.key === 'admin-order-sync' || e.key === 'order-sync-signal') {
            console.log('📦 Sipariş verilerinde değişiklik tespit edildi, güncelleniyor...', e.key);

            if (e.key === 'admin-order-sync') {
                try {
                    const syncData = JSON.parse(e.newValue || '{}');
                    if (syncData.action === 'order-created') {
                        console.log('🎉 Yeni sipariş bildirimi alındı:', syncData.order);
                        showAlert(`Yeni sipariş alındı: ${syncData.order.id}`, 'success');

                        addNotification('success', 'Yeni Sipariş', 
                            `${syncData.order.platform?.toUpperCase()} platformu için sipariş oluşturuldu.`);
                    }
                } catch (error) {
                    console.error('Order sync parse error:', error);
                }
            }

            if (e.key === 'order-sync-signal') {
                try {
                    const syncData = JSON.parse(e.newValue || '{}');
                    if (syncData.action === 'progress-updated') {
                        console.log(`📈 Progress sinyali alındı: ${syncData.orderId} -> ${syncData.progress}%`);

                        // UI'yi hemen güncelle (sadece gerekli olan kısım)
                        if (currentSection === 'orders') {
                            updateSingleOrderProgressUI(syncData.orderId, syncData.progress, syncData.status);
                        }

                        // Dashboard stats'ı güncelle
                        updateSpentBudget();
                    }
                } catch (error) {
                    console.error('Order sync signal parse error:', error);
                }
            }

            // Debounced güncelleme (çok fazla güncellemeyi önle)
            clearTimeout(window.orderUpdateTimeout);
            window.orderUpdateTimeout = setTimeout(() => {
                updateOrdersDisplay();
                updateDashboardStats();
            }, 500);
        }
    });

// Admin senkronizasyon başlangıç fonksiyonu
function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    // Listen for storage changes to update user data in real-time
    window.addEventListener('storage', function(e) {
        if (e.key === 'trustreviewz-users' || e.key === 'registered-users' || e.key === 'admin-user-sync' || e.key === 'admin-notification') {
            console.log('📊 Kullanıcı verilerinde değişiklik tespit edildi, güncelleniyor...', e.key);
        }

        // Gelişmiş sipariş senkronizasyonu
        if (e.key === 'userOrders' || e.key === 'admin-orders' || e.key === 'admin-order-sync' || e.key === 'order-sync-signal') {
            console.log('📦 Sipariş verilerinde değişiklik tespit edildi, güncelleniyor...', e.key);

            if (e.key === 'admin-order-sync') {
                try {
                    const syncData = JSON.parse(e.newValue || '{}');
                    if (syncData.action === 'order-created') {
                        console.log('🎉 Yeni sipariş bildirimi alındı:', syncData.order);
                        showAlert(`Yeni sipariş alındı: ${syncData.order.id}`, 'success');

                        addNotification('success', 'Yeni Sipariş', 
                            `${syncData.order.platform?.toUpperCase()} platformu için sipariş oluşturuldu.`);
                    }
                } catch (error) {
                    console.error('Order sync parse error:', error);
                }
            }

            if (e.key === 'order-sync-signal') {
                try {
                    const syncData = JSON.parse(e.newValue || '{}');
                    if (syncData.action === 'progress-updated') {
                        console.log(`📈 Progress sinyali alındı: ${syncData.orderId} -> ${syncData.progress}%`);

                        // UI'yi hemen güncelle (sadece gerekli olan kısım)
                        if (currentSection === 'orders') {
                            updateSingleOrderProgressUI(syncData.orderId, syncData.progress, syncData.status);
                        }

                        // Dashboard stats'ı güncelle
                        updateSpentBudget();
                    }
                } catch (error) {
                    console.error('Order sync signal parse error:', error);
                }
            }

            // Debounced güncelleme (çok fazla güncellemeyi önle)
            clearTimeout(window.orderUpdateTimeout);
            window.orderUpdateTimeout = setTimeout(() => {
                updateOrdersDisplay();
                updateDashboardStats();
            }, 500);
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}

// Logout function
function logout() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        localStorage.removeItem('trustreviewz_token');
        localStorage.removeItem('trustreviewz_user');
        showAlert('Başarıyla çıkış yaptınız!', 'success');

        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1000);
    }
}

// Support functions
function startLiveChat() {
    console.log('🎯 Canlı destek başlatılıyor...');
    const chatWidget = document.getElementById('liveChatWidget');
    if (chatWidget) {
        chatWidget.style.display = 'block';
        toggleChat();
    }
}

function openNewTicket() {
    console.log('🎫 Yeni ticket modal açılıyor...');
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function openFAQ() {
    console.log('❓ FAQ bölümü açılıyor...');
    const faqSection = document.getElementById('faqSection');
    if (faqSection) {
        faqSection.style.display = 'block';
        faqSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function openVideoGuides() {
    console.log('📹 Video rehberler açılıyor...');
    showAlert('Video rehberler yakında eklenecek!', 'info');
}

function openWhatsApp() {
    console.log('📱 WhatsApp destek açılıyor...');
    const phoneNumber = '+905555555555'; // Replace with actual number
    const message = encodeURIComponent('Merhaba, TrustReviewz hakkında destek almak istiyorum.');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

function closeSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function submitSupportRequest() {
    const subject = document.getElementById('supportSubject')?.value;
    const category = document.getElementById('supportCategory')?.value;
    const priority = document.getElementById('supportPriority')?.value;
    const message = document.getElementById('supportMessage')?.value;

    if (!subject || !category || !message) {
        showAlert('Lütfen tüm alanları doldurun!', 'error');
        return;
    }

    // Save to localStorage for now
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const newTicket = {
        id: Date.now(),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        createdAt: new Date().toISOString()
    };

    tickets.unshift(newTicket);
    localStorage.setItem('supportTickets', JSON.stringify(tickets));

    showAlert('Destek talebiniz başarıyla oluşturuldu!', 'success');
    closeSupportModal();
    loadSupportData();
}

function toggleFAQ(element) {
    const faqItem = element.closest('.faq-item');
    const answer = faqItem.querySelector('.faq-answer');
    const icon = element.querySelector('i');

    if (answer.style.display === 'block') {
        answer.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
        faqItem.classList.remove('active');
    } else {
        // Close all other FAQs
        document.querySelectorAll('.faq-item').forEach(item => {
            item.querySelector('.faq-answer').style.display = 'none';
            item.querySelector('i').className = 'fas fa-chevron-down';
            item.classList.remove('active');
        });

        answer.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
        faqItem.classList.add('active');
    }
}

// Chat functions
function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    const chatButton = document.querySelector('.chat-button');

    if (chatWindow.style.display === 'block') {
        chatWindow.style.display = 'none';
        chatButton.innerHTML = '<i class="fas fa-comments"></i>';
    } else {
        chatWindow.style.display = 'block';
        chatButton.innerHTML = '<i class="fas fa-times"></i>';
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) return;

    const chatMessages = document.getElementById('chatMessages');

    // Add user message
    const userMessage = document.createElement('div');
    userMessage.className = 'chat-message user';
    userMessage.textContent = message;
    chatMessages.appendChild(userMessage);

    chatInput.value = '';

    // Simulate support response
    setTimeout(() => {
        const supportMessage = document.createElement('div');
        supportMessage.className = 'chat-message support';
        supportMessage.textContent = 'Mesajınızı aldık, en kısa sürede yanıtlayacağız. Size nasıl yardımcı olabilirim?';
        chatMessages.appendChild(supportMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Profile functions
function loadProfileData() {
    console.log('👤 Profil verileri yükleniyor...');

    const userData = getUserData();
    if (userData) {
        // Update profile display
        const userNameElements = document.querySelectorAll('.user-name');
        const userEmailElements = document.querySelectorAll('.profile-email');

        userNameElements.forEach(el => {
            if (el) el.textContent = userData.name || 'Kullanıcı';
        });

        userEmailElements.forEach(el => {
            if (el) el.textContent = userData.email || 'email@domain.com';
        });
    }
}

// Support data loading
function loadSupportData() {
    console.log('🆘 Destek verileri yükleniyor...');

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticketsContainer = document.querySelector('.tickets-container');

    if (tickets.length === 0) {
        if (ticketsContainer) {
            ticketsContainer.innerHTML = `
                <div class="empty-tickets">
                    <div class="empty-icon">
                        <i class="fas fa-ticket-alt"></i>
                    </div>
                    <h3>Henüz destek talebiniz yok</h3>
                    <p>Bir sorunuz olduğunda buradan bizimle iletişime geçebilirsiniz.</p>
                </div>
            `;
        }
        return;
    }

    let ticketsHTML = '';
    tickets.forEach(ticket => {
        const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR');
        const statusClass = ticket.status === 'open' ? 'active' : 'closed';

        ticketsHTML += `
            <div class="ticket-card">
                <div class="ticket-header">
                    <h4>Ticket #${ticket.id}</h4>
                    <span class="status-badge ${statusClass}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                </div>
                <div class="ticket-content">
                    <h5>${ticket.subject}</h5>
                    <p class="ticket-category">${ticket.category} - ${ticket.priority} öncelik</p>
                    <p class="ticket-message">${ticket.message.substring(0, 100)}...</p>
                    <p class="ticket-date">${createdDate}</p>
                </div>
                <div class="ticket-actions">
                    <button class="btn btn-outline btn-small" onclick="viewTicketDetails('${ticket.id}')">
                        Görüntüle
                    </button>
                </div>
            </div>
        `;
    });

    if (ticketsContainer) {
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

function viewTicketDetails(ticketId) {
    console.log(`🔍 Ticket detayları görüntüleniyor, ID: ${ticketId}`);
    // This function is a placeholder and needs implementation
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

// Notification functions
function initializeNotifications() {
    console.log('🔔 Bildirimler başlatılıyor...');

    // Notification button click handler
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            toggleNotifications();
        });
    }

    // User menu click handler
    const userMenuBtn = document.querySelector('.user-menu-btn');
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', function() {
            toggleUserMenu();
        });
    }

    // Initial update of notification count
    updateNotificationCount();
}

function toggleNotifications() {
    console.log('🔔 Bildirimler toggle...');
    showAlert('Bildirimler yakında eklenecek!', 'info');
}

function toggleUserMenu() {
    console.log('👤 Kullanıcı menüsü toggle...');

    // Create user menu if not exists
    let userMenu = document.querySelector('.user-dropdown-menu');
    if (!userMenu) {
        userMenu = document.createElement('div');
        userMenu.className = 'user-dropdown-menu';
        userMenu.innerHTML = `
            <div class="user-menu-header">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <span class="user-name">Ahmet Yılmaz</span>
                    <span class="user-email">ahmet@example.com</span>
                </div>
            </div>
            <div class="user-menu-items">
                <a href="#profile" onclick="showSection('profile')" class="user-menu-item">
                    <i class="fas fa-user"></i>
                    <span>Profil</span>
                </a>
                <a href="#" onclick="showSection('orders')" class="user-menu-item">
                    <i class="fas fa-shopping-cart"></i>
                    <span>Siparişlerim</span>
                </a>
                <a href="#" onclick="showSection('support')" class="user-menu-item">
                    <i class="fas fa-headset"></i>
                    <span>Destek</span>
                </a>
                <div class="user-menu-divider"></div>
                <a href="#" onclick="logout()" class="user-menu-item">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Çıkış Yap</span>
                </a>
            </div>
        `;

        const userMenuContainer = document.querySelector('.user-menu');
        if (userMenuContainer) {
            userMenuContainer.appendChild(userMenu);
        }
    }

    // Toggle menu visibility
    if (userMenu.style.display === 'block') {
        userMenu.style.display = 'none';
    } else {
        userMenu.style.display = 'block';
    }
}

// WhatsApp payment popup
function showPaymentWhatsAppPopup(order, totalPrice) {
    console.log('💰 WhatsApp ödeme popup gösteriliyor...', order);

    const modalHTML = `
        <div class="payment-modal-overlay" id="paymentModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="payment-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); width: 90%; max-width: 500px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); animation: slideUp 0.3s ease;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); text-align: center; background: rgba(255, 107, 53, 0.05);">
                    <div style="width: 80px; height: 80px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; font-size: 2rem; color: white;">
                        <i class="fab fa-whatsapp"></i>
                    </div>
                    <h3 style="color: var(--text-primary); margin: 0 0 0.5rem 0;">Ödeme Tamamla</h3>
                    <p style="color: var(--text-secondary); margin: 0;">WhatsApp üzerinden ödemenizi tamamlayın</p>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-summary" style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-receipt"></i> Sipariş Özeti
                        </h4>
                        <div style="display: grid; gap: 0.5rem;">
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Sipariş ID:</span>
                                <span style="color: var(--text-primary); font-family: monospace;">#${order.id}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Platform:</span>
                                <span style="color: var(--text-primary); text-transform: uppercase;">${order.platform}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Yorum Sayısı:</span>
                                <span style="color: var(--text-primary);">${order.commentCount} adet</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Rating:</span>
                                <span style="color: var(--text-primary);">${'★'.repeat(order.rating)} (${order.rating}/5)</span>
                            </div>
                            <hr style="border: none; border-top: 1px solid var(--border-color); margin: 0.75rem 0;">
                            <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 700;">
                                <span style="color: var(--text-primary);">Toplam Tutar:</span>
                                <span style="color: var(--primary-color);">$${totalPrice}</span>
                            </div>
                        </div>
                    </div>

                    <div class="payment-info" style="background: rgba(40, 167, 69, 0.1); border: 1px solid rgba(40, 167, 69, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: #28a745; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-info-circle"></i> Ödeme Bilgileri
                        </h4>
                        <ul style="color: var(--text-secondary); margin: 0; padding-left: 1.5rem; line-height: 1.6;">
                            <li>WhatsApp'tan mesaj gönderdikten sonra ödeme bilgileri paylaşılacak</li>
                            <li>Ödeme onaylandıktan sonra sipariş işleme alınır</li>
                            <li>İlerleme durumunu dashboard'tan takip edebilirsiniz</li>
                            <li>Tüm yorumlar ${order.delivery === '24h' ? '24 saat' : '1-7 gün'} içinde teslim edilir</li>
                        </ul>
                    </div>

                    <div class="payment-actions" style="display: grid; gap: 1rem;">
                        <button onclick="sendWhatsAppPayment('${order.id}', '${totalPrice}')" style="background: #25D366; color: white; border: none; border-radius: 12px; padding: 1rem; font-size: 1.1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease;">
                            <i class="fab fa-whatsapp" style="font-size: 1.3rem;"></i>
                            WhatsApp ile Ödeme Yap
                        </button>
                        <button onclick="closePaymentModal()" style="background: transparent; color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 0.75rem; cursor: pointer; transition: all 0.3s ease;">
                            Daha Sonra Öde
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function sendWhatsAppPayment(orderId, totalPrice) {
    console.log('📱 WhatsApp ödeme gönderiliyor:', orderId, totalPrice);

    const phoneNumber = '+905555555555'; // Replace with actual WhatsApp number
    const message = encodeURIComponent(`
🛒 *TrustReviewz Sipariş Ödemesi*

📋 *Sipariş Detayları:*
• Sipariş ID: #${orderId}
• Tutar: $${totalPrice}
• Tarih: ${new Date().toLocaleDateString('tr-TR')}

💳 *Ödeme yapmak istiyorum*

Bu siparişim için ödeme yapmak istiyorum. Ödeme bilgilerini gönderebilir misiniz?

Teşekkürler! 🙏
    `);

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');

    // Close modal after sending
    setTimeout(() => {
        closePaymentModal();
        showAlert('WhatsApp\'a yönlendirildiniz. Ödeme bilgileri için mesajınızı gönderin! 📱', 'success');
    }, 1000);
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

// Admin sync initialization
function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    // Listen for admin updates
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            console.log('📊 Progress güncellemesi alındı...');
            updateOrdersDisplay();
        }

        if (e.key === 'admin-order-sync') {
            console.log('📦 Sipariş senkronizasyonu alındı...');
            updateOrdersDisplay();
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}

// Support functions
function startLiveChat() {
    console.log('🎯 Canlı destek başlatılıyor...');
    const chatWidget = document.getElementById('liveChatWidget');
    if (chatWidget) {
        chatWidget.style.display = 'block';
        toggleChat();
    }
}

function openNewTicket() {
    console.log('🎫 Yeni ticket modal açılıyor...');
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function openFAQ() {
    console.log('❓ FAQ bölümü açılıyor...');
    const faqSection = document.getElementById('faqSection');
    if (faqSection) {
        faqSection.style.display = 'block';
        faqSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function openVideoGuides() {
    console.log('📹 Video rehberler açılıyor...');
    showAlert('Video rehberler yakında eklenecek!', 'info');
}

function openWhatsApp() {
    console.log('📱 WhatsApp destek açılıyor...');
    const phoneNumber = '+905555555555'; // Replace with actual number
    const message = encodeURIComponent('Merhaba, TrustReviewz hakkında destek almak istiyorum.');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

function closeSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function submitSupportRequest() {
    const subject = document.getElementById('supportSubject')?.value;
    const category = document.getElementById('supportCategory')?.value;
    const priority = document.getElementById('supportPriority')?.value;
    const message = document.getElementById('supportMessage')?.value;

    if (!subject || !category || !message) {
        showAlert('Lütfen tüm alanları doldurun!', 'error');
        return;
    }

    // Save to localStorage for now
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const newTicket = {
        id: Date.now(),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        createdAt: new Date().toISOString()
    };

    tickets.unshift(newTicket);
    localStorage.setItem('supportTickets', JSON.stringify(tickets));

    showAlert('Destek talebiniz başarıyla oluşturuldu!', 'success');
    closeSupportModal();
    loadSupportData();
}

function toggleFAQ(element) {
    const faqItem = element.closest('.faq-item');
    const answer = faqItem.querySelector('.faq-answer');
    const icon = element.querySelector('i');

    if (answer.style.display === 'block') {
        answer.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
        faqItem.classList.remove('active');
    } else {
        // Close all other FAQs
        document.querySelectorAll('.faq-item').forEach(item => {
            item.querySelector('.faq-answer').style.display = 'none';
            item.querySelector('i').className = 'fas fa-chevron-down';
            item.classList.remove('active');
        });

        answer.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
        faqItem.classList.add('active');
    }
}

// Chat functions
function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    const chatButton = document.querySelector('.chat-button');

    if (chatWindow.style.display === 'block') {
        chatWindow.style.display = 'none';
        chatButton.innerHTML = '<i class="fas fa-comments"></i>';
    } else {
        chatWindow.style.display = 'block';
        chatButton.innerHTML = '<i class="fas fa-times"></i>';
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) return;

    const chatMessages = document.getElementById('chatMessages');

    // Add user message
    const userMessage = document.createElement('div');
    userMessage.className = 'chat-message user';
    userMessage.textContent = message;
    chatMessages.appendChild(userMessage);

    chatInput.value = '';

    // Simulate support response
    setTimeout(() => {
        const supportMessage = document.createElement('div');
        supportMessage.className = 'chat-message support';
        supportMessage.textContent = 'Mesajınızı aldık, en kısa sürede yanıtlayacağız. Size nasıl yardımcı olabilirim?';
        chatMessages.appendChild(supportMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Profile functions
function loadProfileData() {
    console.log('👤 Profil verileri yükleniyor...');

    const userData = getUserData();
    if (userData) {
        // Update profile display
        const userNameElements = document.querySelectorAll('.user-name');
        const userEmailElements = document.querySelectorAll('.profile-email');

        userNameElements.forEach(el => {
            if (el) el.textContent = userData.name || 'Kullanıcı';
        });

        userEmailElements.forEach(el => {
            if (el) el.textContent = userData.email || 'email@domain.com';
        });
    }
}

// Support data loading
function loadSupportData() {
    console.log('🆘 Destek verileri yükleniyor...');

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticketsContainer = document.querySelector('.tickets-container');

    if (tickets.length === 0) {
        if (ticketsContainer) {
            ticketsContainer.innerHTML = `
                <div class="empty-tickets">
                    <div class="empty-icon">
                        <i class="fas fa-ticket-alt"></i>
                    </div>
                    <h3>Henüz destek talebiniz yok</h3>
                    <p>Bir sorunuz olduğunda buradan bizimle iletişime geçebilirsiniz.</p>
                </div>
            `;
        }
        return;
    }

    let ticketsHTML = '';
    tickets.forEach(ticket => {
        const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR');
        const statusClass = ticket.status === 'open' ? 'active' : 'closed';

        ticketsHTML += `
            <div class="ticket-card">
                <div class="ticket-header">
                    <h4>Ticket #${ticket.id}</h4>
                    <span class="status-badge ${statusClass}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                </div>
                <div class="ticket-content">
                    <h5>${ticket.subject}</h5>
                    <p class="ticket-category">${ticket.category} - ${ticket.priority} öncelik</p>
                    <p class="ticket-message">${ticket.message.substring(0, 100)}...</p>
                    <p class="ticket-date">${createdDate}</p>
                </div>
                <div class="ticket-actions">
                    <button class="btn btn-outline btn-small" onclick="viewTicketDetails('${ticket.id}')">
                        Görüntüle
                    </button>
                </div>
            </div>
        `;
    });

    if (ticketsContainer) {
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

function viewTicketDetails(ticketId) {
    console.log(`🔍 Ticket detayları görüntüleniyor, ID: ${ticketId}`);
    // This function is a placeholder and needs implementation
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

// Notification functions
function initializeNotifications() {
    console.log('🔔 Bildirimler başlatılıyor...');

    // Notification button click handler
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            toggleNotifications();
        });
    }

    // User menu click handler
    const userMenuBtn = document.querySelector('.user-menu-btn');
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', function() {
            toggleUserMenu();
        });
    }

    // Initial update of notification count
    updateNotificationCount();
}

function toggleNotifications() {
    console.log('🔔 Bildirimler toggle...');
    showAlert('Bildirimler yakında eklenecek!', 'info');
}

function toggleUserMenu() {
    console.log('👤 Kullanıcı menüsü toggle...');

    // Create user menu if not exists
    let userMenu = document.querySelector('.user-dropdown-menu');
    if (!userMenu) {
        userMenu = document.createElement('div');
        userMenu.className = 'user-dropdown-menu';
        userMenu.innerHTML = `
            <div class="user-menu-header">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <span class="user-name">Ahmet Yılmaz</span>
                    <span class="user-email">ahmet@example.com</span>
                </div>
            </div>
            <div class="user-menu-items">
                <a href="#profile" onclick="showSection('profile')" class="user-menu-item">
                    <i class="fas fa-user"></i>
                    <span>Profil</span>
                </a>
                <a href="#" onclick="showSection('orders')" class="user-menu-item">
                    <i class="fas fa-shopping-cart"></i>
                    <span>Siparişlerim</span>
                </a>
                <a href="#" onclick="showSection('support')" class="user-menu-item">
                    <i class="fas fa-headset"></i>
                    <span>Destek</span>
                </a>
                <div class="user-menu-divider"></div>
                <a href="#" onclick="logout()" class="user-menu-item">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Çıkış Yap</span>
                </a>
            </div>
        `;

        const userMenuContainer = document.querySelector('.user-menu');
        if (userMenuContainer) {
            userMenuContainer.appendChild(userMenu);
        }
    }

    // Toggle menu visibility
    if (userMenu.style.display === 'block') {
        userMenu.style.display = 'none';
    } else {
        userMenu.style.display = 'block';
    }
}

// WhatsApp payment popup
function showPaymentWhatsAppPopup(order, totalPrice) {
    console.log('💰 WhatsApp ödeme popup gösteriliyor...', order);

    const modalHTML = `
        <div class="payment-modal-overlay" id="paymentModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="payment-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); width: 90%; max-width: 500px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); animation: slideUp 0.3s ease;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); text-align: center; background: rgba(255, 107, 53, 0.05);">
                    <div style="width: 80px; height: 80px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; font-size: 2rem; color: white;">
                        <i class="fab fa-whatsapp"></i>
                    </div>
                    <h3 style="color: var(--text-primary); margin: 0 0 0.5rem 0;">Ödeme Tamamla</h3>
                    <p style="color: var(--text-secondary); margin: 0;">WhatsApp üzerinden ödemenizi tamamlayın</p>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-summary" style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-receipt"></i> Sipariş Özeti
                        </h4>
                        <div style="display: grid; gap: 0.5rem;">
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Sipariş ID:</span>
                                <span style="color: var(--text-primary); font-family: monospace;">#${order.id}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Platform:</span>
                                <span style="color: var(--text-primary); text-transform: uppercase;">${order.platform}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Yorum Sayısı:</span>
                                <span style="color: var(--text-primary);">${order.commentCount} adet</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Rating:</span>
                                <span style="color: var(--text-primary);">${'★'.repeat(order.rating)} (${order.rating}/5)</span>
                            </div>
                            <hr style="border: none; border-top: 1px solid var(--border-color); margin: 0.75rem 0;">
                            <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 700;">
                                <span style="color: var(--text-primary);">Toplam Tutar:</span>
                                <span style="color: var(--primary-color);">$${totalPrice}</span>
                            </div>
                        </div>
                    </div>

                    <div class="payment-info" style="background: rgba(40, 167, 69, 0.1); border: 1px solid rgba(40, 167, 69, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: #28a745; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-info-circle"></i> Ödeme Bilgileri
                        </h4>
                        <ul style="color: var(--text-secondary); margin: 0; padding-left: 1.5rem; line-height: 1.6;">
                            <li>WhatsApp'tan mesaj gönderdikten sonra ödeme bilgileri paylaşılacak</li>
                            <li>Ödeme onaylandıktan sonra sipariş işleme alınır</li>
                            <li>İlerleme durumunu dashboard'tan takip edebilirsiniz</li>
                            <li>Tüm yorumlar ${order.delivery === '24h' ? '24 saat' : '1-7 gün'} içinde teslim edilir</li>
                        </ul>
                    </div>

                    <div class="payment-actions" style="display: grid; gap: 1rem;">
                        <button onclick="sendWhatsAppPayment('${order.id}', '${totalPrice}')" style="background: #25D366; color: white; border: none; border-radius: 12px; padding: 1rem; font-size: 1.1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease;">
                            <i class="fab fa-whatsapp" style="font-size: 1.3rem;"></i>
                            WhatsApp ile Ödeme Yap
                        </button>
                        <button onclick="closePaymentModal()" style="background: transparent; color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 0.75rem; cursor: pointer; transition: all 0.3s ease;">
                            Daha Sonra Öde
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function sendWhatsAppPayment(orderId, totalPrice) {
    console.log('📱 WhatsApp ödeme gönderiliyor:', orderId, totalPrice);

    const phoneNumber = '+905555555555'; // Replace with actual WhatsApp number
    const message = encodeURIComponent(`
🛒 *TrustReviewz Sipariş Ödemesi*

📋 *Sipariş Detayları:*
• Sipariş ID: #${orderId}
• Tutar: $${totalPrice}
• Tarih: ${new Date().toLocaleDateString('tr-TR')}

💳 *Ödeme yapmak istiyorum*

Bu siparişim için ödeme yapmak istiyorum. Ödeme bilgilerini gönderebilir misiniz?

Teşekkürler! 🙏
    `);

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');

    // Close modal after sending
    setTimeout(() => {
        closePaymentModal();
        showAlert('WhatsApp\'a yönlendirildiniz. Ödeme bilgileri için mesajınızı gönderin! 📱', 'success');
    }, 1000);
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

// Admin sync initialization
function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    // Listen for admin updates
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            console.log('📊 Progress güncellemesi alındı...');
            updateOrdersDisplay();
        }

        if (e.key === 'admin-order-sync') {
            console.log('📦 Sipariş senkronizasyonu alındı...');
            updateOrdersDisplay();
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}

// Support functions
function startLiveChat() {
    console.log('🎯 Canlı destek başlatılıyor...');
    const chatWidget = document.getElementById('liveChatWidget');
    if (chatWidget) {
        chatWidget.style.display = 'block';
        toggleChat();
    }
}

function openNewTicket() {
    console.log('🎫 Yeni ticket modal açılıyor...');
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function openFAQ() {
    console.log('❓ FAQ bölümü açılıyor...');
    const faqSection = document.getElementById('faqSection');
    if (faqSection) {
        faqSection.style.display = 'block';
        faqSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function openVideoGuides() {
    console.log('📹 Video rehberler açılıyor...');
    showAlert('Video rehberler yakında eklenecek!', 'info');
}

function openWhatsApp() {
    console.log('📱 WhatsApp destek açılıyor...');
    const phoneNumber = '+905555555555'; // Replace with actual number
    const message = encodeURIComponent('Merhaba, TrustReviewz hakkında destek almak istiyorum.');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

function closeSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function submitSupportRequest() {
    const subject = document.getElementById('supportSubject')?.value;
    const category = document.getElementById('supportCategory')?.value;
    const priority = document.getElementById('supportPriority')?.value;
    const message = document.getElementById('supportMessage')?.value;

    if (!subject || !category || !message) {
        showAlert('Lütfen tüm alanları doldurun!', 'error');
        return;
    }

    // Save to localStorage for now
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const newTicket = {
        id: Date.now(),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        createdAt: new Date().toISOString()
    };

    tickets.unshift(newTicket);
    localStorage.setItem('supportTickets', JSON.stringify(tickets));

    showAlert('Destek talebiniz başarıyla oluşturuldu!', 'success');
    closeSupportModal();
    loadSupportData();
}

function toggleFAQ(element) {
    const faqItem = element.closest('.faq-item');
    const answer = faqItem.querySelector('.faq-answer');
    const icon = element.querySelector('i');

    if (answer.style.display === 'block') {
        answer.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
        faqItem.classList.remove('active');
    } else {
        // Close all other FAQs
        document.querySelectorAll('.faq-item').forEach(item => {
            item.querySelector('.faq-answer').style.display = 'none';
            item.querySelector('i').className = 'fas fa-chevron-down';
            item.classList.remove('active');
        });

        answer.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
        faqItem.classList.add('active');
    }
}

// Chat functions
function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    const chatButton = document.querySelector('.chat-button');

    if (chatWindow.style.display === 'block') {
        chatWindow.style.display = 'none';
        chatButton.innerHTML = '<i class="fas fa-comments"></i>';
    } else {
        chatWindow.style.display = 'block';
        chatButton.innerHTML = '<i class="fas fa-times"></i>';
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) return;

    const chatMessages = document.getElementById('chatMessages');

    // Add user message
    const userMessage = document.createElement('div');
    userMessage.className = 'chat-message user';
    userMessage.textContent = message;
    chatMessages.appendChild(userMessage);

    chatInput.value = '';

    // Simulate support response
    setTimeout(() => {
        const supportMessage = document.createElement('div');
        supportMessage.className = 'chat-message support';
        supportMessage.textContent = 'Mesajınızı aldık, en kısa sürede yanıtlayacağız. Size nasıl yardımcı olabilirim?';
        chatMessages.appendChild(supportMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Profile functions
function loadProfileData() {
    console.log('👤 Profil verileri yükleniyor...');

    const userData = getUserData();
    if (userData) {
        // Update profile display
        const userNameElements = document.querySelectorAll('.user-name');
        const userEmailElements = document.querySelectorAll('.profile-email');

        userNameElements.forEach(el => {
            if (el) el.textContent = userData.name || 'Kullanıcı';
        });

        userEmailElements.forEach(el => {
            if (el) el.textContent = userData.email || 'email@domain.com';
        });
    }
}

// Support data loading
function loadSupportData() {
    console.log('🆘 Destek verileri yükleniyor...');

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticketsContainer = document.querySelector('.tickets-container');

    if (tickets.length === 0) {
        if (ticketsContainer) {
            ticketsContainer.innerHTML = `
                <div class="empty-tickets">
                    <div class="empty-icon">
                        <i class="fas fa-ticket-alt"></i>
                    </div>
                    <h3>Henüz destek talebiniz yok</h3>
                    <p>Bir sorunuz olduğunda buradan bizimle iletişime geçebilirsiniz.</p>
                </div>
            `;
        }
        return;
    }

    let ticketsHTML = '';
    tickets.forEach(ticket => {
        const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR');
        const statusClass = ticket.status === 'open' ? 'active' : 'closed';

        ticketsHTML += `
            <div class="ticket-card">
                <div class="ticket-header">
                    <h4>Ticket #${ticket.id}</h4>
                    <span class="status-badge ${statusClass}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                </div>
                <div class="ticket-content">
                    <h5>${ticket.subject}</h5>
                    <p class="ticket-category">${ticket.category} - ${ticket.priority} öncelik</p>
                    <p class="ticket-message">${ticket.message.substring(0, 100)}...</p>
                    <p class="ticket-date">${createdDate}</p>
                </div>
                <div class="ticket-actions">
                    <button class="btn btn-outline btn-small" onclick="viewTicketDetails('${ticket.id}')">
                        Görüntüle
                    </button>
                </div>
            </div>
        `;
    });

    if (ticketsContainer) {
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

function viewTicketDetails(ticketId) {
    console.log(`🔍 Ticket detayları görüntüleniyor, ID: ${ticketId}`);
    // This function is a placeholder and needs implementation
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

// Notification functions
function initializeNotifications() {
    console.log('🔔 Bildirimler başlatılıyor...');

    // Notification button click handler
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            toggleNotifications();
        });
    }

    // User menu click handler
    const userMenuBtn = document.querySelector('.user-menu-btn');
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', function() {
            toggleUserMenu();
        });
    }

    // Initial update of notification count
    updateNotificationCount();
}

function toggleNotifications() {
    console.log('🔔 Bildirimler toggle...');
    showAlert('Bildirimler yakında eklenecek!', 'info');
}

function toggleUserMenu() {
    console.log('👤 Kullanıcı menüsü toggle...');

    // Create user menu if not exists
    let userMenu = document.querySelector('.user-dropdown-menu');
    if (!userMenu) {
        userMenu = document.createElement('div');
        userMenu.className = 'user-dropdown-menu';
        userMenu.innerHTML = `
            <div class="user-menu-header">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <span class="user-name">Ahmet Yılmaz</span>
                    <span class="user-email">ahmet@example.com</span>
                </div>
            </div>
            <div class="user-menu-items">
                <a href="#profile" onclick="showSection('profile')" class="user-menu-item">
                    <i class="fas fa-user"></i>
                    <span>Profil</span>
                </a>
                <a href="#" onclick="showSection('orders')" class="user-menu-item">
                    <i class="fas fa-shopping-cart"></i>
                    <span>Siparişlerim</span>
                </a>
                <a href="#" onclick="showSection('support')" class="user-menu-item">
                    <i class="fas fa-headset"></i>
                    <span>Destek</span>
                </a>
                <div class="user-menu-divider"></div>
                <a href="#" onclick="logout()" class="user-menu-item">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Çıkış Yap</span>
                </a>
            </div>
        `;

        const userMenuContainer = document.querySelector('.user-menu');
        if (userMenuContainer) {
            userMenuContainer.appendChild(userMenu);
        }
    }

    // Toggle menu visibility
    if (userMenu.style.display === 'block') {
        userMenu.style.display = 'none';
    } else {
        userMenu.style.display = 'block';
    }
}

// WhatsApp payment popup
function showPaymentWhatsAppPopup(order, totalPrice) {
    console.log('💰 WhatsApp ödeme popup gösteriliyor...', order);

    const modalHTML = `
        <div class="payment-modal-overlay" id="paymentModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="payment-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); width: 90%; max-width: 500px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); animation: slideUp 0.3s ease;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); text-align: center; background: rgba(255, 107, 53, 0.05);">
                    <div style="width: 80px; height: 80px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; font-size: 2rem; color: white;">
                        <i class="fab fa-whatsapp"></i>
                    </div>
                    <h3 style="color: var(--text-primary); margin: 0 0 0.5rem 0;">Ödeme Tamamla</h3>
                    <p style="color: var(--text-secondary); margin: 0;">WhatsApp üzerinden ödemenizi tamamlayın</p>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-summary" style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-receipt"></i> Sipariş Özeti
                        </h4>
                        <div style="display: grid; gap: 0.5rem;">
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Sipariş ID:</span>
                                <span style="color: var(--text-primary); font-family: monospace;">#${order.id}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Platform:</span>
                                <span style="color: var(--text-primary); text-transform: uppercase;">${order.platform}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Yorum Sayısı:</span>
                                <span style="color: var(--text-primary);">${order.commentCount} adet</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Rating:</span>
                                <span style="color: var(--text-primary);">${'★'.repeat(order.rating)} (${order.rating}/5)</span>
                            </div>
                            <hr style="border: none; border-top: 1px solid var(--border-color); margin: 0.75rem 0;">
                            <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 700;">
                                <span style="color: var(--text-primary);">Toplam Tutar:</span>
                                <span style="color: var(--primary-color);">$${totalPrice}</span>
                            </div>
                        </div>
                    </div>

                    <div class="payment-info" style="background: rgba(40, 167, 69, 0.1); border: 1px solid rgba(40, 167, 69, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: #28a745; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-info-circle"></i> Ödeme Bilgileri
                        </h4>
                        <ul style="color: var(--text-secondary); margin: 0; padding-left: 1.5rem; line-height: 1.6;">
                            <li>WhatsApp'tan mesaj gönderdikten sonra ödeme bilgileri paylaşılacak</li>
                            <li>Ödeme onaylandıktan sonra sipariş işleme alınır</li>
                            <li>İlerleme durumunu dashboard'tan takip edebilirsiniz</li>
                            <li>Tüm yorumlar ${order.delivery === '24h' ? '24 saat' : '1-7 gün'} içinde teslim edilir</li>
                        </ul>
                    </div>

                    <div class="payment-actions" style="display: grid; gap: 1rem;">
                        <button onclick="sendWhatsAppPayment('${order.id}', '${totalPrice}')" style="background: #25D366; color: white; border: none; border-radius: 12px; padding: 1rem; font-size: 1.1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease;">
                            <i class="fab fa-whatsapp" style="font-size: 1.3rem;"></i>
                            WhatsApp ile Ödeme Yap
                        </button>
                        <button onclick="closePaymentModal()" style="background: transparent; color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 0.75rem; cursor: pointer; transition: all 0.3s ease;">
                            Daha Sonra Öde
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function sendWhatsAppPayment(orderId, totalPrice) {
    console.log('📱 WhatsApp ödeme gönderiliyor:', orderId, totalPrice);

    const phoneNumber = '+905555555555'; // Replace with actual WhatsApp number
    const message = encodeURIComponent(`
🛒 *TrustReviewz Sipariş Ödemesi*

📋 *Sipariş Detayları:*
• Sipariş ID: #${orderId}
• Tutar: $${totalPrice}
• Tarih: ${new Date().toLocaleDateString('tr-TR')}

💳 *Ödeme yapmak istiyorum*

Bu siparişim için ödeme yapmak istiyorum. Ödeme bilgilerini gönderebilir misiniz?

Teşekkürler! 🙏
    `);

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');

    // Close modal after sending
    setTimeout(() => {
        closePaymentModal();
        showAlert('WhatsApp\'a yönlendirildiniz. Ödeme bilgileri için mesajınızı gönderin! 📱', 'success');
    }, 1000);
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

// Admin sync initialization
function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    // Listen for admin updates
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            console.log('📊 Progress güncellemesi alındı...');
            updateOrdersDisplay();
        }

        if (e.key === 'admin-order-sync') {
            console.log('📦 Sipariş senkronizasyonu alındı...');
            updateOrdersDisplay();
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}

// Support functions
function startLiveChat() {
    console.log('🎯 Canlı destek başlatılıyor...');
    const chatWidget = document.getElementById('liveChatWidget');
    if (chatWidget) {
        chatWidget.style.display = 'block';
        toggleChat();
    }
}

function openNewTicket() {
    console.log('🎫 Yeni ticket modal açılıyor...');
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function openFAQ() {
    console.log('❓ FAQ bölümü açılıyor...');
    const faqSection = document.getElementById('faqSection');
    if (faqSection) {
        faqSection.style.display = 'block';
        faqSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function openVideoGuides() {
    console.log('📹 Video rehberler açılıyor...');
    showAlert('Video rehberler yakında eklenecek!', 'info');
}

function openWhatsApp() {
    console.log('📱 WhatsApp destek açılıyor...');
    const phoneNumber = '+905555555555'; // Replace with actual number
    const message = encodeURIComponent('Merhaba, TrustReviewz hakkında destek almak istiyorum.');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

function closeSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function submitSupportRequest() {
    const subject = document.getElementById('supportSubject')?.value;
    const category = document.getElementById('supportCategory')?.value;
    const priority = document.getElementById('supportPriority')?.value;
    const message = document.getElementById('supportMessage')?.value;

    if (!subject || !category || !message) {
        showAlert('Lütfen tüm alanları doldurun!', 'error');
        return;
    }

    // Save to localStorage for now
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const newTicket = {
        id: Date.now(),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        createdAt: new Date().toISOString()
    };

    tickets.unshift(newTicket);
    localStorage.setItem('supportTickets', JSON.stringify(tickets));

    showAlert('Destek talebiniz başarıyla oluşturuldu!', 'success');
    closeSupportModal();
    loadSupportData();
}

function toggleFAQ(element) {
    const faqItem = element.closest('.faq-item');
    const answer = faqItem.querySelector('.faq-answer');
    const icon = element.querySelector('i');

    if (answer.style.display === 'block') {
        answer.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
        faqItem.classList.remove('active');
    } else {
        // Close all other FAQs
        document.querySelectorAll('.faq-item').forEach(item => {
            item.querySelector('.faq-answer').style.display = 'none';
            item.querySelector('i').className = 'fas fa-chevron-down';
            item.classList.remove('active');
        });

        answer.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
        faqItem.classList.add('active');
    }
}

// Chat functions
function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    const chatButton = document.querySelector('.chat-button');

    if (chatWindow.style.display === 'block') {
        chatWindow.style.display = 'none';
        chatButton.innerHTML = '<i class="fas fa-comments"></i>';
    } else {
        chatWindow.style.display = 'block';
        chatButton.innerHTML = '<i class="fas fa-times"></i>';
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) return;

    const chatMessages = document.getElementById('chatMessages');

    // Add user message
    const userMessage = document.createElement('div');
    userMessage.className = 'chat-message user';
    userMessage.textContent = message;
    chatMessages.appendChild(userMessage);

    chatInput.value = '';

    // Simulate support response
    setTimeout(() => {
        const supportMessage = document.createElement('div');
        supportMessage.className = 'chat-message support';
        supportMessage.textContent = 'Mesajınızı aldık, en kısa sürede yanıtlayacağız. Size nasıl yardımcı olabilirim?';
        chatMessages.appendChild(supportMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Profile functions
function loadProfileData() {
    console.log('👤 Profil verileri yükleniyor...');

    const userData = getUserData();
    if (userData) {
        // Update profile display
        const userNameElements = document.querySelectorAll('.user-name');
        const userEmailElements = document.querySelectorAll('.profile-email');

        userNameElements.forEach(el => {
            if (el) el.textContent = userData.name || 'Kullanıcı';
        });

        userEmailElements.forEach(el => {
            if (el) el.textContent = userData.email || 'email@domain.com';
        });
    }
}

// Support data loading
function loadSupportData() {
    console.log('🆘 Destek verileri yükleniyor...');

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticketsContainer = document.querySelector('.tickets-container');

    if (tickets.length === 0) {
        if (ticketsContainer) {
            ticketsContainer.innerHTML = `
                <div class="empty-tickets">
                    <div class="empty-icon">
                        <i class="fas fa-ticket-alt"></i>
                    </div>
                    <h3>Henüz destek talebiniz yok</h3>
                    <p>Bir sorunuz olduğunda buradan bizimle iletişime geçebilirsiniz.</p>
                </div>
            `;
        }
        return;
    }

    let ticketsHTML = '';
    tickets.forEach(ticket => {
        const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR');
        const statusClass = ticket.status === 'open' ? 'active' : 'closed';

        ticketsHTML += `
            <div class="ticket-card">
                <div class="ticket-header">
                    <h4>Ticket #${ticket.id}</h4>
                    <span class="status-badge ${statusClass}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                </div>
                <div class="ticket-content">
                    <h5>${ticket.subject}</h5>
                    <p class="ticket-category">${ticket.category} - ${ticket.priority} öncelik</p>
                    <p class="ticket-message">${ticket.message.substring(0, 100)}...</p>
                    <p class="ticket-date">${createdDate}</p>
                </div>
                <div class="ticket-actions">
                    <button class="btn btn-outline btn-small" onclick="viewTicketDetails('${ticket.id}')">
                        Görüntüle
                    </button>
                </div>
            </div>
        `;
    });

    if (ticketsContainer) {
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

function viewTicketDetails(ticketId) {
    console.log(`🔍 Ticket detayları görüntüleniyor, ID: ${ticketId}`);
    // This function is a placeholder and needs implementation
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

// Notification functions
function initializeNotifications() {
    console.log('🔔 Bildirimler başlatılıyor...');

    // Notification button click handler
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            toggleNotifications();
        });
    }

    // User menu click handler
    const userMenuBtn = document.querySelector('.user-menu-btn');
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', function() {
            toggleUserMenu();
        });
    }

    // Initial update of notification count
    updateNotificationCount();
}

function toggleNotifications() {
    console.log('🔔 Bildirimler toggle...');
    showAlert('Bildirimler yakında eklenecek!', 'info');
}

function toggleUserMenu() {
    console.log('👤 Kullanıcı menüsü toggle...');

    // Create user menu if not exists
    let userMenu = document.querySelector('.user-dropdown-menu');
    if (!userMenu) {
        userMenu = document.createElement('div');
        userMenu.className = 'user-dropdown-menu';
        userMenu.innerHTML = `
            <div class="user-menu-header">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <span class="user-name">Ahmet Yılmaz</span>
                    <span class="user-email">ahmet@example.com</span>
                </div>
            </div>
            <div class="user-menu-items">
                <a href="#profile" onclick="showSection('profile')" class="user-menu-item">
                    <i class="fas fa-user"></i>
                    <span>Profil</span>
                </a>
                <a href="#" onclick="showSection('orders')" class="user-menu-item">
                    <i class="fas fa-shopping-cart"></i>
                    <span>Siparişlerim</span>
                </a>
                <a href="#" onclick="showSection('support')" class="user-menu-item">
                    <i class="fas fa-headset"></i>
                    <span>Destek</span>
                </a>
                <div class="user-menu-divider"></div>
                <a href="#" onclick="logout()" class="user-menu-item">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Çıkış Yap</span>
                </a>
            </div>
        `;

        const userMenuContainer = document.querySelector('.user-menu');
        if (userMenuContainer) {
            userMenuContainer.appendChild(userMenu);
        }
    }

    // Toggle menu visibility
    if (userMenu.style.display === 'block') {
        userMenu.style.display = 'none';
    } else {
        userMenu.style.display = 'block';
    }
}

// WhatsApp payment popup
function showPaymentWhatsAppPopup(order, totalPrice) {
    console.log('💰 WhatsApp ödeme popup gösteriliyor...', order);

    const modalHTML = `
        <div class="payment-modal-overlay" id="paymentModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="payment-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); width: 90%; max-width: 500px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); animation: slideUp 0.3s ease;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); text-align: center; background: rgba(255, 107, 53, 0.05);">
                    <div style="width: 80px; height: 80px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; font-size: 2rem; color: white;">
                        <i class="fab fa-whatsapp"></i>
                    </div>
                    <h3 style="color: var(--text-primary); margin: 0 0 0.5rem 0;">Ödeme Tamamla</h3>
                    <p style="color: var(--text-secondary); margin: 0;">WhatsApp üzerinden ödemenizi tamamlayın</p>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-summary" style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-receipt"></i> Sipariş Özeti
                        </h4>
                        <div style="display: grid; gap: 0.5rem;">
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Sipariş ID:</span>
                                <span style="color: var(--text-primary); font-family: monospace;">#${order.id}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Platform:</span>
                                <span style="color: var(--text-primary); text-transform: uppercase;">${order.platform}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Yorum Sayısı:</span>
                                <span style="color: var(--text-primary);">${order.commentCount} adet</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Rating:</span>
                                <span style="color: var(--text-primary);">${'★'.repeat(order.rating)} (${order.rating}/5)</span>
                            </div>
                            <hr style="border: none; border-top: 1px solid var(--border-color); margin: 0.75rem 0;">
                            <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 700;">
                                <span style="color: var(--text-primary);">Toplam Tutar:</span>
                                <span style="color: var(--primary-color);">$${totalPrice}</span>
                            </div>
                        </div>
                    </div>

                    <div class="payment-info" style="background: rgba(40, 167, 69, 0.1); border: 1px solid rgba(40, 167, 69, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: #28a745; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-info-circle"></i> Ödeme Bilgileri
                        </h4>
                        <ul style="color: var(--text-secondary); margin: 0; padding-left: 1.5rem; line-height: 1.6;">
                            <li>WhatsApp'tan mesaj gönderdikten sonra ödeme bilgileri paylaşılacak</li>
                            <li>Ödeme onaylandıktan sonra sipariş işleme alınır</li>
                            <li>İlerleme durumunu dashboard'tan takip edebilirsiniz</li>
                            <li>Tüm yorumlar ${order.delivery === '24h' ? '24 saat' : '1-7 gün'} içinde teslim edilir</li>
                        </ul>
                    </div>

                    <div class="payment-actions" style="display: grid; gap: 1rem;">
                        <button onclick="sendWhatsAppPayment('${order.id}', '${totalPrice}')" style="background: #25D366; color: white; border: none; border-radius: 12px; padding: 1rem; font-size: 1.1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease;">
                            <i class="fab fa-whatsapp" style="font-size: 1.3rem;"></i>
                            WhatsApp ile Ödeme Yap
                        </button>
                        <button onclick="closePaymentModal()" style="background: transparent; color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 0.75rem; cursor: pointer; transition: all 0.3s ease;">
                            Daha Sonra Öde
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function sendWhatsAppPayment(orderId, totalPrice) {
    console.log('📱 WhatsApp ödeme gönderiliyor:', orderId, totalPrice);

    const phoneNumber = '+905555555555'; // Replace with actual WhatsApp number
    const message = encodeURIComponent(`
🛒 *TrustReviewz Sipariş Ödemesi*

📋 *Sipariş Detayları:*
• Sipariş ID: #${orderId}
• Tutar: $${totalPrice}
• Tarih: ${new Date().toLocaleDateString('tr-TR')}

💳 *Ödeme yapmak istiyorum*

Bu siparişim için ödeme yapmak istiyorum. Ödeme bilgilerini gönderebilir misiniz?

Teşekkürler! 🙏
    `);

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');

    // Close modal after sending
    setTimeout(() => {
        closePaymentModal();
        showAlert('WhatsApp\'a yönlendirildiniz. Ödeme bilgileri için mesajınızı gönderin! 📱', 'success');
    }, 1000);
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

// Admin sync initialization
function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    // Listen for admin updates
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            console.log('📊 Progress güncellemesi alındı...');
            updateOrdersDisplay();
        }

        if (e.key === 'admin-order-sync') {
            console.log('📦 Sipariş senkronizasyonu alındı...');
            updateOrdersDisplay();
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}

// Support functions
function startLiveChat() {
    console.log('🎯 Canlı destek başlatılıyor...');
    const chatWidget = document.getElementById('liveChatWidget');
    if (chatWidget) {
        chatWidget.style.display = 'block';
        toggleChat();
    }
}

function openNewTicket() {
    console.log('🎫 Yeni ticket modal açılıyor...');
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function openFAQ() {
    console.log('❓ FAQ bölümü açılıyor...');
    const faqSection = document.getElementById('faqSection');
    if (faqSection) {
        faqSection.style.display = 'block';
        faqSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function openVideoGuides() {
    console.log('📹 Video rehberler açılıyor...');
    showAlert('Video rehberler yakında eklenecek!', 'info');
}

function openWhatsApp() {
    console.log('📱 WhatsApp destek açılıyor...');
    const phoneNumber = '+905555555555'; // Replace with actual number
    const message = encodeURIComponent('Merhaba, TrustReviewz hakkında destek almak istiyorum.');
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

function closeSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function submitSupportRequest() {
    const subject = document.getElementById('supportSubject')?.value;
    const category = document.getElementById('supportCategory')?.value;
    const priority = document.getElementById('supportPriority')?.value;
    const message = document.getElementById('supportMessage')?.value;

    if (!subject || !category || !message) {
        showAlert('Lütfen tüm alanları doldurun!', 'error');
        return;
    }

    // Save to localStorage for now
    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const newTicket = {
        id: Date.now(),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        createdAt: new Date().toISOString()
    };

    tickets.unshift(newTicket);
    localStorage.setItem('supportTickets', JSON.stringify(tickets));

    showAlert('Destek talebiniz başarıyla oluşturuldu!', 'success');
    closeSupportModal();
    loadSupportData();
}

function toggleFAQ(element) {
    const faqItem = element.closest('.faq-item');
    const answer = faqItem.querySelector('.faq-answer');
    const icon = element.querySelector('i');

    if (answer.style.display === 'block') {
        answer.style.display = 'none';
        icon.className = 'fas fa-chevron-down';
        faqItem.classList.remove('active');
    } else {
        // Close all other FAQs
        document.querySelectorAll('.faq-item').forEach(item => {
            item.querySelector('.faq-answer').style.display = 'none';
            item.querySelector('i').className = 'fas fa-chevron-down';
            item.classList.remove('active');
        });

        answer.style.display = 'block';
        icon.className = 'fas fa-chevron-up';
        faqItem.classList.add('active');
    }
}

// Chat functions
function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    const chatButton = document.querySelector('.chat-button');

    if (chatWindow.style.display === 'block') {
        chatWindow.style.display = 'none';
        chatButton.innerHTML = '<i class="fas fa-comments"></i>';
    } else {
        chatWindow.style.display = 'block';
        chatButton.innerHTML = '<i class="fas fa-times"></i>';
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();

    if (!message) return;

    const chatMessages = document.getElementById('chatMessages');

    // Add user message
    const userMessage = document.createElement('div');
    userMessage.className = 'chat-message user';
    userMessage.textContent = message;
    chatMessages.appendChild(userMessage);

    chatInput.value = '';

    // Simulate support response
    setTimeout(() => {
        const supportMessage = document.createElement('div');
        supportMessage.className = 'chat-message support';
        supportMessage.textContent = 'Mesajınızı aldık, en kısa sürede yanıtlayacağız. Size nasıl yardımcı olabilirim?';
        chatMessages.appendChild(supportMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Profile functions
function loadProfileData() {
    console.log('👤 Profil verileri yükleniyor...');

    const userData = getUserData();
    if (userData) {
        // Update profile display
        const userNameElements = document.querySelectorAll('.user-name');
        const userEmailElements = document.querySelectorAll('.profile-email');

        userNameElements.forEach(el => {
            if (el) el.textContent = userData.name || 'Kullanıcı';
        });

        userEmailElements.forEach(el => {
            if (el) el.textContent = userData.email || 'email@domain.com';
        });
    }
}

// Support data loading
function loadSupportData() {
    console.log('🆘 Destek verileri yükleniyor...');

    const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
    const ticketsContainer = document.querySelector('.tickets-container');

    if (tickets.length === 0) {
        if (ticketsContainer) {
            ticketsContainer.innerHTML = `
                <div class="empty-tickets">
                    <div class="empty-icon">
                        <i class="fas fa-ticket-alt"></i>
                    </div>
                    <h3>Henüz destek talebiniz yok</h3>
                    <p>Bir sorunuz olduğunda buradan bizimle iletişime geçebilirsiniz.</p>
                </div>
            `;
        }
        return;
    }

    let ticketsHTML = '';
    tickets.forEach(ticket => {
        const createdDate = new Date(ticket.createdAt).toLocaleDateString('tr-TR');
        const statusClass = ticket.status === 'open' ? 'active' : 'closed';

        ticketsHTML += `
            <div class="ticket-card">
                <div class="ticket-header">
                    <h4>Ticket #${ticket.id}</h4>
                    <span class="status-badge ${statusClass}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                </div>
                <div class="ticket-content">
                    <h5>${ticket.subject}</h5>
                    <p class="ticket-category">${ticket.category} - ${ticket.priority} öncelik</p>
                    <p class="ticket-message">${ticket.message.substring(0, 100)}...</p>
                    <p class="ticket-date">${createdDate}</p>
                </div>
                <div class="ticket-actions">
                    <button class="btn btn-outline btn-small" onclick="viewTicketDetails('${ticket.id}')">
                        Görüntüle
                    </button>
                </div>
            </div>
        `;
    });

    if (ticketsContainer) {
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

function viewTicketDetails(ticketId) {
    console.log(`🔍 Ticket detayları görüntüleniyor, ID: ${ticketId}`);
    // This function is a placeholder and needs implementation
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

// Notification functions
function initializeNotifications() {
    console.log('🔔 Bildirimler başlatılıyor...');

    // Notification button click handler
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            toggleNotifications();
        });
    }

    // User menu click handler
    const userMenuBtn = document.querySelector('.user-menu-btn');
    if (userMenuBtn) {
        userMenuBtn.addEventListener('click', function() {
            toggleUserMenu();
        });
    }

    // Initial update of notification count
    updateNotificationCount();
}

function toggleNotifications() {
    console.log('🔔 Bildirimler toggle...');
    showAlert('Bildirimler yakında eklenecek!', 'info');
}

function toggleUserMenu() {
    console.log('👤 Kullanıcı menüsü toggle...');

    // Create user menu if not exists
    let userMenu = document.querySelector('.user-dropdown-menu');
    if (!userMenu) {
        userMenu = document.createElement('div');
        userMenu.className = 'user-dropdown-menu';
        userMenu.innerHTML = `
            <div class="user-menu-header">
                <div class="user-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="user-info">
                    <span class="user-name">Ahmet Yılmaz</span>
                    <span class="user-email">ahmet@example.com</span>
                </div>
            </div>
            <div class="user-menu-items">
                <a href="#profile" onclick="showSection('profile')" class="user-menu-item">
                    <i class="fas fa-user"></i>
                    <span>Profil</span>
                </a>
                <a href="#" onclick="showSection('orders')" class="user-menu-item">
                    <i class="fas fa-shopping-cart"></i>
                    <span>Siparişlerim</span>
                </a>
                <a href="#" onclick="showSection('support')" class="user-menu-item">
                    <i class="fas fa-headset"></i>
                    <span>Destek</span>
                </a>
                <div class="user-menu-divider"></div>
                <a href="#" onclick="logout()" class="user-menu-item">
                    <i class="fas fa-sign-out-alt"></i>
                    <span>Çıkış Yap</span>
                </a>
            </div>
        `;

        const userMenuContainer = document.querySelector('.user-menu');
        if (userMenuContainer) {
            userMenuContainer.appendChild(userMenu);
        }
    }

    // Toggle menu visibility
    if (userMenu.style.display === 'block') {
        userMenu.style.display = 'none';
    } else {
        userMenu.style.display = 'block';
    }
}

// WhatsApp payment popup
function showPaymentWhatsAppPopup(order, totalPrice) {
    console.log('💰 WhatsApp ödeme popup gösteriliyor...', order);

    const modalHTML = `
        <div class="payment-modal-overlay" id="paymentModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="payment-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); width: 90%; max-width: 500px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); animation: slideUp 0.3s ease;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); text-align: center; background: rgba(255, 107, 53, 0.05);">
                    <div style="width: 80px; height: 80px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; font-size: 2rem; color: white;">
                        <i class="fab fa-whatsapp"></i>
                    </div>
                    <h3 style="color: var(--text-primary); margin: 0 0 0.5rem 0;">Ödeme Tamamla</h3>
                    <p style="color: var(--text-secondary); margin: 0;">WhatsApp üzerinden ödemenizi tamamlayın</p>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-summary" style="background: rgba(255, 107, 53, 0.05); border: 1px solid rgba(255, 107, 53, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-receipt"></i> Sipariş Özeti
                        </h4>
                        <div style="display: grid; gap: 0.5rem;">
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Sipariş ID:</span>
                                <span style="color: var(--text-primary); font-family: monospace;">#${order.id}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Platform:</span>
                                <span style="color: var(--text-primary); text-transform: uppercase;">${order.platform}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Yorum Sayısı:</span>
                                <span style="color: var(--text-primary);">${order.commentCount} adet</span>
                            </div>
                            <div style="display: flex; justify-content: space-between;">
                                <span style="color: var(--text-secondary);">Rating:</span>
                                <span style="color: var(--text-primary);">${'★'.repeat(order.rating)} (${order.rating}/5)</span>
                            </div>
                            <hr style="border: none; border-top: 1px solid var(--border-color); margin: 0.75rem 0;">
                            <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 700;">
                                <span style="color: var(--text-primary);">Toplam Tutar:</span>
                                <span style="color: var(--primary-color);">$${totalPrice}</span>
                            </div>
                        </div>
                    </div>

                    <div class="payment-info" style="background: rgba(40, 167, 69, 0.1); border: 1px solid rgba(40, 167, 69, 0.3); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: #28a745; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-info-circle"></i> Ödeme Bilgileri
                        </h4>
                        <ul style="color: var(--text-secondary); margin: 0; padding-left: 1.5rem; line-height: 1.6;">
                            <li>WhatsApp'tan mesaj gönderdikten sonra ödeme bilgileri paylaşılacak</li>
                            <li>Ödeme onaylandıktan sonra sipariş işleme alınır</li>
                            <li>İlerleme durumunu dashboard'tan takip edebilirsiniz</li>
                            <li>Tüm yorumlar ${order.delivery === '24h' ? '24 saat' : '1-7 gün'} içinde teslim edilir</li>
                        </ul>
                    </div>

                    <div class="payment-actions" style="display: grid; gap: 1rem;">
                        <button onclick="sendWhatsAppPayment('${order.id}', '${totalPrice}')" style="background: #25D366; color: white; border: none; border-radius: 12px; padding: 1rem; font-size: 1.1rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease;">
                            <i class="fab fa-whatsapp" style="font-size: 1.3rem;"></i>
                            WhatsApp ile Ödeme Yap
                        </button>
                        <button onclick="closePaymentModal()" style="background: transparent; color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 0.75rem; cursor: pointer; transition: all 0.3s ease;">
                            Daha Sonra Öde
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function sendWhatsAppPayment(orderId, totalPrice) {
    console.log('📱 WhatsApp ödeme gönderiliyor:', orderId, totalPrice);

    const phoneNumber = '+905555555555'; // Replace with actual WhatsApp number
    const message = encodeURIComponent(`
🛒 *TrustReviewz Sipariş Ödemesi*

📋 *Sipariş Detayları:*
• Sipariş ID: #${orderId}
• Tutar: $${totalPrice}
• Tarih: ${new Date().toLocaleDateString('tr-TR')}

💳 *Ödeme yapmak istiyorum*

Bu siparişim için ödeme yapmak istiyorum. Ödeme bilgilerini gönderebilir misiniz?

Teşekkürler! 🙏
    `);

    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');

    // Close modal after sending
    setTimeout(() => {
        closePaymentModal();
        showAlert('WhatsApp\'a yönlendirildiniz. Ödeme bilgileri için mesajınızı gönderin! 📱', 'success');
    }, 1000);
}

function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

// Admin sync initialization
function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    // Listen for admin updates
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            console.log('📊 Progress güncellemesi alındı...');
            updateOrdersDisplay();
        }

        if (e.key === 'admin-order-sync') {
            console.log('📦 Sipariş senkronizasyonu alındı...');
            updateOrdersDisplay();
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}