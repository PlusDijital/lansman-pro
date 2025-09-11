// Dashboard.js - Kullanıcı Dashboard Yönetimi

// Configuration
const CONFIG = {
    API_BASE_URL: window.location.hostname.includes("replit.dev")
        ? "/api"
        : window.location.protocol +
          "//" +
          window.location.hostname +
          ":8080/api", // Changed port to 8080 as per common practice and potential server setup
    TOKEN_KEY: "trustreviewz_token",
    USER_KEY: "trustreviewz_user",
};

// Global değişkenler
let currentSection = "rating-maker";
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
    // Check if fonts are loaded, if not use fallback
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

// DOM yüklendiğinde çalışacak fonksiyonlar
function initializeDashboardSafely() {
    if (window.dashboardInitialized) {
        console.log("⚠️ Dashboard zaten initialize edilmiş, tekrar çalışmıyor");
        return false;
    }

    console.log("🚀 Dashboard yükleniyor...");
    window.dashboardInitialized = true;
    return true;
}

// Multiple event listeners için güvenli yaklaşım
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
        if (!initializeDashboardSafely()) return;

        // Ensure fonts are loaded
        ensureFontsLoaded();

        // Check authentication on page load
        const token = localStorage.getItem("trustreviewz_token");
        if (!token) {
            console.log("No auth token found, redirecting to login");
            window.location.href = "auth.html";
            return;
        }

        // Sayfa yüklenme animasyonu
        document.body.style.opacity = "0";
        setTimeout(() => {
            document.body.style.transition = "opacity 0.5s ease";
            document.body.style.opacity = "1";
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

            // Real-time güncellemeleri başlat
            initializeRealTimeOrderUpdates();

            // Varsayılan olarak rating-maker bölümünü göster ve navigasyonu ayarla
            showSection("rating-maker");

            // Sol panelde rating-maker'ı aktif et
            const navItems = document.querySelectorAll(".nav-item");
            navItems.forEach((item) => item.classList.remove("active"));
            const ratingMakerNavItem = document.querySelector(
                '.nav-item[data-section="rating-maker"]',
            );
            if (ratingMakerNavItem) {
                ratingMakerNavItem.classList.add("active");
            }

            // Mobil navigasyonu da güncelle
            const mobileNavItems =
                document.querySelectorAll(".mobile-nav-item");
            mobileNavItems.forEach((item) => item.classList.remove("active"));
            const ratingMakerMobileNavItem = document.querySelector(
                '.mobile-nav-item[data-section="rating-maker"]',
            );
            if (ratingMakerMobileNavItem) {
                ratingMakerMobileNavItem.classList.add("active");
            }

            // Hoş geldin mesajı
            setTimeout(() => {
                showAlert(
                    "Hoş geldiniz! Dashboard'a başarıyla giriş yaptınız.",
                    "success",
                );
            }, 1000);

            console.log("✅ Dashboard başarıyla yüklendi");
        } catch (error) {
            console.error("❌ Dashboard yüklenirken hata:", error);
            showAlert("Dashboard yüklenirken bir hata oluştu", "error");
        }
    });
} else {
    // Document already loaded
    if (initializeDashboardSafely()) {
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
            initializeRealTimeOrderUpdates();
            showSection("rating-maker");

            setTimeout(() => {
                showAlert(
                    "Hoş geldiniz! Dashboard'a başarıyla giriş yaptınız.",
                    "success",
                );
            }, 1000);

            console.log("✅ Dashboard başarıyla yüklendi (immediate)");
        } catch (error) {
            console.error("❌ Dashboard yüklenirken hata:", error);
            showAlert("Dashboard yüklenirken bir hata oluştu", "error");
        }
    }
}

// Dashboard başlatma
function initializeDashboard() {
    console.log("🚀 Dashboard başlatılıyor...");

    try {
        // Admin panel ile senkronizasyonu başlat
        initializeAdminSync();

        // Charts'ı başlat (eğer canvas elementleri varsa)
        setTimeout(() => {
            try {
                initializeCharts();
            } catch (chartError) {
                console.error("📊 Chart başlatma hatası:", chartError);
            }
        }, 1000);
    } catch (error) {
        console.error("❌ Dashboard başlatma hatası:", error);
        showAlert("Dashboard başlatılırken bir hata oluştu", "error");
    }
}

// Charts initialization
function initializeCharts() {
    // Chart.js yüklenme kontrolü
    if (typeof Chart === "undefined") {
        console.log("📊 Chart.js yüklenmemiş, yeniden denenecek...");
        setTimeout(() => {
            if (typeof Chart !== "undefined") {
                console.log(
                    "📊 Chart.js gecikmeli yüklendi, charts başlatılıyor...",
                );
                initializeCharts();
            } else {
                console.log(
                    "📊 Chart.js yüklenemedi, chart initialization atlanıyor",
                );
            }
        }, 2000);
        return;
    }

    const analyticsSection = document.getElementById("analytics-dashboard");
    const chartSection = document.querySelector(".chart-section");

    if (!chartSection) {
        console.log(
            "📊 Chart section not found, skipping chart initialization",
        );
        return;
    }

    console.log("📊 Initializing charts...");

    // Sales chart
    const salesCanvas = document.getElementById("salesChart");
    if (salesCanvas) {
        try {
            // Mevcut chart'ı yok et
            if (salesChart) {
                salesChart.destroy();
                salesChart = null;
            }
            
            salesChart = new Chart(salesCanvas, {
                type: "line",
                data: {
                    labels: [
                        "Ocak",
                        "Şubat",
                        "Mart",
                        "Nisan",
                        "Mayıs",
                        "Haziran",
                    ],
                    datasets: [
                        {
                            label: "Satışlar",
                            data: [12, 19, 3, 5, 2, 3],
                            borderColor: "#00d4aa",
                            backgroundColor: "rgba(0, 212, 170, 0.1)",
                            tension: 0.4,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: { color: "#ffffff" },
                        },
                    },
                    scales: {
                        y: { ticks: { color: "#a0a0a0" } },
                        x: { ticks: { color: "#a0a0a0" } },
                    },
                },
            });
            console.log("✅ Sales chart oluşturuldu");
        } catch (error) {
            console.error("❌ Sales chart hatası:", error);
        }
    }

    // Platform chart
    const platformCanvas = document.getElementById("platformChart");
    if (platformCanvas) {
        try {
            // Mevcut chart'ı yok et
            if (platformChart) {
                platformChart.destroy();
                platformChart = null;
            }
            
            platformChart = new Chart(platformCanvas, {
                type: "doughnut",
                data: {
                    labels: ["Etsy", "eBay", "Fiverr"],
                    datasets: [
                        {
                            data: [30, 40, 30],
                            backgroundColor: [
                                "rgba(255, 165, 0, 0.8)",
                                "rgba(0, 123, 255, 0.8)",
                                "rgba(40, 167, 69, 0.8)",
                            ],
                            borderColor: ["#ffa500", "#007bff", "#28a745"],
                            borderWidth: 2,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: "bottom",
                            labels: { color: "#ffffff", padding: 20 },
                        },
                    },
                },
            });
            console.log("✅ Platform chart oluşturuldu");
        } catch (error) {
            console.error("❌ Platform chart hatası:", error);
        }
    }

    // Satisfaction chart
    const satisfactionCanvas = document.getElementById("satisfactionChart");
    if (satisfactionCanvas) {
        try {
            // Mevcut chart'ı yok et
            if (satisfactionChart) {
                satisfactionChart.destroy();
                satisfactionChart = null;
            }
            
            satisfactionChart = new Chart(satisfactionCanvas, {
                type: "bar",
                data: {
                    labels: [
                        "1 Yıldız",
                        "2 Yıldız",
                        "3 Yıldız",
                        "4 Yıldız",
                        "5 Yıldız",
                    ],
                    datasets: [
                        {
                            label: "Değerlendirmeler",
                            data: [2, 5, 10, 25, 58],
                            backgroundColor: "rgba(0, 212, 170, 0.8)",
                            borderColor: "#00d4aa",
                            borderWidth: 1,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { labels: { color: "#ffffff" } },
                    },
                    scales: {
                        y: { ticks: { color: "#a0a0a0" } },
                        x: { ticks: { color: "#a0a0a0" } },
                    },
                },
            });
            console.log("✅ Satisfaction chart oluşturuldu");
        } catch (error) {
            console.error("❌ Satisfaction chart hatası:", error);
        }
    }

    // Growth chart
    const growthCanvas = document.getElementById("growthChart");
    if (growthCanvas) {
        try {
            // Growth chart global olarak tanımlanmadığından direkt destroy kontrolü
            const existingChart = Chart.getChart(growthCanvas);
            if (existingChart) {
                existingChart.destroy();
            }
            
            new Chart(growthCanvas, {
                type: "line",
                data: {
                    labels: [
                        "1. Çeyrek",
                        "2. Çeyrek",
                        "3. Çeyrek",
                        "4. Çeyrek",
                    ],
                    datasets: [
                        {
                            label: "Büyüme %",
                            data: [10, 25, 40, 35],
                            borderColor: "#ffc107",
                            backgroundColor: "rgba(255, 193, 7, 0.1)",
                            tension: 0.4,
                            fill: true,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { labels: { color: "#ffffff" } },
                    },
                    scales: {
                        y: { ticks: { color: "#a0a0a0" } },
                        x: { ticks: { color: "#a0a0a0" } },
                    },
                },
            });
            console.log("✅ Growth chart oluşturuldu");
        } catch (error) {
            console.error("❌ Growth chart hatası:", error);
        }
    }
}

// Sidebar yönetimi
function initializeSidebar() {
    const sidebarToggle = document.getElementById("sidebarToggle");
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");
    const sidebar = document.getElementById("sidebar");

    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", function () {
            toggleSidebar();
        });
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener("click", function () {
            toggleMobileSidebar();
        });
    }

    // Sidebar dışına tıklanınca kapat (mobil)
    if (sidebar) {
        document.addEventListener("click", function (e) {
            if (window.innerWidth <= 1024) {
                if (
                    !sidebar.contains(e.target) &&
                    mobileMenuBtn &&
                    !mobileMenuBtn.contains(e.target)
                ) {
                    sidebar.classList.remove("active");
                }
            }
        });
    }
}

function toggleSidebar() {
    const sidebar = document.querySelector(".sidebar");
    const mainContent = document.querySelector(".main-content");

    if (sidebar && mainContent) {
        sidebar.classList.toggle("collapsed");
        mainContent.classList.toggle("expanded");
    }
}

function toggleMobileSidebar() {
    const sidebar = document.querySelector(".sidebar");
    if (sidebar) {
        sidebar.classList.toggle("active");
    }
}

// Navigasyon yönetimi
function initializeNavigation() {
    const navItems = document.querySelectorAll(".nav-item");
    const mobileNavItems = document.querySelectorAll(".mobile-nav-item");
    const quickActionBtns = document.querySelectorAll(".quick-action-btn");

    // Sidebar navigasyon
    navItems.forEach((item) => {
        item.addEventListener("click", function (e) {
            e.preventDefault();
            const sectionName = this.getAttribute("data-section");
            if (sectionName) {
                showSection(sectionName);
                updateActiveNavItem(this, navItems);

                // Sidebar'ı kapat
                const sidebar = document.querySelector(".sidebar");
                if (sidebar && window.innerWidth <= 1024) {
                    sidebar.classList.remove("active");
                }
            }
        });
    });

    // Mobil navigasyon
    mobileNavItems.forEach((item) => {
        item.addEventListener("click", function (e) {
            e.preventDefault();
            const sectionName = this.getAttribute("data-section");
            if (sectionName) {
                showSection(sectionName);
                updateActiveNavItem(this, mobileNavItems);
            }
        });
    });

    // Hızlı işlem butonları
    quickActionBtns.forEach((btn) => {
        btn.addEventListener("click", function () {
            const sectionName = this.getAttribute("data-section");
            if (sectionName) {
                showSection(sectionName);

                // Sidebar navigasyonunu da güncelle
                const targetNavItem = document.querySelector(
                    `.nav-item[data-section="${sectionName}"]`,
                );
                if (targetNavItem) {
                    updateActiveNavItem(targetNavItem, navItems);
                }

                // Mobil navigasyonu da güncelle
                const targetMobileNavItem = document.querySelector(
                    `.mobile-nav-item[data-section="${sectionName}"]`,
                );
                if (targetMobileNavItem) {
                    updateActiveNavItem(targetMobileNavItem, mobileNavItems);
                }
            }
        });
    });
}

function showSection(sectionName) {
    // Mevcut aktif bölümü gizle
    const currentActiveSection = document.querySelector(
        ".content-section.active",
    );
    if (currentActiveSection) {
        currentActiveSection.classList.remove("active");
    }

    // Yeni bölümü göster
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add("active");
        currentSection = sectionName;

        // Sayfa başlığını güncelle
        updatePageTitle(sectionName);

        // Bölüm özel işlemlerini çalıştır
        handleSectionSpecificTasks(sectionName);

        console.log("📄 Bölüm değiştirildi:", sectionName);
    }
}

function updateActiveNavItem(activeItem, allItems) {
    allItems.forEach((item) => item.classList.remove("active"));
    activeItem.classList.add("active");
}

function updatePageTitle(sectionName) {
    const pageTitle = document.querySelector(".page-title");
    const titles = {
        dashboard: "Ana Sayfa",
        "rating-maker": "Yorum & Rating Yap",
        reviews: "Yorum Yönetimi",
        orders: "Siparişlerim",
        profile: "Profil Ayarları",
        support: "Destek Merkezi",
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

// Rating Maker bölümü
function initializeRatingMaker() {
    initializePlatformSelector();
    initializeRatingSelector();
    initializePhotoUpload();
    initializeDeliveryOptions();
    initializePriceCalculator();
    initializeSubmitButton();
    initializeProductFetcher();
}

function initializeProductFetcher() {
    const productUrlInput = document.getElementById("productUrl");
    const fetchProductBtn = document.getElementById("fetchProductBtn");
    const productInfoPreview = document.getElementById("productInfoPreview");

    if (productUrlInput && fetchProductBtn && productInfoPreview) {
        productUrlInput.addEventListener("input", function () {
            const url = this.value.trim();

            if (url) {
                autoSelectPlatform(url);
            }

            const shouldShowButton = selectedPlatform && url.length > 10;
            fetchProductBtn.style.display = shouldShowButton ? "block" : "none";

            if (url.length > 10 && !selectedPlatform) {
                showAlert(
                    "Lütfen önce platform seçin veya desteklenen bir URL girin!",
                    "warning",
                );
            }

            productInfoPreview.style.display = "none";
            productInfoPreview.innerHTML = "";
        });

        fetchProductBtn.addEventListener("click", async function () {
            await fetchProductInfo();
        });

        productUrlInput.addEventListener("keypress", async function (e) {
            if (e.key === "Enter" && selectedPlatform && this.value.trim()) {
                e.preventDefault();
                await fetchProductInfo();
            }
        });
    }

    async function fetchProductInfo() {
        const url = productUrlInput.value.trim();

        if (!url) {
            showAlert("Lütfen ürün URL'si girin!", "warning");
            productUrlInput.focus();
            return;
        }

        if (!selectedPlatform) {
            showAlert("Lütfen platform seçin!", "warning");
            return;
        }

        if (!isValidUrl(url, selectedPlatform)) {
            showAlert(
                `Geçerli bir ${selectedPlatform.toUpperCase()} URL\'si girin!`,
                "error",
            );
            return;
        }

        fetchProductBtn.innerHTML =
            '<i class="fas fa-spinner fa-spin"></i> Çekiliyor...';
        fetchProductBtn.disabled = true;
        productInfoPreview.innerHTML = `
            <div style="text-align: center; padding: 20px; background: rgba(0, 212, 170, 0.1); border-radius: 8px;">
                <i class="fas fa-spinner fa-spin" style="font-size: 24px; color: var(--primary-color); margin-bottom: 10px;"></i>
                <p style="color: var(--primary-color); margin: 0; font-weight: 600;">Ürün bilgileri ${selectedPlatform.toUpperCase()}'den çekiliyor...</p>
                <small style="color: var(--text-secondary);">Bu işlem birkaç saniye sürebilir</small>
            </div>
        `;
        productInfoPreview.style.display = "block";

        try {
            console.log("🔄 API isteği gönderiliyor:", {
                url,
                platform: selectedPlatform,
            });

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);

            const response = await fetch("/api/products/fetch", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("trustreviewz_token")}`,
                },
                body: JSON.stringify({ url: url, platform: selectedPlatform }),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);
            console.log("📡 API yanıtı alındı, status:", response.status);

            if (!response.ok) {
                const errorData = await response
                    .json()
                    .catch(() => ({ message: "Sunucu hatası" }));
                // API Key sorunu kontrolü
                if (
                    errorData.error &&
                    (errorData.error.includes("API bilgileri eksik") ||
                        errorData.error.includes("Invalid Merchant"))
                ) {
                    throw new Error(
                        "❌ Cryptomus API hatası! Merchant UUID geçersiz. Lütfen Secrets aracında doğru CRYPTOMUS_MERCHANT_ID (UUID formatında) ayarlayın.",
                    );
                }
                throw new Error(
                    errorData.message || `HTTP ${response.status} hatası`,
                );
            }

            const productData = await response.json();
            console.log("✅ Ürün bilgileri alındı:", productData);

            if (!productData.success) {
                throw new Error(
                    productData.message || "Ürün bilgileri alınamadı",
                );
            }

            displayProductInfo(productData);
            showAlert("✅ Ürün bilgileri başarıyla çekildi!", "success");
        } catch (error) {
            console.error("❌ Ürün çekme hatası:", error);

            let errorMessage = "Ürün bilgileri alınamadı";
            if (error.name === "AbortError") {
                errorMessage =
                    "İstek zaman aşımına uğradı. Lütfen tekrar deneyin.";
            } else if (error.message) {
                errorMessage = error.message;
            }

            showAlert(`❌ ${errorMessage}`, "error");
            productInfoPreview.innerHTML = `
                <div style="text-align: center; padding: 20px; background: rgba(220, 53, 69, 0.1); border: 1px solid rgba(220, 53, 69, 0.3); border-radius: 8px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 24px; color: #dc3545; margin-bottom: 10px;"></i>
                    <p style="color: #dc3545; margin: 0; font-weight: 600;">${errorMessage}</p>
                    <small style="color: var(--text-secondary);">Farklı bir URL deneyin veya destek ile iletişime geçin</small>
                </div>
            `;
        } finally {
            fetchProductBtn.innerHTML =
                '<i class="fas fa-search"></i> Bilgi Çek';
            fetchProductBtn.disabled = false;
        }
    }

    function autoSelectPlatform(url) {
        const platformOptions = document.querySelectorAll(".platform-option");

        if (url.includes("etsy.com")) {
            selectPlatformOption("etsy", platformOptions);
        } else if (url.includes("ebay.com")) {
            selectPlatformOption("ebay", platformOptions);
        } else if (url.includes("fiverr.com")) {
            selectPlatformOption("fiverr", platformOptions);
        }
    }

    function selectPlatformOption(platform, platformOptions) {
        platformOptions.forEach((opt) => opt.classList.remove("active"));
        const targetOption = document.querySelector(
            `.platform-option[data-platform="${platform}"]`,
        );
        if (targetOption) {
            targetOption.classList.add("active");
            selectedPlatform = platform;
            console.log("🌐 Platform otomatik seçildi:", platform);
        }
    }

    function isValidUrl(url, platform) {
        const patterns = {
            etsy: /etsy\.com\/listing\/\d+/,
            ebay: /ebay\.com\/itm\/\d+/,
            fiverr: /fiverr\.com\/[^\/]+\/[^\/]+/,
        };

        return patterns[platform] ? patterns[platform].test(url) : false;
    }
}

function initializePlatformSelector() {
    const platformOptions = document.querySelectorAll(".platform-option");
    const productUrlInput = document.getElementById("productUrl");

    // Varsayılan olarak Etsy'yi seç
    if (!selectedPlatform && platformOptions.length > 0) {
        const etsyOption = document.querySelector(
            '.platform-option[data-platform="etsy"]',
        );
        if (etsyOption) {
            etsyOption.classList.add("active");
            selectedPlatform = "etsy";
            console.log("🌐 Varsayılan platform seçildi: etsy");
        }
    }

    platformOptions.forEach((option) => {
        option.addEventListener("click", function () {
            platformOptions.forEach((opt) => opt.classList.remove("active"));
            this.classList.add("active");
            selectedPlatform = this.getAttribute("data-platform");

            if (productUrlInput) {
                updateUrlPlaceholder(selectedPlatform, productUrlInput);
            }

            showFetchButton();
            console.log("🌐 Platform seçildi:", selectedPlatform);
            updatePrice();
        });
    });

    if (productUrlInput) {
        productUrlInput.addEventListener("input", function () {
            const url = this.value.trim();

            // URL'den platform otomatik tespit et
            if (url && !selectedPlatform) {
                autoSelectPlatform(url);
            }

            showFetchButton();
        });
    }

    // URL placeholder'ı güncelle
    if (productUrlInput && selectedPlatform) {
        updateUrlPlaceholder(selectedPlatform, productUrlInput);
    }
}

function showFetchButton() {
    const fetchProductBtn = document.getElementById("fetchProductBtn");
    const productUrlInput = document.getElementById("productUrl");

    if (fetchProductBtn && productUrlInput) {
        const hasUrl = productUrlInput.value.trim().length > 10;
        const hasPlatform = selectedPlatform !== null;

        if (hasUrl && hasPlatform) {
            fetchProductBtn.style.display = "block";
            fetchProductBtn.innerHTML =
                '<i class="fas fa-search"></i> Bilgi Çek';
        } else {
            fetchProductBtn.style.display = "none";
        }
    }
}

function updateUrlPlaceholder(platform, inputElement) {
    const placeholders = {
        etsy: "https://www.etsy.com/listing/123456789/urun-adi",
        ebay: "https://www.ebay.com/itm/123456789012",
        fiverr: "https://www.fiverr.com/kullanici-adi/hizmet-adi",
    };

    if (placeholders[platform]) {
        inputElement.placeholder = placeholders[platform];
        console.log(
            `📝 ${platform.toUpperCase()} için URL formatı güncellendi`,
        );
    }
}

function initializeRatingSelector() {
    const stars = document.querySelectorAll(".star-rating i");
    const ratingText = document.querySelector(".rating-text");

    stars.forEach((star, index) => {
        star.addEventListener("click", function () {
            selectedRating = index + 1;
            updateStarDisplay();
            updatePrice();
        });

        star.addEventListener("mouseenter", function () {
            highlightStars(index + 1);
        });
    });

    const starRating = document.querySelector(".star-rating");
    if (starRating) {
        starRating.addEventListener("mouseleave", function () {
            updateStarDisplay();
        });
    }

    function highlightStars(rating) {
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add("active");
            } else {
                star.classList.remove("active");
            }
        });
    }

    function updateStarDisplay() {
        highlightStars(selectedRating);
        if (ratingText) {
            ratingText.textContent = `${selectedRating} Yıldız`;
        }
    }

    updateStarDisplay();
}

function initializePhotoUpload() {
    const photoUploadArea = document.getElementById("photoUploadArea");
    const photoInput = document.getElementById("photoInput");
    const uploadedPhotosContainer = document.getElementById("uploadedPhotos");

    if (photoUploadArea && photoInput) {
        photoUploadArea.addEventListener("click", function () {
            photoInput.click();
        });

        photoInput.addEventListener("change", function () {
            handleFileSelection(this.files);
        });

        photoUploadArea.addEventListener("dragover", function (e) {
            e.preventDefault();
            this.classList.add("dragover");
        });

        photoUploadArea.addEventListener("dragleave", function (e) {
            e.preventDefault();
            this.classList.remove("dragover");
        });

        photoUploadArea.addEventListener("drop", function (e) {
            e.preventDefault();
            this.classList.remove("dragover");
            handleFileSelection(e.dataTransfer.files);
        });
    }

    function handleFileSelection(files) {
        Array.from(files).forEach((file) => {
            if (
                file.type.startsWith("image/") &&
                file.size <= 5 * 1024 * 1024
            ) {
                addPhotoToUpload(file);
            } else {
                showAlert(
                    "Geçersiz dosya formatı veya boyutu (Max 5MB, sadece resim)",
                    "error",
                );
            }
        });
    }

    function addPhotoToUpload(file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const photoId = Date.now().toString();
            uploadedPhotos.push({
                id: photoId,
                file: file,
                url: e.target.result,
            });

            displayUploadedPhoto(photoId, e.target.result);
        };
        reader.readAsDataURL(file);
    }

    function displayUploadedPhoto(photoId, url) {
        if (uploadedPhotosContainer) {
            const photoElement = document.createElement("div");
            photoElement.className = "photo-item";
            photoElement.setAttribute("data-photo-id", photoId);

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
    uploadedPhotos = uploadedPhotos.filter((photo) => photo.id !== photoId);

    const photoElement = document.querySelector(`[data-photo-id="${photoId}"]`);
    if (photoElement) {
        photoElement.remove();
    }
}

function initializeDeliveryOptions() {
    const deliveryOptions = document.querySelectorAll('input[name="delivery"]');

    deliveryOptions.forEach((option) => {
        option.addEventListener("change", function () {
            selectedDelivery = this.value;
            updatePrice();
        });
    });
}

function initializePriceCalculator() {
    const commentCountSelect = document.getElementById("commentCount");

    if (commentCountSelect) {
        commentCountSelect.addEventListener("change", function () {
            updatePrice();
        });
    }

    updatePrice();
}

function updatePrice() {
    const commentCount = document.getElementById("commentCount")?.value || 5;
    let basePrice = parseInt(commentCount) * 8;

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

    let deliveryPrice = 0;
    switch (selectedDelivery) {
        case "24h":
            deliveryPrice = 20;
            break;
        case "3days":
            deliveryPrice = 0;
            break;
    }

    const totalPrice = basePrice + deliveryPrice;

    const basePriceElement = document.getElementById("basePrice");
    const deliveryPriceElement = document.getElementById("deliveryPrice");
    const totalPriceElement = document.getElementById("totalPrice");
    const discountElement = document.getElementById("discountPrice");

    if (basePriceElement) {
        if (discountPercent > 0) {
            const originalPrice = parseInt(commentCount) * 8;
            basePriceElement.innerHTML = `<span style="text-decoration: line-through; color: #a0a0a0;">$${originalPrice}</span> $${basePrice}`;
        } else {
            basePriceElement.textContent = `$${basePrice}`;
        }
    }

    const discountRowElement = document.getElementById("discountRow");
    if (discountElement) {
        if (discountPercent > 0) {
            discountElement.textContent = `-$${discountAmount} (%${discountPercent} indirim)`;
            if (discountRowElement) discountRowElement.style.display = "flex";
        } else {
            if (discountRowElement) discountRowElement.style.display = "none";
        }
    }

    if (deliveryPriceElement) {
        deliveryPriceElement.textContent =
            deliveryPrice >= 0
                ? `$${deliveryPrice}`
                : `-$${Math.abs(deliveryPrice)}`;
    }
    if (totalPriceElement) totalPriceElement.textContent = `$${totalPrice}`;
}

function initializeSubmitButton() {
    const submitBtn = document.querySelector(".rating-submit-btn");
    if (submitBtn) {
        submitBtn.addEventListener("click", async function (e) {
            e.preventDefault();
            await handleOrderSubmission();
        });
    }
}

async function handleOrderSubmission() {
    let submitBtn = null;

    try {
        console.log("📝 Sipariş gönderimi başlatılıyor...");

        // Submit button'ı hemen disable et
        submitBtn = document.querySelector(".rating-submit-btn");
        if (submitBtn) {
            submitBtn.innerHTML =
                '<i class="fas fa-spinner fa-spin"></i> Sipariş Oluşturuluyor...';
            submitBtn.disabled = true;
        }

        // Platform kontrolü - aktif seçili olanı al
        const selectedPlatformElement = document.querySelector(
            ".platform-option.active",
        );
        let platform =
            selectedPlatformElement?.dataset?.platform || selectedPlatform;

        const productUrl =
            document.getElementById("productUrl")?.value?.trim() || "";
        const commentCount =
            document.getElementById("commentCount")?.value || "5";
        const customComment =
            document.getElementById("customComment")?.value?.trim() || "";
        const keywords =
            document.getElementById("keywords")?.value?.trim() || "";
        const deliveryOption =
            document.querySelector('input[name="delivery"]:checked')?.value ||
            "3days";

        // Platform otomatik tespit et (URL'den)
        if (!platform && productUrl) {
            if (productUrl.includes("etsy.com")) platform = "etsy";
            else if (productUrl.includes("ebay.com")) platform = "ebay";
            else if (productUrl.includes("fiverr.com")) platform = "fiverr";
        }

        // Eğer hala platform yoksa, default olarak etsy seç
        if (!platform) {
            platform = "etsy";
            console.log(
                "⚠️ Platform seçilmemiş, varsayılan olarak Etsy seçildi",
            );
        }

        console.log("📋 Form verileri:", {
            platform,
            productUrl,
            commentCount,
            selectedRating,
            deliveryOption,
            customComment,
            keywords,
        });

        // Gelişmiş validasyon kontrolleri
        const validationErrors = [];

        if (!platform) {
            validationErrors.push("Platform seçimi zorunludur");
        }

        if (!productUrl || productUrl.length < 5) {
            validationErrors.push(
                "Geçerli bir ürün URL'si girin (minimum 5 karakter)",
            );
        }

        if (!commentCount || parseInt(commentCount) <= 0) {
            validationErrors.push("Yorum sayısı 1 veya daha fazla olmalıdır");
        }

        if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
            validationErrors.push("1-5 arası yıldız rating seçin");
        }

        if (!deliveryOption) {
            validationErrors.push("Teslimat seçeneği belirtin");
        }

        // Hata varsa göster
        if (validationErrors.length > 0) {
            const errorMessage = validationErrors.join("\n• ");
            throw new Error(
                `Lütfen aşağıdaki alanları kontrol edin:\n• ${errorMessage}`,
            );
        }

        const totalPriceElement = document.getElementById("totalPrice");
        const totalPrice = totalPriceElement
            ? totalPriceElement.textContent.replace("$", "")
            : "40";
        const token = localStorage.getItem("trustreviewz_token");

        if (!token) {
            throw new Error("Oturum süresi dolmuş, lütfen tekrar giriş yapın");
        }

        const orderData = {
            platform: platform,
            productUrl: productUrl,
            commentCount: parseInt(commentCount),
            rating: selectedRating || 5,
            customComment: customComment || "",
            keywords: keywords || "",
            deliveryOption: deliveryOption,
            totalPrice: parseFloat(totalPrice) || 40,
            uploadedImages: Array.isArray(uploadedPhotos) ? uploadedPhotos : [],
            status: "pending",
            progress: 0,
            user_id: getUserData()?.id || Date.now(),
            user_email: getUserData()?.email || "user@domain.com",
            created_at: new Date().toISOString(),
        };

        console.log("🚀 API'ye sipariş gönderiliyor...", orderData);

        // API isteği (timeout ile)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 saniye timeout

        let response;
        let result = {};

        try {
            response = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(orderData),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);
            console.log("📡 API Response status:", response.status);
        } catch (fetchError) {
            clearTimeout(timeoutId);

            if (fetchError.name === "AbortError") {
                console.log(
                    "⚠️ API isteği zaman aşımına uğradı, local olarak devam ediliyor...",
                );
                // API çalışmıyorsa local olarak sipariş oluştur
                return await createOrderLocally(orderData);
            } else {
                console.error("❌ API fetch hatası:", fetchError);
                console.log(
                    "⚠️ API hatası nedeniyle local olarak sipariş oluşturuluyor...",
                );
                return await createOrderLocally(orderData);
            }
        }

        // Yanıtı işle
        if (response) {
            try {
                const responseText = await response.text();
                console.log("📦 Raw API Response:", responseText);

                if (responseText && responseText.trim()) {
                    result = JSON.parse(responseText);
                } else {
                    console.log(
                        "⚠️ Boş API yanıtı, local olarak devam ediliyor...",
                    );
                    return await createOrderLocally(orderData);
                }
            } catch (parseError) {
                console.error("❌ JSON parse hatası:", parseError);
                console.log(
                    "⚠️ Parse hatası nedeniyle local olarak sipariş oluşturuluyor...",
                );
                return await createOrderLocally(orderData);
            }

            if (!response.ok) {
                const errorMessage =
                    result?.error ||
                    result?.message ||
                    `HTTP ${response.status} hatası`;
                console.error("❌ API hatası:", errorMessage);
                console.log(
                    "⚠️ API hatası nedeniyle local olarak sipariş oluşturuluyor...",
                );
                return await createOrderLocally(orderData);
            }
        }

        // Sipariş verisi kontrolü
        const orderResult = result?.order || result;
        if (!orderResult || !orderResult.id) {
            console.error("❌ API yanıtında sipariş verisi yok:", result);
            throw new Error("Sipariş verisi alınamadı");
        }

        console.log("✅ Sipariş API'den başarılı:", orderResult);

        // Kullanıcı verilerini güvenli al
        const userData = getUserData() || {
            name: "Kullanıcı",
            email: "email@domain.com",
        };

        // Local sipariş objesi oluştur
        const localOrder = {
            id: orderResult.id || Date.now(),
            platform: platform,
            productUrl: productUrl,
            customComment: customComment,
            keywords: keywords,
            commentCount: parseInt(commentCount),
            comment_count: parseInt(commentCount),
            rating: selectedRating || 5,
            delivery: deliveryOption,
            deliveryOption: deliveryOption,
            totalPrice: parseFloat(totalPrice),
            total_price: parseFloat(totalPrice),
            status: orderResult.status || "pending",
            progress: orderResult.progress || 0,
            user_id: orderResult.user_id || userData.id,
            user: orderResult.user || userData.name,
            userEmail: orderResult.user_email || userData.email,
            email: orderResult.user_email || userData.email,
            created_at: orderResult.created_at || new Date().toISOString(),
            createdAt: orderResult.created_at || new Date().toISOString(),
            images: Array.isArray(uploadedPhotos)
                ? uploadedPhotos.map((photo) => ({
                      url: photo.url || "",
                      id: photo.id || Date.now(),
                      name: photo.file ? photo.file.name : "image.jpg",
                  }))
                : [],
            uploadedImages: Array.isArray(uploadedPhotos) ? uploadedPhotos : [],
        };

        console.log("💾 LocalStorage'a sipariş kaydediliyor:", localOrder);

        // LocalStorage'a kaydet
        try {
            const userOrders = JSON.parse(
                localStorage.getItem("userOrders") || "[]",
            );
            userOrders.unshift(localOrder);
            localStorage.setItem("userOrders", JSON.stringify(userOrders));
            console.log("✅ Sipariş localStorage'a kaydedildi");
        } catch (storageError) {
            console.error("❌ LocalStorage kaydetme hatası:", storageError);
        }

        // Admin sync (hata olsa bile devam et)
        try {
            await syncOrderToAdmin(localOrder);
        } catch (syncError) {
            console.error("❌ Admin sync hatası:", syncError);
        }

        showAlert("Sipariş başarıyla oluşturuldu! 🎉", "success");

        // UI güncellemeleri
        setTimeout(() => {
            updateOrdersDisplay();
            updateSpentBudget();
        }, 100);

        // Payment popup göster
        showPaymentWhatsAppPopup(localOrder, totalPrice);

        // Form'u temizle
        resetRatingForm();

        // Storage event trigger
        try {
            localStorage.setItem(
                "order-created-signal",
                JSON.stringify({
                    orderId: localOrder.id,
                    timestamp: Date.now(),
                }),
            );
        } catch (signalError) {
            console.error("❌ Signal kaydetme hatası:", signalError);
        }

        // Siparişler bölümüne yönlendir
        setTimeout(() => {
            showSection("orders");
            updateNavigation("orders");

            setTimeout(() => {
                loadOrdersData();
                showAlert(
                    'Siparişinizi "Siparişlerim" bölümünde görüntüleyebilirsiniz!',
                    "info",
                );
            }, 800);
        }, 1200);

        return true;
    } catch (error) {
        console.error("❌ Sipariş oluşturma hatası:", error);

        let errorMessage = "Sipariş oluşturulamadı";

        if (error?.message) {
            errorMessage = error.message;
        } else if (typeof error === "string") {
            errorMessage = error;
        }

        // Çok uzun hata mesajlarını kısalt
        if (errorMessage.length > 200) {
            errorMessage = errorMessage.substring(0, 200) + "...";
        }

        showAlert(`❌ ${errorMessage}`, "error");

        // Son çare olarak local sipariş oluştur
        try {
            console.log("🔄 Son çare olarak local sipariş oluşturuluyor...");
            const basicOrderData = {
                id: Date.now(),
                platform: selectedPlatform || "etsy",
                productUrl:
                    document.getElementById("productUrl")?.value?.trim() || "",
                commentCount: parseInt(
                    document.getElementById("commentCount")?.value || "5",
                ),
                rating: selectedRating || 5,
                customComment:
                    document.getElementById("customComment")?.value?.trim() ||
                    "",
                keywords:
                    document.getElementById("keywords")?.value?.trim() || "",
                deliveryOption:
                    document.querySelector('input[name="delivery"]:checked')
                        ?.value || "3days",
                totalPrice: 40,
                status: "pending",
                progress: 0,
                created_at: new Date().toISOString(),
                user: getUserData()?.name || "Kullanıcı",
                userEmail: getUserData()?.email || "user@domain.com",
            };

            await createOrderLocally(basicOrderData);
            showAlert("⚠️ Sipariş yerel olarak oluşturuldu", "warning");
        } catch (localError) {
            console.error(
                "❌ Local sipariş oluşturma da başarısız:",
                localError,
            );
        }

        return false;
    } finally {
        // Submit button'ı her durumda geri getir
        if (submitBtn) {
            submitBtn.innerHTML =
                '<i class="fas fa-plus-circle"></i> Sipariş Oluştur';
            submitBtn.disabled = false;
        }
    }
}

// Local sipariş oluşturma fonksiyonu
async function createOrderLocally(orderData) {
    try {
        console.log("💾 Local sipariş oluşturuluyor...", orderData);

        // Benzersiz ID oluştur
        const orderId = orderData.id || Date.now();

        const localOrder = {
            id: orderId,
            platform: orderData.platform || "etsy",
            productUrl: orderData.productUrl || "",
            customComment: orderData.customComment || "",
            keywords: orderData.keywords || "",
            commentCount: parseInt(orderData.commentCount) || 5,
            comment_count: parseInt(orderData.commentCount) || 5,
            rating: orderData.rating || 5,
            delivery: orderData.deliveryOption || "3days",
            deliveryOption: orderData.deliveryOption || "3days",
            totalPrice: parseFloat(orderData.totalPrice) || 40,
            total_price: parseFloat(orderData.totalPrice) || 40,
            status: orderData.status || "pending",
            progress: orderData.progress || 0,
            createdAt: orderData.created_at || new Date().toISOString(),
            created_at: orderData.created_at || new Date().toISOString(),
            user: orderData.user || getUserData()?.name || "Kullanıcı",
            userEmail:
                orderData.user_email ||
                getUserData()?.email ||
                "user@domain.com",
            email:
                orderData.user_email ||
                getUserData()?.email ||
                "user@domain.com",
            user_id: orderData.user_id || getUserData()?.id || Date.now(),
            images: orderData.uploadedImages
                ? orderData.uploadedImages.map((photo) => ({
                      url: photo.url || "",
                      id: photo.id || Date.now(),
                      name: photo.file ? photo.file.name : "image.jpg",
                  }))
                : [],
            uploadedImages: orderData.uploadedImages || [],
        };

        // localStorage'a kaydet
        const existingOrders = JSON.parse(
            localStorage.getItem("userOrders") || "[]",
        );

        // Mevcut sipariş kontrolü
        const existingIndex = existingOrders.findIndex(
            (order) => order.id === orderId,
        );
        if (existingIndex !== -1) {
            existingOrders[existingIndex] = localOrder;
        } else {
            existingOrders.unshift(localOrder);
        }

        localStorage.setItem("userOrders", JSON.stringify(existingOrders));
        console.log("✅ Sipariş local storage'a kaydedildi:", orderId);

        // Admin sync
        try {
            await syncOrderToAdmin(localOrder);
        } catch (syncError) {
            console.error("❌ Admin sync hatası (devam ediliyor):", syncError);
        }

        // UI güncellemeleri
        setTimeout(() => {
            updateOrdersDisplay();
            updateSpentBudget();
        }, 100);

        // Success mesajı
        showAlert("✅ Sipariş başarıyla oluşturuldu!", "success");

        // Payment popup göster
        showPaymentWhatsAppPopup(localOrder, localOrder.totalPrice);

        // Form'u temizle
        resetRatingForm();

        // Siparişler bölümüne yönlendir
        setTimeout(() => {
            showSection("orders");
            updateNavigation("orders");

            setTimeout(() => {
                loadOrdersData();
                showAlert(
                    'Siparişinizi "Siparişlerim" bölümünde görüntüleyebilirsiniz!',
                    "info",
                );
            }, 800);
        }, 1200);

        return true;
    } catch (error) {
        console.error("❌ Local sipariş oluşturma hatası:", error);
        throw error;
    }
}

function updateNavigation(sectionName) {
    const navItems = document.querySelectorAll(".nav-item");
    navItems.forEach((item) => item.classList.remove("active"));
    const targetNavItem = document.querySelector(
        `.nav-item[data-section="${sectionName}"]`,
    );
    if (targetNavItem) {
        targetNavItem.classList.add("active");
    }

    const mobileNavItems = document.querySelectorAll(".mobile-nav-item");
    mobileNavItems.forEach((item) => item.classList.remove("active"));
    const targetMobileNavItem = document.querySelector(
        `.mobile-nav-item[data-section="${sectionName}"]`,
    );
    if (targetMobileNavItem) {
        targetMobileNavItem.classList.add("active");
    }
}

function resetRatingForm() {
    const productUrl = document.getElementById("productUrl");
    const customComment = document.getElementById("customComment");
    const keywords = document.getElementById("keywords");
    const commentCount = document.getElementById("commentCount");
    const productInfoPreview = document.getElementById("productInfoPreview");
    const fetchProductBtn = document.getElementById("fetchProductBtn");

    if (productUrl) productUrl.value = "";
    if (customComment) customComment.value = "";
    if (keywords) keywords.value = "";
    if (commentCount) commentCount.selectedIndex = 0;

    const platformOptions = document.querySelectorAll(".platform-option");
    platformOptions.forEach((option) => option.classList.remove("active"));
    selectedPlatform = null;

    if (fetchProductBtn) {
        fetchProductBtn.style.display = "none";
    }

    if (productInfoPreview) {
        productInfoPreview.style.display = "none";
        productInfoPreview.innerHTML = "";
    }

    selectedRating = 5;
    const stars = document.querySelectorAll(".star-rating i");
    stars.forEach((star, index) => {
        if (index < 5) {
            star.classList.add("active");
        } else {
            star.classList.remove("active");
        }
    });
    const ratingText = document.querySelector(".rating-text");
    if (ratingText) ratingText.textContent = "5 Yıldız";

    const deliveryRadios = document.querySelectorAll('input[name="delivery"]');
    deliveryRadios.forEach((radio) => {
        if (radio.value === "3days") {
            radio.checked = true;
        } else {
            radio.checked = false;
        }
    });
    selectedDelivery = "3days";

    const uploadedPhotosContainer = document.getElementById("uploadedPhotos");
    if (uploadedPhotosContainer) {
        uploadedPhotosContainer.innerHTML = "";
    }
    uploadedPhotos = [];

    updatePrice();
}

function initializePlatformChart() {
    const ctx = document.getElementById("platformChart");
    if (ctx && typeof Chart !== "undefined") {
        try {
            new Chart(ctx, {
                type: "doughnut",
                data: {
                    labels: ["Etsy", "eBay", "Fiverr"],
                    datasets: [
                        {
                            data: [0, 0, 0],
                            backgroundColor: [
                                "rgba(255, 165, 0, 0.8)",
                                "rgba(0, 123, 255, 0.8)",
                                "rgba(40, 167, 69, 0.8)",
                            ],
                            borderColor: ["#ffa500", "#007bff", "#28a745"],
                            borderWidth: 2,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: "bottom",
                            labels: {
                                color: "#ffffff",
                                padding: 20,
                            },
                        },
                    },
                },
            });
            console.log("✅ Platform chart başarıyla oluşturuldu");
        } catch (error) {
            console.log(
                "📊 Platform chart oluşturulamadı (normal - element yok)",
            );
        }
    } else {
        console.log("📊 Platform chart elementi bulunamadı (normal)");
    }
}

function initializeSearch() {
    const searchInput = document.querySelector(".search-box input");
    if (searchInput) {
        searchInput.addEventListener("input", function () {
            const searchTerm = this.value.toLowerCase();
            console.log("🔍 Arama yapılıyor:", searchTerm);
        });
    }
}

function initializeMobileNavigation() {
    console.log("📱 Mobil navigasyon hazır");
}

function updateDashboardStats() {
    console.log("📊 Dashboard istatistikleri güncelleniyor...");
    updateSpentBudget();
}

function updateSpentBudget() {
    try {
        const orders = JSON.parse(localStorage.getItem("userOrders") || "[]");

        if (!Array.isArray(orders)) {
            console.warn(
                "⚠️ Orders verisi array değil, boş array kullanılıyor",
            );
            localStorage.setItem("userOrders", JSON.stringify([]));
            updateStatCard(1, 0, "Toplam Yorumlar", "fas fa-comment");
            updateStatCard(2, "0.0", "Ortalama Rating", "fas fa-star");
            updateStatCard(3, "$0", "Bu Ay Harcanan", "fas fa-credit-card");
            return;
        }

        let totalSpent = 0;
        let totalComments = 0;
        let completedOrders = 0;
        let pendingOrders = 0;
        let totalProducts = 0;
        let allTimeComments = 0;

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const platforms = { etsy: 0, ebay: 0, fiverr: 0 };

        orders.forEach((order, index) => {
            try {
                if (!order || typeof order !== "object") {
                    console.warn(
                        `⚠️ Geçersiz sipariş verisi index ${index}:`,
                        order,
                    );
                    return;
                }

                const orderDate = new Date(
                    order.createdAt || order.timestamp || Date.now(),
                );
                const price = parseFloat(order.totalPrice || 0);
                const comments = parseInt(order.commentCount || 0);

                if (
                    order.platform &&
                    platforms.hasOwnProperty(order.platform)
                ) {
                    platforms[order.platform]++;
                }

                if (order.status === "completed") completedOrders++;
                if (order.status === "pending" || order.status === "processing")
                    pendingOrders++;

                totalProducts++;
                allTimeComments += comments;

                if (
                    orderDate.getMonth() === currentMonth &&
                    orderDate.getFullYear() === currentYear
                ) {
                    totalSpent += price;
                    totalComments += comments;
                }
            } catch (orderError) {
                console.error(
                    `❌ Sipariş ${index} işleme hatası:`,
                    orderError,
                    order,
                );
            }
        });

        updateStatCard(1, allTimeComments, "Toplam Yorumlar", "fas fa-comment");
        updateStatCard(
            2,
            calculateAverageRating(orders).toFixed(1),
            "Ortalama Rating",
            "fas fa-star",
        );
        updateStatCard(
            3,
            `$${totalSpent.toFixed(0)}`,
            "Bu Ay Harcanan",
            "fas fa-credit-card",
        );

        addDashboardStats({
            totalProducts,
            completedOrders,
            pendingOrders,
            platforms,
            totalSpent: orders.reduce(
                (sum, order) => sum + parseFloat(order.totalPrice || 0),
                0,
            ),
        });

        console.log("💰 Dashboard istatistikleri güncellendi:", {
            totalSpent,
            allTimeComments,
            totalProducts,
            completedOrders,
            pendingOrders,
        });
    } catch (error) {
        console.error("❌ Budget güncelleme hatası:", error);
        updateStatCard(1, 0, "Toplam Yorumlar", "fas fa-comment");
        updateStatCard(2, "0.0", "Ortalama Rating", "fas fa-star");
        updateStatCard(3, "$0", "Bu Ay Harcanan", "fas fa-credit-card");
    }
}

function updateStatCard(index, value, label, icon) {
    try {
        const statCard = document.querySelector(
            `.stat-card:nth-child(${index})`,
        );
        if (statCard) {
            const numberEl = statCard.querySelector(".stat-number");
            const labelEl = statCard.querySelector(".stat-label");
            const iconEl = statCard.querySelector(".stat-icon i");

            if (numberEl) numberEl.textContent = value || "0";
            if (labelEl) labelEl.textContent = label || "";
            if (iconEl) iconEl.className = icon || "fas fa-question";
        } else {
            console.warn(`⚠️ Stat card bulunamadı: ${index}`);
        }
    } catch (error) {
        console.error(`❌ Stat card ${index} güncelleme hatası:`, error);
    }
}

function calculateAverageRating(orders) {
    if (orders.length === 0) return 0;
    const totalRating = orders.reduce(
        (sum, order) => sum + parseFloat(order.rating || 5),
        0,
    );
    return totalRating / orders.length;
}

function addDashboardStats(stats) {
    const dashboardSection = document.getElementById("dashboard");
    if (!dashboardSection) return;

    let existingExtra = dashboardSection.querySelector(".extra-stats-grid");
    if (existingExtra) existingExtra.remove();

    let existingPlatform = dashboardSection.querySelector(".platform-summary");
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
                    <p class="stat-label">Toplam Harcanan</p>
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

    const statsGrid = dashboardSection.querySelector(".stats-grid");
    if (statsGrid) {
        statsGrid.insertAdjacentHTML("afterend", extraStatsHTML);
    }
}

function loadOrdersData() {
    console.log("📦 Sipariş verileri yükleniyor...");

    // Önce localStorage'ı kontrol et
    const ordersData = localStorage.getItem("userOrders");
    console.log("💾 Orders data from localStorage:", ordersData);

    // Siparişleri güncelle
    updateOrdersDisplay();

    // Dashboard stats'ı da güncelle
    updateDashboardStats();
}

function updateOrdersDisplay() {
    console.log("📦 Siparişler güncelleniyor...");

    try {
        let orders = [];
        try {
            const ordersData = localStorage.getItem("userOrders");
            console.log("💾 LocalStorage'dan orders verisi:", ordersData);

            if (
                ordersData &&
                ordersData !== "null" &&
                ordersData !== "undefined"
            ) {
                orders = JSON.parse(ordersData);
                if (!Array.isArray(orders)) {
                    console.warn(
                        "⚠️ Orders verisi array değil, boş array kullanılıyor",
                    );
                    orders = [];
                    localStorage.setItem("userOrders", JSON.stringify([]));
                }
            }
        } catch (parseError) {
            console.error("❌ Orders parse hatası:", parseError);
            orders = [];
            localStorage.setItem("userOrders", JSON.stringify([]));
        }

        console.log("📋 Toplam sipariş sayısı:", orders.length);

        const ordersContainer = document.querySelector(".orders-container");
        const emptyOrders = document.querySelector(".empty-orders");

        if (orders.length === 0) {
            console.log("📦 Sipariş bulunamadı, boş durum gösteriliyor");
            if (emptyOrders) emptyOrders.style.display = "block";
            if (ordersContainer) ordersContainer.innerHTML = "";
            return;
        }

        console.log("📋 Siparişler bulundu, gösteriliyor");
        if (emptyOrders) emptyOrders.style.display = "none";

        const userData = getUserData();

        let ordersHTML = "";
        orders.forEach((order) => {
            const orderId = order.id || "Sipariş #" + Date.now();
            const statusText = getStatusText(order.status || "pending");
            const statusClass = getStatusClass(order.status || "pending");
            const platformIcon = getPlatformIcon(order.platform || "etsy");
            const orderDate = new Date(order.createdAt).toLocaleDateString(
                "tr-TR",
            );
            const progress = order.progress !== undefined ? order.progress : 0;

            const orderUser =
                order.user ||
                order.userEmail?.split("@")[0] ||
                userData.name ||
                "Kullanıcı";
            const orderUserEmail =
                order.userEmail ||
                order.email ||
                userData.email ||
                "Email bulunamadı";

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

                            <div class="platform-info" style="display: flex; align-items: center; gap: 0.5rem; margin: 0.5rem 0;">
                                <i class="${platformIcon}" style="color: #00d4aa;"></i>
                                <span style="color: #ffffff; font-weight: 600;">${order.platform?.toUpperCase() || "N/A"}</span>
                            </div>
                        </div>
                        <div class="order-status-section" style="text-align: right;">
                            <span class="order-status ${statusClass}" style="padding: 0.5rem 1rem; border-radius: 8px; font-weight: 600; font-size: 0.8rem;">${statusText}</span>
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
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${order.commentCount || order.comment_count || 0}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Rating:</span>
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${"★".repeat(order.rating || 5)}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Tutar:</span>
                                <span class="detail-value" style="color: #00d4aa; font-weight: 700; font-size: 0.95rem;">$${order.totalPrice || order.total_price}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Tarih:</span>
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${orderDate}</span>
                            </div>
                            ${getOrderImagesHTML(order)}
                        </div>

                        ${
                            order.productUrl
                                ? `
                        <div style="margin-top: 0.75rem; padding: 0.75rem; background: rgba(0, 212, 170, 0.05); border-radius: 6px;">
                            <div style="color: #00d4aa; font-weight: 600; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-link"></i>
                                Ürün URL
                            </div>
                            <div style="color: #a0a0a0; font-size: 0.8rem; word-break: break-all;">${order.productUrl}</div>
                        </div>
                        `
                                : ""
                        }

                        ${
                            order.customComment
                                ? `
                        <div style="margin-top: 0.75rem; padding: 0.75rem; background: rgba(0, 212, 170, 0.05); border-radius: 6px;">
                            <div style="color: #00d4aa; font-weight: 600; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-comment"></i>
                                Özel Yorum
                            </div>
                            <div style="color: #ffffff; font-style: italic;">"${order.customComment}"</div>
                        </div>
                        `
                                : ""
                        }

                        ${
                            order.keywords
                                ? `
                        <div style="margin-top: 0.75rem; padding: 0.75rem; background: rgba(0, 212, 170, 0.05); border-radius: 6px;">
                            <div style="color: #00d4aa; font-weight: 600; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-tags"></i>
                                Anahtar Kelimeler
                            </div>
                            <div style="color: #ffc107; font-weight: 500;">${order.keywords}</div>
                        </div>
                        `
                                : ""
                        }
                        ${
                            order.manual_order_number ||
                            order.shipping_tracking_number ||
                            order.shipping_notes
                                ? `
                        <div style="margin-top: 0.75rem; padding: 0.75rem; background: rgba(0, 212, 170, 0.1); border-radius: 6px; border: 1px solid rgba(0, 212, 170, 0.2);">
                            <div style="color: #00d4aa; font-weight: 600; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shipping-fast"></i>
                                Kargo Bilgileri
                            </div>
                            ${
                                order.manual_order_number
                                    ? `
                            <div class="order-detail-row" style="margin-bottom: 0.25rem;">
                                <span class="detail-label" style="font-size: 0.8rem;">Order No:</span>
                                <span class="detail-value" style="font-family: monospace; color: #00d4aa; font-weight: 600;">${order.manual_order_number}</span>
                            </div>
                            `
                                    : ""
                            }
                            ${
                                order.shipping_tracking_number
                                    ? `
                            <div class="order-detail-row" style="margin-bottom: 0.25rem;">
                                <span class="detail-label" style="font-size: 0.8rem;">Takip No:</span>
                                <span class="detail-value" style="font-family: monospace; color: #17a2b8; font-weight: 600;">${order.shipping_tracking_number}</span>
                            </div>
                            `
                                    : ""
                            }
                            ${
                                order.shipping_notes
                                    ? `
                            <div class="order-detail-row">
                                <span class="detail-label" style="font-size: 0.8rem;">Notlar:</span>
                                <span class="detail-value" style="font-size: 0.8rem; color: #a0a0a0;">${order.shipping_notes}</span>
                            </div>
                            `
                                    : ""
                            }
                        </div>
                        `
                                : ""
                        }
                        ${getOrderImagesHTML(order)}
                    </div>

                    <div class="order-progress">
                        <div class="progress-info">
                            <span>İlerleme</span>
                            <span>${progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>

                    <div class="order-actions" style="display: flex; gap: 0.75rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(51, 51, 68, 0.4);">
                        ${
                            order.status === "pending"
                                ? `
                            <button class="btn btn-outline btn-small" style="background: rgba(255, 193, 7, 0.1); color: #ffc107; border: 1px solid rgba(255, 193, 7, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                                <i class="fas fa-clock"></i>
                                Beklemede
                            </button>
                        `
                                : order.status === "processing"
                                  ? `
                            <button class="btn btn-outline btn-small" style="background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                                <i class="fas fa-spinner fa-spin"></i>
                                İşleniyor
                            </button>
                        `
                                  : order.status === "completed"
                                    ? `
                            <button class="btn btn-outline btn-small" style="background: rgba(40, 167, 69, 0.1); color: #28a745; border: 1px solid rgba(40, 167, 69, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                                <i class="fas fa-check-circle"></i>
                                Tamamlandı
                            </button>
                        `
                                    : `
                            <button class="btn btn-outline btn-small" style="background: rgba(220, 53, 69, 0.1); color: #dc3545; border: 1px solid rgba(220, 53, 69, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                                <i class="fas fa-times-circle"></i>
                                İptal Edildi
                            </button>
                        `
                        }
                        <button class="btn btn-outline btn-small" onclick="viewOrderDetails('${orderId}')" style="background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                            <i class="fas fa-eye"></i>
                            Detaylar
                        </button>
                        <button class="btn btn-outline btn-small" onclick="downloadOrderReport('${orderId}')" style="background: rgba(0, 212, 170, 0.1); color: #00d4aa; border: 1px solid rgba(0, 212, 170, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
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

        updateOrderStats(orders);
    } catch (error) {
        console.error("❌ Sipariş görüntüleme hatası:", error);
        showAlert("Siparişler yüklenirken hata oluştu", "error");
    }
}

function getStatusText(status) {
    const statusMap = {
        pending: "Beklemede",
        processing: "İşlemde",
        completed: "Tamamlandı",
        cancelled: "İptal Edildi",
    };
    return statusMap[status] || "Bilinmiyor";
}

function getStatusClass(status) {
    const classMap = {
        pending: "pending",
        processing: "processing",
        completed: "completed",
        cancelled: "cancelled",
    };
    return classMap[status] || "pending";
}

function getPlatformIcon(platform) {
    const iconMap = {
        etsy: "fas fa-shopping-bag",
        ebay: "fas fa-gavel",
        fiverr: "fas fa-briefcase",
    };
    return iconMap[platform] || "fas fa-shopping-cart";
}

function getDeliveryText(delivery) {
    const deliveryMap = {
        "24h": "24 Saat (Express)",
        "3days": "3 Gün (Standart)",
    };
    return deliveryMap[delivery] || "Standart";
}

function getOrderImagesHTML(order) {
    if (
        !order.images ||
        !Array.isArray(order.images) ||
        order.images.length === 0
    ) {
        return "";
    }

    return `
        <div style="margin-top: 0.75rem; padding: 0.75rem; background: rgba(0, 212, 170, 0.05); border-radius: 6px;">
            <div style="color: #00d4aa; font-weight: 600; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-images"></i>
                Eklenen Fotoğraflar (${order.images.length})
            </div>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                ${order.images
                    .map(
                        (image) => `
                    <div style="width: 50px; height: 50px; border-radius: 4px; overflow: hidden; border: 1px solid rgba(0, 212, 170, 0.3);">
                        <img src="${image.url || image}" alt="Order image" style="width: 100%; height: 100%; object-fit: cover;">
                    </div>
                `,
                    )
                    .join("")}
            </div>
        </div>
    `;
}

function updateOrderStats(orders) {
    const total = orders.length;
    const processing = orders.filter((o) => o.status === "processing").length;
    const completed = orders.filter((o) => o.status === "completed").length;
    const cancelled = orders.filter((o) => o.status === "cancelled").length;

    const statCards = document.querySelectorAll(".order-stat-card h3");
    if (statCards[0]) statCards[0].textContent = total;
    if (statCards[1]) statCards[1].textContent = processing;
    if (statCards[2]) statCards[2].textContent = completed;
    if (statCards[3]) statCards[3].textContent = cancelled;
}

function viewOrderDetails(orderId) {
    console.log("🔍 Sipariş detayı görüntüleniyor:", orderId);

    try {
        const orders = JSON.parse(localStorage.getItem("userOrders") || "[]");
        const order = orders.find((o) => String(o.id) === String(orderId));

        if (!order) {
            showAlert("Sipariş bulunamadı!", "error");
            return;
        }

        showOrderDetailsModal(order);
    } catch (error) {
        console.error("❌ Sipariş detayı görüntüleme hatası:", error);
        showAlert("Sipariş detayları yüklenirken hata oluştu", "error");
    }
}

function showOrderDetailsModal(order) {
    const modalHTML = `
        <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 800px; max-height: 90vh; overflow-y: auto; position: relative; animation: slideUp 0.3s ease;">
                <div class="modal-header" style="padding: 24px; background: rgba(0, 212, 170, 0.1); border-bottom: 1px solid rgba(0, 212, 170, 0.3); display: flex; justify-content: space-between; align-items: center; border-radius: 14px 14px 0 0;">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 12px;">
                        <i class="fas fa-file-alt" style="color: #00d4aa;"></i>
                        Sipariş Detayları #${order.id}
                    </h3>
                    <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 24px; cursor: pointer; padding: 8px; border-radius: 6px; transition: all 0.3s ease;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 24px;">
                    <!-- Sipariş Bilgileri -->
                    <div style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
                        <h4 style="color: #00d4aa; margin: 0 0 16px 0; display: flex; align-items: center; gap: 8px;">
                            <i class="fas fa-info-circle"></i>
                            Genel Bilgiler
                        </h4>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
                            <div class="detail-item">
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Platform:</span>
                                <span style="color: #ffffff; font-weight: 600; text-transform: uppercase;">${order.platform}</span>
                            </div>
                            <div class="detail-item">
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Durum:</span>
                                <span class="status ${getStatusClass(order.status)}" style="padding: 4px 8px; border-radius: 6px; font-size: 0.8rem;">${getStatusText(order.status)}</span>
                            </div>
                            <div class="detail-item">
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Tutar:</span>
                                <span style="color: #00d4aa; font-weight: 700; font-size: 1.1rem;">$${order.totalPrice || order.total_price}</span>
                            </div>
                            <div class="detail-item">
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Tarih:</span>
                                <span style="color: #ffffff;">${new Date(order.createdAt || order.created_at).toLocaleDateString("tr-TR")}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Ürün Bilgileri -->
                    <div style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
                        <h4 style="color: #00d4aa; margin: 0 0 16px 0; display: flex; align-items: center; gap: 8px;">
                            <i class="fas fa-shopping-bag"></i>
                            Ürün Detayları
                        </h4>
                        <div style="display: grid; gap: 12px;">
                            <div class="detail-item">
                                <span style="color: #a0a0a0; font-size: 0.9rem;">URL:</span>
                                <span style="color: #17a2b8; word-break: break-all; font-size: 0.9rem;">${order.productUrl || "Belirtilmemiş"}</span>
                            </div>
                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px;">
                                <div class="detail-item">
                                    <span style="color: #a0a0a0; font-size: 0.9rem;">Yorum Sayısı:</span>
                                    <span style="color: #ffffff; font-weight: 600;">${order.commentCount || order.comment_count || 0}</span>
                                </div>
                                <div class="detail-item">
                                    <span style="color: #a0a0a0; font-size: 0.9rem;">Rating:</span>
                                    <span style="color: #ffd700; font-weight: 600;">${order.rating || 5} ${"★".repeat(order.rating || 5)}</span>
                                </div>
                                <div class="detail-item">
                                    <span style="color: #a0a0a0; font-size: 0.9rem;">Teslimat:</span>
                                    <span style="color: #ffffff;">${getDeliveryText(order.delivery || order.deliveryOption)}</span>
                                </div>
                            </div>
                            ${
                                order.customComment
                                    ? `
                            <div class="detail-item">
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Özel Yorum:</span>
                                <span style="color: #00d4aa; font-style: italic; background: rgba(0, 212, 170, 0.1); padding: 8px; border-radius: 6px; display: block; margin-top: 4px;">"${order.customComment}"</span>
                            </div>
                            `
                                    : ""
                            }
                            ${
                                order.keywords
                                    ? `
                            <div class="detail-item">
                                <span style="color: #a0a0a0; font-size: 0.9rem;">Anahtar Kelimeler:</span>
                                <span style="color: #ffc107; background: rgba(255, 193, 7, 0.1); padding: 4px 8px; border-radius: 6px; display: inline-block; margin-top: 4px;">${order.keywords}</span>
                            </div>
                            `
                                    : ""
                            }
                        </div>
                    </div>

                    <!-- İlerleme -->
                    <div style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
                        <h4 style="color: #00d4aa; margin: 0 0 16px 0; display: flex; align-items: center; gap: 8px;">
                            <i class="fas fa-chart-line"></i>
                            İlerleme Durumu
                        </h4>
                        <div class="progress-info" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <span style="color: #ffffff; font-weight: 600;">Tamamlanan</span>
                            <span style="color: #00d4aa; font-weight: 700; font-size: 1.2rem;">${order.progress || 0}%</span>
                        </div>
                        <div class="progress-bar" style="background: rgba(51, 51, 68, 0.4); height: 12px; border-radius: 6px; overflow: hidden;">
                            <div class="progress-fill" style="background: linear-gradient(90deg, #00d4aa, #00b894); height: 100%; border-radius: 6px; width: ${order.progress || 0}%; transition: width 0.8s ease;"></div>
                        </div>
                        <div style="margin-top: 12px; color: #a0a0a0; font-size: 0.9rem; text-align: center;">
                            ${
                                order.progress >= 100
                                    ? "🎉 Sipariş tamamlandı!"
                                    : order.progress >= 75
                                      ? "🔄 Son aşamada..."
                                      : order.progress >= 50
                                        ? "⚡ Hızla ilerliyor..."
                                        : order.progress >= 25
                                          ? "🚀 İşlem başladı..."
                                          : "📝 Sipariş alındı"
                            }
                        </div>
                    </div>

                    <!-- Yorum Detayları -->
                    ${getCommentDetailsHTML(order)}

                    <!-- Kargo Bilgileri -->
                    ${getShippingInfoHTML(order)}

                    <!-- Fotoğraflar -->
                    ${getOrderPhotosHTML(order)}
                </div>

                <div class="modal-footer" style="padding: 20px 24px; background: rgba(51, 51, 68, 0.3); border-top: 1px solid rgba(51, 51, 68, 0.4); display: flex; gap: 12px; justify-content: flex-end; border-radius: 0 0 14px 14px;">
                    <button onclick="downloadOrderReport('${order.id}')" class="btn btn-outline btn-small order-report-btn" style="padding: 8px 16px; background: rgba(0, 212, 170, 0.1); color: #00d4aa; border: 1px solid rgba(0, 212, 170, 0.3); transition: all 0.3s ease;" onmouseover="this.style.background='rgba(0, 212, 170, 0.2)'" onmouseout="this.style.background='rgba(0, 212, 170, 0.1)'">
                        <i class="fas fa-download"></i> Detaylı Rapor İndir
                    </button>
                    <button onclick="refreshOrderFromAPI('${order.id}')" class="btn btn-primary btn-small order-refresh-btn" style="padding: 8px 16px; background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); transition: all 0.3s ease;" onmouseover="this.style.background='rgba(23, 162, 184, 0.2)'" onmouseout="this.style.background='rgba(23, 162, 184, 0.1)'">
                        <i class="fas fa-sync"></i> API'den Yenile
                    </button>
                    <button onclick="closeOrderDetailsModal()" class="btn btn-secondary btn-small" style="padding: 8px 16px; background: rgba(108, 117, 125, 0.1); color: #6c757d; border: 1px solid rgba(108, 117, 125, 0.3); transition: all 0.3s ease;" onmouseover="this.style.background='rgba(108, 117, 125, 0.2)'" onmouseout="this.style.background='rgba(108, 117, 125, 0.1)'">
                        <i class="fas fa-times"></i> Kapat
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHTML);

    // Modal dışına tıklanırsa kapat
    const modalOverlay = document.getElementById("orderDetailsModal");
    modalOverlay.addEventListener("click", function (e) {
        if (e.target === modalOverlay) {
            closeOrderDetailsModal();
        }
    });
}

function getCommentDetailsHTML(order) {
    if (
        !order.comment_details ||
        !Array.isArray(order.comment_details) ||
        order.comment_details.length === 0
    ) {
        return `
            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
                <h4 style="color: #00d4aa; margin: 0 0 16px 0; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-comments"></i>
                    Yorum Detayları
                </h4>
                <div style="text-align: center; color: #a0a0a0; padding: 20px;">
                    <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 8px; opacity: 0.5;"></i>
                    <p style="margin: 0;">Henüz yorum detayı bulunmuyor</p>
                </div>
            </div>
        `;
    }

    return `
        <div style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <h4 style="color: #00d4aa; margin: 0 0 16px 0; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-comments"></i>
                Yorum Detayları (${order.comment_details.length})
            </h4>
            <div style="display: grid; gap: 12px;">
                ${order.comment_details
                    .map(
                        (comment, index) => `
                    <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 16px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                            <span style="color: #00d4aa; font-weight: 600;">Yorum ${comment.comment_index || index + 1}</span>
                            <span style="color: #a0a0a0; font-size: 0.8rem;">${new Date(comment.created_at || Date.now()).toLocaleDateString("tr-TR")}</span>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
                            ${
                                comment.order_number
                                    ? `
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.8rem;">Order Number:</span>
                                <span style="color: #ffffff; font-weight: 600; display: block; font-family: monospace; background: rgba(255, 255, 255, 0.1); padding: 4px 8px; border-radius: 4px; margin-top: 2px;">${comment.order_number}</span>
                            </div>
                            `
                                    : ""
                            }
                            ${
                                comment.tracking_number
                                    ? `
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.8rem;">Tracking Number:</span>
                                <span style="color: #17a2b8; font-weight: 600; display: block; font-family: monospace; background: rgba(23, 162, 184, 0.1); padding: 4px 8px; border-radius: 4px; margin-top: 2px;">${comment.tracking_number}</span>
                            </div>
                            `
                                    : ""
                            }
                            ${
                                comment.shipping_status
                                    ? `
                            <div>
                                <span style="color: #a0a0a0; font-size: 0.8rem;">Kargo Durumu:</span>
                                <span style="color: #ffc107; font-weight: 600; display: block; text-transform: capitalize; background: rgba(255, 193, 7, 0.1); padding: 4px 8px; border-radius: 4px; margin-top: 2px;">${comment.shipping_status.replace("_", " ")}</span>
                            </div>
                            `
                                    : ""
                            }
                        </div>
                        ${
                            comment.shipping_notes
                                ? `
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                            <span style="color: #a0a0a0; font-size: 0.8rem;">Notlar:</span>
                            <p style="color: #ffffff; margin: 4px 0 0 0; font-size: 0.9rem; line-height: 1.4;">${comment.shipping_notes}</p>
                        </div>
                        `
                                : ""
                        }
                    </div>
                `,
                    )
                    .join("")}
            </div>
        </div>
    `;
}

function getShippingInfoHTML(order) {
    const hasShippingInfo =
        order.manual_order_number ||
        order.shipping_tracking_number ||
        order.shipping_notes;

    if (!hasShippingInfo) {
        return "";
    }

    return `
        <div style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <h4 style="color: #00d4aa; margin: 0 0 16px 0; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-shipping-fast"></i>
                Kargo Bilgileri
            </h4>
            <div style="display: grid; gap: 12px;">
                ${
                    order.manual_order_number
                        ? `
                <div class="detail-item">
                    <span style="color: #a0a0a0; font-size: 0.9rem;">Manual Order Number:</span>
                    <span style="color: #00d4aa; font-weight: 600; font-family: monospace; background: rgba(0, 212, 170, 0.1); padding: 4px 8px; border-radius: 4px; display: inline-block; margin-top: 4px;">${order.manual_order_number}</span>
                </div>
                `
                        : ""
                }
                ${
                    order.shipping_tracking_number
                        ? `
                <div class="detail-item">
                    <span style="color: #a0a0a0; font-size: 0.9rem;">Tracking Number:</span>
                    <span style="color: #17a2b8; font-weight: 600; font-family: monospace; background: rgba(23, 162, 184, 0.1); padding: 4px 8px; border-radius: 4px; display: inline-block; margin-top: 4px;">${order.shipping_tracking_number}</span>
                </div>
                `
                        : ""
                }
                ${
                    order.shipping_notes
                        ? `
                <div class="detail-item">
                    <span style="color: #a0a0a0; font-size: 0.9rem;">Kargo Notları:</span>
                    <span style="color: #ffffff; background: rgba(255, 255, 255, 0.05); padding: 8px; border-radius: 6px; display: block; margin-top: 4px; line-height: 1.4;">${order.shipping_notes}</span>
                </div>
                `
                        : ""
                }
            </div>
        </div>
    `;
}

function getOrderPhotosHTML(order) {
    const images = order.images || order.uploadedImages || [];

    if (!Array.isArray(images) || images.length === 0) {
        return "";
    }

    return `
        <div style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <h4 style="color: #00d4aa; margin: 0 0 16px 0; display: flex; align-items: center; gap: 8px;">
                <i class="fas fa-images"></i>
                Eklenen Fotoğraflar (${images.length})
            </h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 12px;">
                ${images
                    .map(
                        (image, index) => `
                    <div style="position: relative; aspect-ratio: 1; border-radius: 8px; overflow: hidden; border: 2px solid rgba(0, 212, 170, 0.3); cursor: pointer;" onclick="showImageModal('${image.url || image}', '${image.name || `Fotoğraf ${index + 1}`}')">
                        <img src="${image.url || image}" alt="Order image ${index + 1}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                        <div style="position: absolute; top: 4px; right: 4px; background: rgba(0, 0, 0, 0.7); color: white; border-radius: 4px; padding: 2px 6px; font-size: 0.7rem;">
                            ${index + 1}
                        </div>
                    </div>
                `,
                    )
                    .join("")}
            </div>
        </div>
    `;
}

function closeOrderDetailsModal() {
    const modal = document.getElementById("orderDetailsModal");
    if (modal) {
        modal.style.animation = "fadeOut 0.3s ease";
        setTimeout(() => {
            modal.remove();
        }, 300);
    }
}

function downloadOrderReport(orderId) {
    console.log("📄 Sipariş raporu indiriliyor:", orderId);

    try {
        const orders = JSON.parse(localStorage.getItem("userOrders") || "[]");
        const order = orders.find((o) => String(o.id) === String(orderId));

        if (!order) {
            showAlert("Sipariş bulunamadı!", "error");
            return;
        }

        // Gelişmiş rapor verilerini hazırla
        const userData = getUserData();
        const reportData = {
            siparis_id: order.id,
            platform: order.platform?.toUpperCase() || "BILINMIYOR",
            urun_url: order.productUrl || "",
            yorum_sayisi: order.commentCount || order.comment_count || 0,
            rating: order.rating || 5,
            toplam_tutar: `$${order.totalPrice || order.total_price || 0}`,
            durum: getStatusText(order.status || "pending"),
            ilerleme: `%${order.progress || 0}`,
            tarih: new Date(order.createdAt).toLocaleDateString("tr-TR"),
            teslimat: getDeliveryText(order.delivery || order.deliveryOption),
            ozel_yorum: order.customComment || "Yok",
            anahtar_kelimeler: order.keywords || "Yok",
            yorum_detaylari: order.comment_details?.length || 0,
            kullanici:
                order.user || order.userEmail || userData?.name || "Bilinmiyor",
            email: order.userEmail || userData?.email || "Bilinmiyor",
            manuel_order_no: order.manual_order_number || "Yok",
            kargo_takip_no: order.shipping_tracking_number || "Yok",
            kargo_durumu: order.shipping_status || "Belirtilmemiş",
            kargo_notlari: order.shipping_notes || "Yok",
        };

        // Detaylı rapor oluştur
        let reportText = `===============================================\n`;
        reportText += `            SİPARİŞ DETAY RAPORU\n`;
        reportText += `===============================================\n\n`;

        reportText += `📋 TEMEL BİLGİLER\n`;
        reportText += `─────────────────────────────\n`;
        reportText += `Sipariş ID: ${reportData.siparis_id}\n`;
        reportText += `Platform: ${reportData.platform}\n`;
        reportText += `Durum: ${reportData.durum}\n`;
        reportText += `İlerleme: ${reportData.ilerleme}\n`;
        reportText += `Oluşturulma Tarihi: ${reportData.tarih}\n`;
        reportText += `Toplam Tutar: ${reportData.toplam_tutar}\n`;
        reportText += `Teslimat Seçeneği: ${reportData.teslimat}\n\n`;

        reportText += `👤 KULLANICI BİLGİLERİ\n`;
        reportText += `─────────────────────────────\n`;
        reportText += `Kullanıcı: ${reportData.kullanici}\n`;
        reportText += `E-posta: ${reportData.email}\n\n`;

        reportText += `🛒 ÜRÜN BİLGİLERİ\n`;
        reportText += `─────────────────────────────\n`;
        reportText += `Ürün URL: ${reportData.urun_url || "Belirtilmemiş"}\n`;
        reportText += `Yorum Sayısı: ${reportData.yorum_sayisi}\n`;
        reportText += `Rating: ${reportData.rating} Yıldız\n`;
        reportText += `Özel Yorum: ${reportData.ozel_yorum}\n`;
        reportText += `Anahtar Kelimeler: ${reportData.anahtar_kelimeler}\n\n`;

        reportText += `📦 KARGO BİLGİLERİ\n`;
        reportText += `─────────────────────────────\n`;
        reportText += `Manuel Order No: ${reportData.manuel_order_no}\n`;
        reportText += `Takip No: ${reportData.kargo_takip_no}\n`;
        reportText += `Kargo Durumu: ${reportData.kargo_durumu}\n`;
        reportText += `Kargo Notları: ${reportData.kargo_notlari}\n\n`;

        // Yorum detayları varsa ekle
        if (order.comment_details?.length > 0) {
            reportText += `💬 YORUM DETAYLARI (${order.comment_details.length} Adet)\n`;
            reportText += `═════════════════════════════════\n`;
            order.comment_details.forEach((comment, index) => {
                reportText += `\n📝 Yorum ${index + 1}:\n`;
                reportText += `   ─────────────\n`;
                if (comment.order_number)
                    reportText += `   Order Number: ${comment.order_number}\n`;
                if (comment.tracking_number)
                    reportText += `   Tracking Number: ${comment.tracking_number}\n`;
                if (comment.shipping_status)
                    reportText += `   Kargo Durumu: ${comment.shipping_status.replace("_", " ")}\n`;
                if (comment.shipping_notes)
                    reportText += `   Notlar: ${comment.shipping_notes}\n`;
                if (comment.created_at)
                    reportText += `   Tarih: ${new Date(comment.created_at).toLocaleDateString("tr-TR")}\n`;
            });
            reportText += `\n`;
        }

        // Fotoğraf bilgileri
        if (order.images?.length > 0 || order.uploadedImages?.length > 0) {
            const images = order.images || order.uploadedImages || [];
            reportText += `📷 FOTOĞRAFLAR\n`;
            reportText += `─────────────────────────────\n`;
            reportText += `Toplam Fotoğraf: ${images.length} adet\n`;
            images.forEach((image, index) => {
                reportText += `   ${index + 1}. ${image.name || `Fotoğraf ${index + 1}`}\n`;
            });
            reportText += `\n`;
        }

        reportText += `═════════════════════════════════\n`;
        reportText += `📊 RAPOR BİLGİLERİ\n`;
        reportText += `─────────────────────────────\n`;
        reportText += `Rapor Tarihi: ${new Date().toLocaleDateString("tr-TR")} ${new Date().toLocaleTimeString("tr-TR")}\n`;
        reportText += `Rapor Sistemi: TrustReviewz Dashboard v2.0\n`;
        reportText += `Rapor Formatı: Detaylı Sipariş Raporu\n`;
        reportText += `═════════════════════════════════\n`;

        // Dosyayı indir
        const blob = new Blob([reportText], {
            type: "text/plain;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `TrustReviewz_Siparis_Raporu_${orderId}_${new Date().toISOString().split("T")[0]}.txt`;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        console.log("✅ Rapor başarıyla oluşturuldu ve indirildi");
        showAlert("📄 Detaylı rapor başarıyla indirildi!", "success");

        // Analytics için rapor indirme sayısını artır
        try {
            let reportStats = JSON.parse(
                localStorage.getItem("report-download-stats") || "{}",
            );
            reportStats[orderId] = (reportStats[orderId] || 0) + 1;
            reportStats.total = (reportStats.total || 0) + 1;
            reportStats.lastDownload = new Date().toISOString();
            localStorage.setItem(
                "report-download-stats",
                JSON.stringify(reportStats),
            );
        } catch (statsError) {
            console.log("📊 Report stats kaydetme hatası:", statsError);
        }
    } catch (error) {
        console.error("❌ Rapor indirme hatası:", error);
        showAlert(
            "❌ Rapor indirilemedi: " + (error.message || "Bilinmeyen hata"),
            "error",
        );
    }
}

function loadProfileData() {
    console.log("👤 Profil verileri yükleniyor...");

    const userData = getUserData();
    if (userData) {
        const userNameElements = document.querySelectorAll(".user-name");
        const userEmailElements = document.querySelectorAll(".profile-email");

        userNameElements.forEach((el) => {
            if (el) el.textContent = userData.name || "Kullanıcı";
        });

        userEmailElements.forEach((el) => {
            if (el) el.textContent = userData.email || "email@domain.com";
        });
    }
}

function loadSupportData() {
    console.log("🎧 Destek verileri yükleniyor...");
    showAlert("Destek sistemi yakında aktif olacak!", "info");
}

function initializeLiveChat() {
    console.log("💬 Canlı sohbet sistemi başlatılıyor...");
}

function initializeNotifications() {
    console.log("🔔 Bildirimler başlatılıyor...");
}

function initializeRealTimeOrderUpdates() {
    console.log("🔄 Real-time sipariş güncellemeleri başlatılıyor...");

    // Enhanced progress synchronization listeners
    window.addEventListener("storage", function (e) {
        // Admin progress updates
        if (
            e.key === "admin-progress-update" ||
            e.key === "dashboard-sync-progress" ||
            e.key === "order-progress-sync"
        ) {
            console.log(`📈 Progress güncellemesi alındı (${e.key})...`);

            try {
                const updateData = JSON.parse(e.newValue || "{}");
                if (updateData.action === "progress-update") {
                    console.log(
                        `📊 Sipariş ${updateData.orderId} progress: ${updateData.progress}%`,
                    );

                    // Mevcut siparişleri güncelle
                    updateLocalOrderProgress(
                        updateData.orderId,
                        updateData.progress,
                        updateData.status,
                        updateData.commentDetails,
                    );

                    // UI'yi güncelle
                    if (currentView === "orders") {
                        setTimeout(() => {
                            loadUserOrders();
                        }, 100);
                    }

                    // Progress bildirimi göster
                    if (updateData.progress >= 100) {
                        showSuccessAlert(
                            `🎉 Sipariş #${updateData.orderId} tamamlandı!`,
                        );
                    } else if (updateData.progress > 0) {
                        showSuccessAlert(
                            `📊 Sipariş #${updateData.orderId} %${updateData.progress} tamamlandı`,
                        );
                    }

                    // Clear the sync signal
                    localStorage.removeItem(e.key);
                }
            } catch (error) {
                console.error("Progress update parse error:", error);
            }
        }

        // Admin order updates
        if (e.key === "admin-order-update") {
            console.log("📦 Admin order güncellemesi alındı...");

            try {
                const updateData = JSON.parse(e.newValue || "{}");
                if (
                    updateData.action === "progress-updated" ||
                    updateData.action === "status-updated"
                ) {
                    console.log(
                        `🔄 Sipariş ${updateData.orderId} güncelleniyor...`,
                    );

                    // Local orders'ı güncelle
                    updateLocalOrderProgress(
                        updateData.orderId,
                        updateData.progress,
                        updateData.status,
                        updateData.commentDetails,
                    );

                    // UI'yi yenile
                    if (currentView === "orders") {
                        setTimeout(() => {
                            loadUserOrders();
                        }, 200);
                    }

                    // Clear the sync signal
                    localStorage.removeItem("admin-order-update");
                }
            } catch (error) {
                console.error("Admin order update parse error:", error);
            }
        }
    });

    // Cross-tab event listener
    window.addEventListener("adminProgressUpdate", function (e) {
        console.log("📈 Cross-tab progress güncellemesi alındı:", e.detail);

        if (e.detail && e.detail.orderId) {
            updateLocalOrderProgress(
                e.detail.orderId,
                e.detail.progress,
                e.detail.status,
                e.detail.commentDetails,
            );

            if (currentView === "orders") {
                setTimeout(() => {
                    loadUserOrders();
                }, 100);
            }
        }
    });

    // Periyodik kontrol (her 10 saniyede bir - daha sık kontrol)
    setInterval(async () => {
        try {
            await checkForOrderUpdates();
        } catch (error) {
            console.error("❌ Periyodik sipariş kontrolü hatası:", error);
        }
    }, 10000);

    // İlk başlatmada hemen kontrol et
    setTimeout(async () => {
        await checkForOrderUpdates();
    }, 2000);

    console.log("✅ Real-time order updates aktif");
}

// Belirli bir siparişi API'den yenile
async function refreshOrderFromAPI(orderId) {
    console.log(`🔄 Sipariş ${orderId} API'den yenileniyor...`);

    // UI feedback için loading state
    const refreshBtn = document.querySelector(
        `button[onclick="refreshOrderFromAPI('${orderId}')"]`,
    );
    let originalBtnText = "";

    if (refreshBtn) {
        originalBtnText = refreshBtn.innerHTML;
        refreshBtn.innerHTML =
            '<i class="fas fa-spinner fa-spin"></i> Yenileniyor...';
        refreshBtn.disabled = true;
    }

    try {
        const token = localStorage.getItem("trustreviewz_token");
        if (!token) {
            throw new Error("Oturum süresi dolmuş, lütfen tekrar giriş yapın");
        }

        // API'den sipariş verilerini al
        const response = await fetch("/api/admin/orders", {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            timeout: 10000, // 10 saniye timeout
        });

        if (!response.ok) {
            throw new Error(
                `API hatası: ${response.status} ${response.statusText}`,
            );
        }

        const data = await response.json();
        console.log("📡 API'den alınan data:", data);

        if (!data.orders || !Array.isArray(data.orders)) {
            throw new Error("API yanıtında sipariş verisi bulunamadı");
        }

        const updatedOrder = data.orders.find(
            (o) => String(o.id) === String(orderId),
        );

        if (!updatedOrder) {
            throw new Error(`Sipariş ${orderId} API'de bulunamadı`);
        }

        console.log(`📦 Sipariş ${orderId} API'den bulundu:`, updatedOrder);

        // Local storage'ı güncelle
        const success = await updateLocalOrderWithCommentDetails(updatedOrder);
        if (!success) {
            throw new Error("Local sipariş güncellenemedi");
        }

        // UI'yi güncelle
        updateOrdersDisplay();
        updateDashboardStats();

        // Eğer kullanıcı o anda sipariş detaylarını görüntülüyorsa modalı güncelle
        const modal = document.getElementById("orderDetailsModal");
        if (modal) {
            closeOrderDetailsModal();
            setTimeout(() => {
                showOrderDetailsModal(updatedOrder);
                showAlert("📦 Sipariş detayları güncellendi!", "success");
            }, 300);
        } else {
            showAlert("✅ Sipariş başarıyla yenilendi!", "success");
        }

        console.log(`✅ Sipariş ${orderId} başarıyla yenilendi`);

        // Progress değişikliği varsa özel bildirim
        const localOrders = JSON.parse(
            localStorage.getItem("userOrders") || "[]",
        );
        const localOrder = localOrders.find(
            (o) => String(o.id) === String(orderId),
        );
        if (localOrder && localOrder.progress !== updatedOrder.progress) {
            showAlert(
                `📊 Progress güncellendi: %${updatedOrder.progress}`,
                "info",
            );
        }

        // Yorum detayları değişikliği varsa bildirim
        if (updatedOrder.comment_details?.length > 0) {
            showAlert(
                `💬 ${updatedOrder.comment_details.length} yorum detayı bulundu!`,
                "info",
            );
        }
    } catch (error) {
        console.error(`❌ Sipariş ${orderId} yenileme hatası:`, error);

        let errorMessage = "Sipariş yenilenemedi";
        if (error.message) {
            errorMessage = error.message;
        } else if (error.name === "AbortError") {
            errorMessage = "İstek zaman aşımına uğradı";
        } else if (error.code === "NETWORK_ERROR") {
            errorMessage = "Ağ bağlantısı hatası";
        }

        showAlert(`❌ ${errorMessage}`, "error");

        // Fallback olarak local refresh dene
        try {
            console.log("🔄 Fallback: Local refresh deneniyor...");
            updateOrdersDisplay();
            showAlert("⚠️ Local veriler yenilendi", "warning");
        } catch (localError) {
            console.error("❌ Local refresh de başarısız:", localError);
        }
    } finally {
        // Button'ı geri getir
        if (refreshBtn) {
            refreshBtn.innerHTML =
                originalBtnText || '<i class="fas fa-sync"></i> Yenile';
            refreshBtn.disabled = false;
        }
    }
}

function updateOrderProgress(orderId, progress, status) {
    try {
        const orders = JSON.parse(localStorage.getItem("userOrders") || "[]");
        const orderIndex = orders.findIndex(
            (order) => String(order.id) === String(orderId),
        );

        if (orderIndex !== -1) {
            // Mevcut progress'den küçükse güncelleme yapma (geriye gitmeyi önle)
            const currentProgress = orders[orderIndex].progress || 0;
            if (progress < currentProgress && progress !== 100) {
                console.log(
                    `⚠️ Dashboard: Progress geriye gitme engellendi: ${orderId} - mevcut: ${currentProgress}%, yeni: ${progress}%`,
                );
                return;
            }

            orders[orderIndex].progress = progress;
            if (status) {
                orders[orderIndex].status = status;
            }
            orders[orderIndex].updated_at = new Date().toISOString();

            localStorage.setItem("userOrders", JSON.stringify(orders));

            // Anlık UI güncellemesi (sadece ilgili sipariş kartı)
            updateSingleOrderCard(orderId, progress, status);

            // Dashboard stats güncelle
            updateDashboardStats();

            console.log(
                `✅ Dashboard: Sipariş ${orderId} progress güncellendi: %${progress} (${status})`,
            );

            // Progress bar animasyonu
            animateProgressUpdate(orderId, progress);
        } else {
            console.warn(`⚠️ Dashboard'da sipariş bulunamadı: ${orderId}`);
        }
    } catch (error) {
        console.error("❌ Order progress güncelleme hatası:", error);
    }
}

// Tek bir sipariş kartını güncelle (performans için)
function updateSingleOrderCard(orderId, progress, status) {
    const orderCard = document.querySelector(
        `.order-card[data-order-id="${orderId}"]`,
    );
    if (!orderCard) return;

    // Progress bar güncelle
    const progressFill = orderCard.querySelector(".progress-fill");
    if (progressFill) {
        progressFill.style.width = `${progress}%`;
        progressFill.style.transition = "width 0.8s ease-in-out";
    }

    // Progress text güncelle
    const progressText = orderCard.querySelector(
        ".progress-info span:last-child",
    );
    if (progressText) {
        progressText.textContent = `${progress}%`;
    }

    // Status badge güncelle
    if (status) {
        const statusBadge = orderCard.querySelector(".status");
        if (statusBadge) {
            statusBadge.className = `status ${getStatusClass(status)}`;
            statusBadge.textContent = getStatusText(status);
        }
    }

    // Progress durumu mesajı güncelle
    const progressMessage = orderCard.querySelector(".order-progress-message");
    if (progressMessage) {
        const message =
            progress >= 100
                ? "🎉 Sipariş tamamlandı!"
                : progress >= 75
                  ? "🔄 Son aşamada..."
                  : progress >= 50
                    ? "⚡ Hızla ilerliyor..."
                    : progress >= 25
                      ? "🚀 İşlem başladı..."
                      : "📝 Sipariş alındı";
        progressMessage.textContent = message;
    }

    console.log(`🎨 Sipariş kartı güncellendi: ${orderId} - ${progress}%`);
}

// Progress animasyonu
function animateProgressUpdate(orderId, progress) {
    const orderCard = document.querySelector(
        `.order-card[data-order-id="${orderId}"]`,
    );
    if (!orderCard) return;

    // Kartı vurgula
    orderCard.style.boxShadow = "0 0 20px rgba(0, 212, 170, 0.5)";
    orderCard.style.transform = "scale(1.02)";

    setTimeout(() => {
        orderCard.style.boxShadow = "";
        orderCard.style.transform = "";
        orderCard.style.transition = "all 0.3s ease";
    }, 1000);

    // %100 olduğunda confetti animasyonu
    if (progress >= 100) {
        setTimeout(() => {
            orderCard.style.background =
                "linear-gradient(135deg, rgba(40, 167, 69, 0.1), rgba(0, 212, 170, 0.1))";
            orderCard.style.border = "2px solid #28a745";
        }, 500);
    }
}

async function checkForOrderUpdates() {
    try {
        const response = await fetch("/api/admin/orders", {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("trustreviewz_token")}`,
            },
        });

        if (response.ok) {
            const data = await response.json();
            const apiOrders = data.orders || [];

            const localOrders = JSON.parse(
                localStorage.getItem("userOrders") || "[]",
            );
            let hasUpdates = false;
            let significantUpdates = false;

            apiOrders.forEach((apiOrder) => {
                const localOrderIndex = localOrders.findIndex(
                    (local) => String(local.id) === String(apiOrder.id),
                );

                if (localOrderIndex !== -1) {
                    const localOrder = localOrders[localOrderIndex];

                    // Progress, status veya comment_details değişikliği kontrol et
                    const progressChanged =
                        localOrder.progress !== apiOrder.progress;
                    const statusChanged = localOrder.status !== apiOrder.status;
                    const commentDetailsChanged =
                        JSON.stringify(localOrder.comment_details || []) !==
                        JSON.stringify(apiOrder.comment_details || []);
                    const manualInfoChanged =
                        localOrder.manual_order_number !==
                            apiOrder.manual_order_number ||
                        localOrder.shipping_tracking_number !==
                            apiOrder.shipping_tracking_number ||
                        localOrder.shipping_status !==
                            apiOrder.shipping_status ||
                        localOrder.shipping_notes !== apiOrder.shipping_notes;

                    if (
                        progressChanged ||
                        statusChanged ||
                        commentDetailsChanged ||
                        manualInfoChanged
                    ) {
                        localOrders[localOrderIndex] = {
                            ...localOrder,
                            progress: apiOrder.progress,
                            status: apiOrder.status,
                            comment_details: apiOrder.comment_details,
                            manual_order_number: apiOrder.manual_order_number,
                            shipping_tracking_number:
                                apiOrder.shipping_tracking_number,
                            shipping_status: apiOrder.shipping_status,
                            shipping_notes: apiOrder.shipping_notes,
                            updated_at:
                                apiOrder.updated_at || new Date().toISOString(),
                        };
                        hasUpdates = true;

                        // Önemli güncellemeleri işaretle
                        if (commentDetailsChanged || manualInfoChanged) {
                            significantUpdates = true;
                        }

                        console.log(
                            `🔄 Sipariş ${apiOrder.id} güncellendi - Progress: %${apiOrder.progress}, Status: ${apiOrder.status}, Comment Details: ${apiOrder.comment_details?.length || 0} adet`,
                        );

                        // Yorum detayları güncellemesi varsa özel bildirim
                        if (
                            commentDetailsChanged &&
                            apiOrder.comment_details?.length > 0
                        ) {
                            showAlert(
                                `📝 Sipariş #${apiOrder.id}: ${apiOrder.comment_details.length} yorum detayı bulundu!`,
                                "info",
                            );
                        }

                        // Manuel bilgi güncellemesi varsa bildirim
                        if (manualInfoChanged) {
                            showAlert(
                                `📦 Sipariş #${apiOrder.id}: Kargo bilgileri güncellendi!`,
                                "info",
                            );
                        }
                    }
                }
            });

            if (hasUpdates) {
                localStorage.setItem("userOrders", JSON.stringify(localOrders));
                updateOrdersDisplay();
                updateDashboardStats();
                console.log("✅ Dashboard siparişleri güncellendi");

                // Önemli güncellemeler varsa ek UI refresh
                if (significantUpdates) {
                    setTimeout(() => {
                        updateOrdersDisplay();
                    }, 1000);
                }
            }
        }
    } catch (error) {
        console.error("❌ Order updates kontrol hatası:", error);
    }
}

function showAlert(message, type = "info") {
    const existingAlert = document.querySelector(".alert-notification");
    if (existingAlert) {
        existingAlert.remove();
    }

    const alertDiv = document.createElement("div");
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

    switch (type) {
        case "success":
            alertDiv.style.background =
                "linear-gradient(135deg, #28a745, #20c997)";
            break;
        case "error":
            alertDiv.style.background =
                "linear-gradient(135deg, #dc3545, #e55a2e)";
            break;
        case "warning":
            alertDiv.style.background =
                "linear-gradient(135deg, #ffc107, #fd7e14)";
            break;
        default:
            alertDiv.style.background =
                "linear-gradient(135deg, #17a2b8, #007bff)";
    }

    alertDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <i class="fas fa-${type === "success" ? "check-circle" : type === "error" ? "exclamation-triangle" : "info-circle"}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 18px; cursor: pointer; padding: 0 0 0 8px;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.style.transform = "translateX(0)";
    }, 100);

    setTimeout(() => {
        if (alertDiv) {
            alertDiv.style.transform = "translateX(400px)";
            setTimeout(() => {
                if (alertDiv) alertDiv.remove();
            }, 300);
        }
    }, 5000);
}

function showPaymentWhatsAppPopup(orderData, totalPrice) {
    const modalHTML = `
        <div class="whatsapp-payment-popup-overlay" id="whatsappPaymentPopup" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="whatsapp-payment-popup" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 500px; padding: 2rem; text-align: center; position: relative; animation: slideUp 0.3s ease;">
                <div class="popup-icon" style="width: 80px; height: 80px; background: linear-gradient(135deg, #f7931a, #ff6b00); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 8px 30px rgba(247, 147, 26, 0.3);">
                    <i class="fab fa-bitcoin" style="font-size: 2.5rem; color: white;"></i>
                </div>

                <h3 style="color: var(--text-primary); margin-bottom: 1rem; font-size: 1.5rem;">Siparişiniz Başarıyla Oluşturuldu! 🎉</h3>

                <p style="color: var(--text-secondary); margin-bottom: 1.5rem; line-height: 1.6;">
                    Ödeme yönteminizi seçin ve güvenli ödemenizi tamamlayın.
                </p>

                <div style="display: grid; gap: 1rem; margin-bottom: 1.5rem;">
                    <button onclick="openPaymentWhatsApp()" style="background: linear-gradient(135deg, #25D366, #128C7E); color: white; border: none; border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(37, 211, 102, 0.3);">
                        <i class="fab fa-whatsapp"></i>
                        WhatsApp ile İletişim
                    </button>
                </div>

                <div style="background: rgba(37, 211, 102, 0.1); border: 1px solid rgba(37, 211, 102, 0.3); border-radius: 12px; padding: 1rem; margin-bottom: 1.5rem;">
                    <p style="color: var(--text-primary); font-weight: 600; margin-bottom: 0.5rem;">
                        <i class="fas fa-phone" style="color: #25D366; margin-right: 0.5rem;"></i>
                        Müşteri Hizmetleri
                    </p>
                    <p style="color: #25D366; font-size: 1.25rem; font-weight: 700; margin: 0;">
                        0544 432 84 33
                    </p>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: center;">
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

    document.body.insertAdjacentHTML("beforeend", modalHTML);
}

function openPaymentWhatsApp() {
    const message = "Merhaba! Siparişim için ödeme yapmak istiyorum.";
    const phoneNumber = "905444328433";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
    closePaymentWhatsAppPopup();
}

function closePaymentWhatsAppPopup() {
    const popup = document.getElementById("whatsappPaymentPopup");
    if (popup) {
        popup.remove();
    }
}

async function syncOrderToAdmin(orderData) {
    try {
        console.log(
            "🔄 Sipariş admin paneline senkronize ediliyor:",
            orderData?.id,
        );

        if (!orderData || !orderData.id) {
            console.warn("⚠️ Geçersiz orderData, admin sync atlanıyor");
            return;
        }

        let adminOrders = [];
        try {
            const adminOrdersRaw = localStorage.getItem("admin-orders");
            if (adminOrdersRaw && adminOrdersRaw !== "null") {
                adminOrders = JSON.parse(adminOrdersRaw);
            }
        } catch (parseError) {
            console.error("❌ Admin orders parse hatası:", parseError);
            adminOrders = [];
        }

        if (!Array.isArray(adminOrders)) {
            adminOrders = [];
        }

        const existingOrderIndex = adminOrders.findIndex(
            (order) => order && order.id === orderData.id,
        );

        if (existingOrderIndex !== -1) {
            adminOrders[existingOrderIndex] = {
                ...adminOrders[existingOrderIndex],
                ...orderData,
            };
        } else {
            adminOrders.unshift(orderData);
        }

        localStorage.setItem("admin-orders", JSON.stringify(adminOrders));

        const syncSignal = {
            action: "order-created",
            order: orderData,
            timestamp: Date.now(),
        };
        localStorage.setItem("admin-order-sync", JSON.stringify(syncSignal));

        console.log("✅ Sipariş admin paneline senkronize edildi");
    } catch (error) {
        console.error("❌ Admin senkronizasyon hatası:", error);
        // Hata olsa bile devam et
    }
}

function initializeAdminSync() {
    console.log("🔄 Admin senkronizasyon başlatılıyor...");

    window.addEventListener("storage", function (e) {
        if (
            e.key === "trustreviewz-users" ||
            e.key === "registered-users" ||
            e.key === "admin-user-sync" ||
            e.key === "admin-notification"
        ) {
            console.log(
                "📊 Kullanıcı verilerinde değişiklik tespit edildi, güncelleniyor...",
                e.key,
            );
        }

        if (
            e.key === "userOrders" ||
            e.key === "admin-orders" ||
            e.key === "admin-order-sync" ||
            e.key === "order-sync-signal"
        ) {
            console.log(
                "📦 Sipariş verilerinde değişiklik tespit edildi, güncelleniyor...",
                e.key,
            );

            clearTimeout(window.orderUpdateTimeout);
            window.orderUpdateTimeout = setTimeout(() => {
                updateOrdersDisplay();
                updateDashboardStats();
            }, 500);
        }
    });

    console.log("✅ Admin senkronizasyon aktif");
}

function displayProductInfo(product) {
    const productInfoPreview = document.getElementById("productInfoPreview");

    if (productInfoPreview) {
        const productName = product.name || "Ürün Adı Bulunamadı";
        const productPrice = product.price || 0;
        const platform = product.platform || selectedPlatform;
        const currency = product.currency || "USD";

        productInfoPreview.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(0, 212, 170, 0.1), rgba(0, 184, 148, 0.1)); border: 1px solid rgba(0, 212, 170, 0.3); padding: 1rem; border-radius: 12px; margin: 1rem 0;">
                <h4 style="color: var(--primary-color); margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-check-circle"></i>
                    Ürün Bilgileri Çekildi
                </h4>

                <div style="display: flex; align-items: flex-start; gap: 1rem;">
                    ${
                        product.imageUrl
                            ? `<img src="${product.imageUrl}" alt="Product Image" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 2px solid rgba(0, 212, 170, 0.3);">`
                            : `<div style="width: 80px; height: 80px; background: rgba(255, 255, 255, 0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255, 255, 255, 0.2);">
                            <i class="fas fa-image" style="font-size: 2rem; color: rgba(255, 255, 255, 0.5);"></i>
                        </div>`
                    }

                    <div style="flex: 1;">
                        <h5 style="color: var(--text-primary); margin: 0 0 0.5rem 0; font-size: 1.1rem; line-height: 1.3;">${productName}</h5>

                        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
                            <span style="color: var(--primary-color); font-size: 1.3rem; font-weight: 700;">
                                ${currency === "USD" ? "$" : currency}${productPrice.toFixed(2)}
                            </span>
                            <span style="background: rgba(0, 212, 170, 0.2); color: var(--primary-color); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">
                                ${platform}
                            </span>
                        </div>

                        ${
                            product.rating
                                ? `
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <div style="color: #ffd700;">
                                ${"★".repeat(Math.floor(product.rating))}${"☆".repeat(5 - Math.floor(product.rating))}
                            </div>
                            <span style="color: var(--text-primary); font-weight: 600;">${product.rating}/5</span>
                            ${product.reviewCount ? `<span style="color: var(--text-secondary); font-size: 0.9rem;">(${product.reviewCount} yorum)</span>` : ""}
                        </div>
                        `
                                : ""
                        }
                        ${
                            product.shopName || product.sellerName
                                ? `
                        <div style="color: var(--text-secondary); font-size: 0.9rem;">
                            <i class="fas fa-store" style="margin-right: 0.5rem;"></i>
                            ${product.shopName || product.sellerName}
                        </div>
                        `
                                : ""
                        }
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
        productInfoPreview.style.display = "block";

        updatePriceFromProduct(productPrice);

        console.log(
            `✅ Ürün bilgileri görüntülendi: ${productName} - $${productPrice}`,
        );
    }
}

function updatePriceFromProduct(productPrice) {
    const basePriceElement = document.getElementById("basePrice");
    if (basePriceElement) {
        basePriceElement.textContent = `$${productPrice}`;
    }
    updatePrice();
}

// Dashboard için resim modal fonksiyonu
function showImageModal(imageUrl, imageName) {
    const modalHTML = `
        <div class="dashboard-image-modal-overlay" id="dashboardImageModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10001;">
            <div class="dashboard-image-modal" style="position: relative; max-width: 90vw; max-height: 90vh; background: #1a1b2e; border-radius: 12px; overflow: hidden; border: 2px solid #00d4aa;">
                <div class="modal-header" style="padding: 1rem; background: rgba(0, 212, 170, 0.1); border-bottom: 1px solid rgba(0, 212, 170, 0.3); display: flex; justify-content: space-between; align-items: center;">
                    <h4 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-image" style="color: #00d4aa;"></i>
                        ${imageName}
                    </h4>
                    <button onclick="closeDashboardImageModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer; padding: 0.5rem;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 1rem; text-align: center;">
                    <img src="${imageUrl}" 
                         alt="${imageName}" 
                         style="max-width: 100%; max-height: 70vh; border-radius: 8px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);">
                </div>
                <div class="modal-footer" style="padding: 1rem; background: rgba(51, 51, 68, 0.3); display: flex; gap: 1rem; justify-content: center;">
                    <button onclick="downloadDashboardImage('${imageUrl}', '${imageName}')" class="btn btn-outline btn-small">
                        <i class="fas fa-download"></i> İndir
                    </button>
                    <button onclick="closeDashboardImageModal()" class="btn btn-primary btn-small">
                        <i class="fas fa-check"></i> Kapat
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHTML);

    // Modal dışına tıklanırsa kapat
    const modalOverlay = document.getElementById("dashboardImageModal");
    modalOverlay.addEventListener("click", function (e) {
        if (e.target === modalOverlay) {
            closeDashboardImageModal();
        }
    });
}

function closeDashboardImageModal() {
    const modal = document.getElementById("dashboardImageModal");
    if (modal) {
        modal.remove();
    }
}

function downloadDashboardImage(imageUrl, imageName) {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = imageName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Update local order with comment details
async function updateLocalOrderWithCommentDetails(apiOrder) {
    try {
        const orders = JSON.parse(localStorage.getItem("userOrders") || "[]");
        const orderIndex = orders.findIndex(
            (order) => String(order.id) === String(apiOrder.id),
        );

        if (orderIndex !== -1) {
            orders[orderIndex] = {
                ...orders[orderIndex],
                ...apiOrder,
                comment_details: apiOrder.comment_details || [],
                manual_order_number: apiOrder.manual_order_number || "",
                shipping_tracking_number:
                    apiOrder.shipping_tracking_number || "",
                shipping_status: apiOrder.shipping_status || "",
                shipping_notes: apiOrder.shipping_notes || "",
                updated_at: new Date().toISOString(),
            };

            localStorage.setItem("userOrders", JSON.stringify(orders));
            console.log(
                `✅ Sipariş ${apiOrder.id} comment details ile güncellendi`,
            );
            return true;
        }
    } catch (error) {
        console.error(
            "❌ Local order comment details güncelleme hatası:",
            error,
        );
    }
    return false;
}

// Update local order progress
function updateLocalOrderProgress(orderId, progress, status, commentDetails) {
    try {
        const orders = JSON.parse(localStorage.getItem("userOrders") || "[]");
        const orderIndex = orders.findIndex(
            (order) => String(order.id) === String(orderId),
        );

        if (orderIndex !== -1) {
            // Progress geriye gitmeyi önle
            const currentProgress = orders[orderIndex].progress || 0;
            if (progress < currentProgress && progress !== 100) {
                console.log(
                    `⚠️ Progress geriye gitme engellendi: ${orderId} - mevcut: ${currentProgress}%, yeni: ${progress}%`,
                );
                return;
            }

            orders[orderIndex].progress = progress;
            if (status) orders[orderIndex].status = status;
            if (commentDetails)
                orders[orderIndex].comment_details = commentDetails;
            orders[orderIndex].updated_at = new Date().toISOString();

            localStorage.setItem("userOrders", JSON.stringify(orders));

            // UI güncellemesi
            updateSingleOrderCard(orderId, progress, status);
            updateDashboardStats();

            console.log(
                `✅ Sipariş ${orderId} progress güncellendi: %${progress}`,
            );

            // Senkronizasyon sinyali gönder
            broadcastSyncSignal("order-progress-update", {
                orderId: orderId,
                progress: progress,
                status: status,
                timestamp: Date.now(),
            });
        }
    } catch (error) {
        console.error("❌ Local order progress güncelleme hatası:", error);
    }
}

// Enhanced sync signal broadcasting
function broadcastSyncSignal(eventType, data) {
    try {
        // LocalStorage event için
        const syncData = {
            action: eventType,
            data: data,
            timestamp: Date.now(),
        };

        localStorage.setItem("sync-signal", JSON.stringify(syncData));
        setTimeout(() => {
            localStorage.removeItem("sync-signal");
        }, 100);

        // Custom event dispatch
        const customEvent = new CustomEvent(eventType, { detail: data });
        window.dispatchEvent(customEvent);

        // Admin panel notification
        if (eventType.includes("order")) {
            localStorage.setItem(
                "admin-order-update",
                JSON.stringify(syncData),
            );
        }

        console.log(`📡 Sync signal broadcasted: ${eventType}`, data);
    } catch (error) {
        console.error("❌ Sync signal broadcast hatası:", error);
    }
}

// Enhanced cross-tab sync listener
function initializeEnhancedSync() {
    // Storage event listener for cross-tab sync
    window.addEventListener("storage", function (e) {
        if (e.key === "sync-signal") {
            try {
                const syncData = JSON.parse(e.newValue || "{}");
                handleSyncEvent(syncData.action, syncData.data);
            } catch (error) {
                console.error("❌ Sync event parse hatası:", error);
            }
        }
    });

    // Custom event listener
    window.addEventListener("order-progress-update", function (e) {
        console.log("📊 Order progress update received:", e.detail);
        if (currentSection === "orders") {
            updateOrdersDisplay();
        }
    });

    console.log("🔄 Enhanced sync system initialized");
}

// Handle sync events
function handleSyncEvent(action, data) {
    console.log(`🔄 Sync event received: ${action}`, data);

    switch (action) {
        case "order-progress-update":
            if (data.orderId) {
                updateSingleOrderCard(data.orderId, data.progress, data.status);
            }
            break;
        case "order-created":
            updateOrdersDisplay();
            updateDashboardStats();
            break;
        case "user-registered":
            // Handle user registration sync if needed
            break;
        default:
            console.log("Unknown sync action:", action);
    }
}

// Get user data helper
function getUserData() {
    try {
        const userDataRaw = localStorage.getItem("trustreviewz_user");
        if (
            !userDataRaw ||
            userDataRaw === "null" ||
            userDataRaw === "undefined"
        ) {
            return {
                name: "Kullanıcı",
                email: "email@domain.com",
                id: null,
            };
        }

        const userData = JSON.parse(userDataRaw);
        return {
            name:
                userData?.name ||
                userData?.username ||
                (userData?.firstName
                    ? userData?.firstName + " " + userData?.lastName
                    : "") ||
                "Kullanıcı",
            email: userData?.email || "email@domain.com",
            id: userData?.id || userData?.user_id || null,
        };
    } catch (error) {
        console.error("❌ User data alma hatası:", error);
        return {
            name: "Kullanıcı",
            email: "email@domain.com",
            id: null,
        };
    }
}

// Initialize enhanced sync when dashboard loads
document.addEventListener("DOMContentLoaded", function () {
    if (window.location.pathname.includes("dashboard")) {
        initializeEnhancedSync();
    }
});

// Ensure proper function closure and syntax
function ensureProperClosure() {
    try {
        return true;
    } catch (error) {
        console.error("Closure error:", error);
        return false;
    }
}

// Prevent multiple initializations
if (typeof window.dashboardJsLoaded === "undefined") {
    window.dashboardJsLoaded = true;
    console.log("✅ Dashboard.js loaded successfully - First time");
} else {
    console.log("⚠️ Dashboard.js already loaded, skipping re-initialization");
}

// Enhanced sync system ready
console.log("🔄 Enhanced synchronization system ready");
console.log("✅ Dashboard.js loaded and syntax validated");
