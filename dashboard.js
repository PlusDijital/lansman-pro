// User Stats Management
let userStats = {
    totalComments: 0,
    averageRating: 0,
    monthlyRevenue: 0,
    totalOrders: 0,
    ordersInProgress: 0,
    completedOrders: 0,
    cancelledOrders: 0
};

// Load user stats from localStorage
function loadUserStats() {
    try {
        const savedStats = localStorage.getItem('reviewBoostUserStats');
        if (savedStats) {
            userStats = JSON.parse(savedStats);
        } else {
            // Yeni kullanıcı - sıfır değerlerle başla
            saveUserStats();
        }
        updateStatsDisplay();
    } catch (error) {
        console.log('İstatistik yükleme hatası:', error);
        // Hata durumunda varsayılan değerleri kullan
        userStats = {
            totalComments: 0,
            averageRating: 0,
            monthlyRevenue: 0,
            totalOrders: 0,
            ordersInProgress: 0,
            completedOrders: 0,
            cancelledOrders: 0
        };
        saveUserStats();
        updateStatsDisplay();
    }
}

// Save user stats to localStorage
function saveUserStats() {
    localStorage.setItem('reviewBoostUserStats', JSON.stringify(userStats));
}

// Update stats display
function updateStatsDisplay() {
    try {
        // Ana dashboard istatistikleri
        const statNumbers = document.querySelectorAll('.stat-number');

        if (statNumbers.length >= 4) {
            statNumbers[0].textContent = userStats.totalComments.toLocaleString();
            statNumbers[1].textContent = userStats.averageRating > 0 ? userStats.averageRating.toFixed(1) : '0.0';
            statNumbers[2].textContent = `%${userStats.salesIncrease}`;
            statNumbers[3].textContent = `₺${userStats.monthlyRevenue.toLocaleString()}`;
        }

    // Sipariş istatistikleri
        const orderStatsElements = document.querySelectorAll('.order-stat-info h3');
        if (orderStatsElements.length >= 4) {
            orderStatsElements[0].textContent = userStats.totalOrders;
            orderStatsElements[1].textContent = userStats.ordersInProgress;
            orderStatsElements[2].textContent = userStats.completedOrders;
            orderStatsElements[3].textContent = userStats.cancelledOrders;
        }

        // Profil istatistikleri
        const profileStats = document.querySelectorAll('.profile-stat .stat-number');
        if (profileStats.length >= 3) {
            profileStats[0].textContent = userStats.totalOrders;
            profileStats[1].textContent = userStats.totalComments.toLocaleString();
            profileStats[2].textContent = userStats.averageRating > 0 ? userStats.averageRating.toFixed(1) : '0.0';
        }
    } catch (error) {
        console.log('İstatistik görüntüleme hatası:', error);
    }
}

// Add new order
function addNewOrder(orderData) {
    userStats.totalOrders++;
    userStats.ordersInProgress++;
    userStats.monthlyRevenue += parseInt(orderData.amount) || 0;
    saveUserStats();
    updateStatsDisplay();
}

// Complete order
function completeOrder(commentCount, rating) {
    userStats.ordersInProgress = Math.max(0, userStats.ordersInProgress - 1);
    userStats.completedOrders++;
    userStats.totalComments += parseInt(commentCount) || 0;

    // Ortalama rating hesapla
    if (userStats.totalComments > 0) {
        const totalRatingPoints = (userStats.averageRating * (userStats.totalComments - commentCount)) + (rating * commentCount);
        userStats.averageRating = totalRatingPoints / userStats.totalComments;
    } else {
        userStats.averageRating = rating;
    }

    // Satış artışı kaldırıldı

    saveUserStats();
    updateStatsDisplay();
}

// Cancel order
function cancelOrder() {
    userStats.ordersInProgress = Math.max(0, userStats.ordersInProgress - 1);
    userStats.cancelledOrders++;
    saveUserStats();
    updateStatsDisplay();
}

// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Load user stats on page load
    loadUserStats();

    // Mobil cihazlarda varsayılan olarak rating-maker bölümünü aktif yap
    if (window.innerWidth <= 768) {
        // Tüm nav item'lardan active class'ını kaldır
        const allNavItems = document.querySelectorAll('.nav-item, .mobile-nav-item');
        allNavItems.forEach(nav => nav.classList.remove('active'));

        // Tüm content section'lardan active class'ını kaldır
        const contentSections = document.querySelectorAll('.content-section');
        contentSections.forEach(section => section.classList.remove('active'));

        // Rating maker bölümünü aktif yap
        const ratingMakerSection = document.getElementById('rating-maker');
        const ratingMakerNavItems = document.querySelectorAll('[data-section="rating-maker"]');

        if (ratingMakerSection) {
            ratingMakerSection.classList.add('active');
            ratingMakerNavItems.forEach(nav => nav.classList.add('active'));

            // Sayfa başlığını güncelle
            const pageTitle = document.querySelector('.page-title');
            if (pageTitle) {
                pageTitle.textContent = 'Yorum & Rating Yap';
            }

            // Rating maker'ı başlat
            setTimeout(() => {
                initializeRatingMaker();
            }, 100);
        }
    }

    // Sidebar toggle functionality
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');

    function toggleSidebar() {
        if (sidebar) {
            sidebar.classList.toggle('collapsed');
            sidebar.classList.toggle('active');
        }
        if (mainContent) {
            mainContent.classList.toggle('expanded');
        }
    }

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function(e) {
            e.preventDefault();
            toggleSidebar();
        });
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function(e) {
            e.preventDefault();
            toggleSidebar();
        });
    }

    // Navigation functionality - use event delegation with proper error handling
    function setupNavigation() {
        try {
            const contentSections = document.querySelectorAll('.content-section');
            const pageTitle = document.querySelector('.page-title');

            document.addEventListener('click', function(e) {
                const navItem = e.target.closest('.nav-item, .mobile-nav-item');
                if (navItem && navItem.hasAttribute('data-section')) {
                    e.preventDefault();
                    handleNavigation(navItem);
                }
            });

            function handleNavigation(clickedItem) {
                try {
                    // Get all nav items safely
                    const allNavItems = document.querySelectorAll('.nav-item, .mobile-nav-item');

                    // Remove active class from all nav items
                    allNavItems.forEach(nav => {
                        if (nav && nav.classList) {
                            nav.classList.remove('active');
                        }
                    });

                    // Add active class to clicked item and corresponding item in other nav
                    const targetSection = clickedItem.getAttribute('data-section');
                    allNavItems.forEach(nav => {
                        if (nav && nav.getAttribute('data-section') === targetSection) {
                            nav.classList.add('active');
                        }
                    });

                    // Hide all content sections
                    contentSections.forEach(section => {
                        if (section && section.classList) {
                            section.classList.remove('active');
                        }
                    });

                    // Show target section
                    const targetElement = document.getElementById(targetSection);
                    if (targetElement && targetElement.classList) {
                        targetElement.classList.add('active');

                        // Update page title
                        const spanElement = clickedItem.querySelector('span');
                        if (spanElement && pageTitle) {
                            pageTitle.textContent = spanElement.textContent;
                        }
                    }

                    // Close sidebar on mobile after navigation
                    if (window.innerWidth <= 1024) {
                        if (sidebar) {
                            sidebar.classList.remove('active');
                            sidebar.classList.add('collapsed');
                        }
                        if (mainContent) {
                            mainContent.classList.add('expanded');
                        }
                    }

                    // Initialize specific sections
                    if (targetSection === 'rating-maker') {
                        setTimeout(() => {
                            initializeRatingMaker();
                        }, 100);
                    } else if (targetSection === 'orders') {
                        setTimeout(() => {
                            initializeOrdersSection();
                            simulateOrderProgress();
                        }, 100);
                    } else if (targetSection === 'profile') {
                        setTimeout(() => {
                            initializeProfileSection();
                        }, 100);
                    } else if (targetSection === 'support') {
                        setTimeout(() => {
                            initializeSupportSection();
                        }, 100);
                    }

                } catch (error) {
                    console.error('Navigation handling error:', error);
                }
            }
        } catch (error) {
            console.error('Navigation setup error:', error);
        }
    }

    setupNavigation();

    // Initialize charts
    initializeCharts();

    // Real-time updates simulation
    startRealTimeUpdates();
});

// Chart initialization
function initializeCharts() {
    try {
        // Platform Chart
        const platformCtx = document.getElementById('platformChart');
        if (platformCtx && typeof Chart !== 'undefined') {
            try {
                // Set fixed dimensions
                platformCtx.width = 400;
                platformCtx.height = 300;
                platformCtx.style.width = '100%';
                platformCtx.style.height = '300px';

                new Chart(platformCtx, {
                    type: 'doughnut',
                    data: {
                        labels: ['Etsy', 'eBay', 'Fiverr'],
                        datasets: [{
                            data: [45, 35, 20],
                            backgroundColor: ['#ffa500', '#007bff', '#28a745'],
                            borderWidth: 0,
                            hoverBorderWidth: 0,
                            hoverOffset: 0,
                            cutout: '65%'
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        layout: {
                            padding: 0
                        },
                        elements: {
                            arc: {
                                borderWidth: 0,
                                hoverBorderWidth: 0
                            }
                        },
                        animation: {
                            duration: 0 // Animasyonları devre dışı bırak
                        },
                        interaction: {
                            intersect: false,
                            mode: 'nearest'
                        },
                        plugins: {
                            legend: {
                                position: 'bottom',
                                align: 'center',
                                labels: {
                                    color: '#a0a0a0',
                                    padding: 15,
                                    usePointStyle: true,
                                    pointStyle: 'circle',
                                    boxWidth: 8,
                                    boxHeight: 8
                                }
                            },
                            tooltip: {
                                enabled: false // Tooltip'leri devre dışı bırak
                            }
                        }
                    }
                });
            } catch (error) {
                console.log('Chart başlatma hatası:', error);
            }
        }
    } catch (error) {
        console.log('Chart başlatma hatası:', error);
    }
}

// Real-time updates simulation
function startRealTimeUpdates() {
    // Simulate real-time stat updates (daha uzun aralıklar)
    setInterval(() => {
        updateRandomStat();
    }, 15000);

    // Simulate new activities (daha uzun aralıklar)
    setInterval(() => {
        addNewActivity();
    }, 30000);
}

function updateRandomStat() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length > 0) {
        const randomIndex = Math.floor(Math.random() * statNumbers.length);
        const statElement = statNumbers[randomIndex];

        // Animate the change
        statElement.style.transform = 'scale(1.1)';
        statElement.style.color = '#00d4aa';

        setTimeout(() => {
            statElement.style.transform = 'scale(1)';
            statElement.style.color = '#ffffff';
        }, 300);
    }
}

function addNewActivity() {
    const activityList = document.querySelector('.activity-list');
    if (!activityList) return;

    const activities = [
        {
            icon: 'fas fa-comment',
            text: '<strong>Yeni yorum alındı</strong> - Vintage kolye ürününüz için',
            time: 'Şimdi'
        },
        {
            icon: 'fas fa-star',
            text: '<strong>5 yıldız rating</strong> - eBay mağazanızda',
            time: 'Şimdi'
        },
        {
            icon: 'fas fa-shopping-cart',
            text: '<strong>Yeni sipariş</strong> - Premium Paket',
            time: 'Şimdi'
        }
    ];

    const randomActivity = activities[Math.floor(Math.random() * activities.length)];

    const newActivityItem = document.createElement('div');
    newActivityItem.className = 'activity-item';
    newActivityItem.style.opacity = '0';
    newActivityItem.style.transform = 'translateY(-20px)';

    newActivityItem.innerHTML = `
        <div class="activity-icon">
            <i class="${randomActivity.icon}"></i>
        </div>
        <div class="activity-info">
            <p>${randomActivity.text}</p>
            <span class="activity-time">${randomActivity.time}</span>
        </div>
    `;

    // Insert at the beginning
    activityList.insertBefore(newActivityItem, activityList.firstChild);

    // Animate in
    setTimeout(() => {
        newActivityItem.style.transition = 'all 0.3s ease';
        newActivityItem.style.opacity = '1';
        newActivityItem.style.transform = 'translateY(0)';
    }, 100);

    // Remove old activities (keep only 5)
    const activityItems = activityList.querySelectorAll('.activity-item');
    if (activityItems.length > 5) {
        const oldItem = activityItems[activityItems.length - 1];
        oldItem.style.transition = 'all 0.3s ease';
        oldItem.style.opacity = '0';
        oldItem.style.transform = 'translateY(20px)';

        setTimeout(() => {
            oldItem.remove();
        }, 300);
    }
}

// Search functionality
const searchInput = document.querySelector('.search-box input');
if (searchInput) {
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        // Implement search logic here
        console.log('Searching for:', searchTerm);
    });
}

// Notification handling
const notificationBtn = document.querySelector('.notification-btn');
if (notificationBtn) {
    notificationBtn.addEventListener('click', function() {
        // Show notifications dropdown
        alert('Bildirimler: 3 yeni mesajınız var!');
    });
}

// Filter handling for reviews section
const filterSelects = document.querySelectorAll('.filter-select');
filterSelects.forEach(select => {
    select.addEventListener('change', function() {
        // Implement filtering logic
        console.log('Filter changed:', this.value);
    });
});

// Quick action buttons
const quickActionBtns = document.querySelectorAll('.quick-action-btn');
quickActionBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        const actionText = this.querySelector('span').textContent;
        alert(`${actionText} özelliği yakında aktif olacak!`);
    });
});

// Rating Maker functionality
function initializeRatingMaker() {
    // Platform selection
    const platformOptions = document.querySelectorAll('.platform-option');
    platformOptions.forEach(option => {
        option.addEventListener('click', function() {
            platformOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');

            const platform = this.dataset.platform;
            const urlInput = document.getElementById('productUrl');

            // Update placeholder based on platform
            const placeholders = {
                'etsy': 'https://www.etsy.com/listing/...',
                'ebay': 'https://www.ebay.com/itm/...',
                'fiverr': 'https://www.fiverr.com/...'
            };

            urlInput.placeholder = placeholders[platform];
        });
    });

    // Star rating functionality
    const stars = document.querySelectorAll('.star-rating i');
    const ratingText = document.querySelector('.rating-text');

    stars.forEach((star, index) => {
        star.addEventListener('click', function() {
            const rating = index + 1;

            // Update visual stars
            stars.forEach((s, i) => {
                if (i < rating) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });

            // Update rating text
            ratingText.textContent = `${rating} Yıldız`;

            // Update preview comment rating
            const previewStars = document.querySelectorAll('.comment-rating i');
            previewStars.forEach((s, i) => {
                if (i < rating) {
                    s.style.color = '#ffd700';
                } else {
                    s.style.color = '#a0a0a0';
                }
            });
        });
    });

    // Initialize 5 stars as default
    stars.forEach(star => star.classList.add('active'));

    // Comment count and pricing
    const commentCountSelect = document.getElementById('commentCount');
    const deliveryOptions = document.querySelectorAll('input[name="delivery"]');
    const basePrice = document.getElementById('basePrice');
    const deliveryPrice = document.getElementById('deliveryPrice');
    const totalPrice = document.getElementById('totalPrice');

    function updatePricing() {
        const commentCount = parseInt(commentCountSelect.value);
        const selectedDelivery = document.querySelector('input[name="delivery"]:checked').value;

        // Base pricing: 30₺ per comment
        const basePriceValue = commentCount * 30;

        // Delivery pricing
        let deliveryPriceValue = 0;
        if (selectedDelivery === '24h') {
            deliveryPriceValue = 50;
        } else if (selectedDelivery === '7days') {
            deliveryPriceValue = -25;
        }

        // Update display
        basePrice.textContent = `₺${basePriceValue}`;
        deliveryPrice.textContent = deliveryPriceValue >= 0 ? `₺${deliveryPriceValue}` : `₺${deliveryPriceValue}`;
        totalPrice.textContent = `₺${basePriceValue + deliveryPriceValue}`;
    }

    commentCountSelect.addEventListener('change', updatePricing);
    deliveryOptions.forEach(option => {
        option.addEventListener('change', updatePricing);
    });

    // Initialize pricing
    updatePricing();

    // Custom comment input - update preview
    const customCommentInput = document.getElementById('customComment');
    const keywordsInput = document.getElementById('keywords');
    const commentText = document.querySelector('.comment-text');

    function updateCommentPreview() {
        const customComment = customCommentInput.value.trim();
        const keywords = keywordsInput.value.split(',').map(k => k.trim()).filter(k => k);

        if (customComment) {
            // Use custom comment as base
            commentText.textContent = customComment;
        } else if (keywords.length > 0) {
            // Generate a sample comment with keywords
            const sampleComments = [
                `Gerçekten çok ${keywords[0] || 'kaliteli'} bir ürün! ${keywords[1] || 'Hızlı teslimat'} ve ${keywords[2] || 'mükemmel'} paketleme. Kesinlikle ${keywords[3] || 'tavsiye ederim'}.`,
                `${keywords[0] || 'Harika'} ürün! Satıcı ile iletişim ${keywords[1] || 'çok iyi'}ydi. ${keywords[2] || 'Kaliteli'} malzeme ve ${keywords[3] || 'hızlı kargo'}.`,
                `${keywords[0] || 'Mükemmel'} bir alışveriş deneyimi! Ürün ${keywords[1] || 'tam beklediğim gibi'}. ${keywords[2] || 'Kesinlikle tavsiye ederim'}!`
            ];

            const randomComment = sampleComments[Math.floor(Math.random() * sampleComments.length)];
            commentText.textContent = randomComment;
        } else {
            commentText.textContent = 'Gerçekten çok kaliteli bir ürün! Hızlı teslimat ve mükemmel paketleme. Kesinlikle tavsiye ederim. Satıcı ile iletişim de çok iyiydi.';
        }
    }

    customCommentInput.addEventListener('input', updateCommentPreview);
    keywordsInput.addEventListener('input', updateCommentPreview);

    // Photo upload functionality
    const photoUploadArea = document.getElementById('photoUploadArea');
    const photoInput = document.getElementById('photoInput');
    const uploadedPhotos = document.getElementById('uploadedPhotos');
    let uploadedFiles = [];

    // Click to upload
    photoUploadArea.addEventListener('click', () => {
        photoInput.click();
    });

    // Drag and drop functionality
    photoUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        photoUploadArea.classList.add('dragover');
    });

    photoUploadArea.addEventListener('dragleave', () => {
        photoUploadArea.classList.remove('dragover');
    });

    photoUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        photoUploadArea.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
        handleFiles(files);
    });

    // File input change
    photoInput.addEventListener('change', (e) => {
        const files = Array.from(e.target.files);
        handleFiles(files);
    });

    function handleFiles(files) {
        files.forEach(file => {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert(`${file.name} dosyası çok büyük. Maksimum 5MB olmalıdır.`);
                return;
            }

            // Check if already uploaded
            if (uploadedFiles.some(f => f.name === file.name && f.size === file.size)) {
                alert(`${file.name} dosyası zaten yüklenmiş.`);
                return;
            }

            uploadedFiles.push(file);
            displayPhoto(file);
        });
    }

    function displayPhoto(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const photoItem = document.createElement('div');
            photoItem.className = 'photo-item';

            photoItem.innerHTML = `
                <img src="${e.target.result}" alt="${file.name}">
                <button class="photo-remove" onclick="removePhoto('${file.name}', this)">
                    <i class="fas fa-times"></i>
                </button>
            `;

            uploadedPhotos.appendChild(photoItem);
        };
        reader.readAsDataURL(file);
    }

    // Make removePhoto function global
    window.removePhoto = function(fileName, button) {
        uploadedFiles = uploadedFiles.filter(f => f.name !== fileName);
        button.parentElement.remove();
    };

    // Submit button
    const submitBtn = document.querySelector('.rating-submit-btn');
    submitBtn.addEventListener('click', function() {
        const selectedPlatform = document.querySelector('.platform-option.active');
        const productUrl = document.getElementById('productUrl').value;
        const customComment = document.getElementById('customComment').value;
        const keywords = document.getElementById('keywords').value;
        const commentCount = commentCountSelect.value;
        const selectedDelivery = document.querySelector('input[name="delivery"]:checked').value;
        const selectedRating = document.querySelectorAll('.star-rating i.active').length;
        const photoCount = uploadedFiles.length;

        if (!selectedPlatform) {
            alert('Lütfen bir platform seçin!');
            return;
        }

        if (!productUrl) {
            alert('Lütfen ürün URL\'sini girin!');
            return;
        }

        // Simulate order creation
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sipariş Oluşturuluyor...';
        this.disabled = true;

        setTimeout(() => {
            // Convert uploaded photos to base64 for storage
            const photoPromises = uploadedFiles.map(file => {
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        resolve({
                            name: file.name,
                            size: file.size,
                            type: file.type,
                            data: e.target.result
                        });
                    };
                    reader.readAsDataURL(file);
                });
            });

            Promise.all(photoPromises).then(photos => {
                    // Sipariş verilerini oluştur
                    const orderData = {
                        id: 'ORD-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6),
                        platform: selectedPlatform.querySelector('span').textContent,
                        commentCount: parseInt(commentCount),
                        rating: selectedRating,
                        delivery: selectedDelivery === '24h' ? '24 Saat' : selectedDelivery === '3days' ? '3 Gün' : '7 Gün',
                        amount: document.getElementById('totalPrice').textContent.replace('₺', '').replace(',', ''),
                        hasCustomComment: !!customComment,
                        customComment: customComment,
                        keywords: keywords,
                        photoCount: photoCount,
                        photos: photos,
                        productUrl: productUrl,
                        status: 'processing',
                        date: new Date().toLocaleDateString('tr-TR'),
                        customerName: 'Ahmet Yılmaz', // Bu normalde oturum açmış kullanıcıdan gelir
                        customerEmail: 'ahmet@email.com'
                    };

                    // Save order to admin system
                    saveOrderToAdmin(orderData);

                    // Kullanıcı istatistiklerini güncelle
                    addNewOrder(orderData);

                    let orderDetails = `Siparişiniz başarıyla oluşturuldu!\n\nPlatform: ${orderData.platform}\nYorum Sayısı: ${orderData.commentCount}\nRating: ${orderData.rating} yıldız\nTeslimat: ${orderData.delivery}`;

                    if (customComment) {
                        orderDetails += `\nÖzel Yorum: Eklendi`;
                    }

                    if (photoCount > 0) {
                        orderDetails += `\nFotoğraf: ${photoCount} adet yüklendi`;
                    }

                    alert(orderDetails);

                    this.innerHTML = '<i class="fas fa-rocket"></i> Sipariş Oluştur';
                    this.disabled = false;

                    // Reset form
                    document.querySelector('.platform-option.active')?.classList.remove('active');
                    document.getElementById('productUrl').value = '';
                    document.getElementById('customComment').value = '';
                    document.getElementById('keywords').value = '';
                    uploadedFiles = [];
                    uploadedPhotos.innerHTML = '';
                    commentText.textContent = 'Gerçekten çok kaliteli bir ürün! Hızlı teslimat ve mükemmel paketleme. Kesinlikle tavsiye ederim. Satıcı ile iletişim de çok iyiydi.';
                }, 2000);
            });
}

// Initialize rating maker when the section is active
document.addEventListener('DOMContentLoaded', function() {
    const ratingMakerNav = document.querySelector('[data-section="rating-maker"]');
    if (ratingMakerNav) {
        ratingMakerNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeRatingMaker();
            }, 100);
        });
    }
});

// Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            const sidebar = document.getElementById('sidebar');
            const mobileMenuBtn = document.getElementById('mobileMenuBtn');
            const sidebarToggle = document.getElementById('sidebarToggle');

            if (sidebar && !sidebar.contains(e.target) && 
                !mobileMenuBtn?.contains(e.target) && 
                !sidebarToggle?.contains(e.target)) {
                sidebar.classList.remove('active');
                sidebar.classList.add('collapsed');
                document.querySelector('.main-content')?.classList.add('expanded');
            }
        }
    });

    // Prevent sidebar from staying open when resizing
    window.addEventListener('resize', function() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');

        if (window.innerWidth <= 768) {
            sidebar?.classList.add('collapsed');
            sidebar?.classList.remove('active');
            mainContent?.classList.add('expanded');
        } else {
            sidebar?.classList.remove('collapsed', 'active');
            mainContent?.classList.remove('expanded');
        }
    });

// Orders Section JavaScript
function initializeOrdersSection() {
    // Filter tabs functionality
    const filterTabs = document.querySelectorAll('.filter-tab');
    const orderCards = document.querySelectorAll('.order-card');

    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');

            const status = this.getAttribute('data-status');
            filterOrdersByStatus(status);
        });
    });

    // Platform filter
    const platformFilter = document.getElementById('platformFilter');
    if (platformFilter) {
        platformFilter.addEventListener('change', function() {
            filterOrdersByPlatform(this.value);
        });
    }

    // Time filter
    const timeFilter = document.getElementById('timeFilter');
    if (timeFilter) {
        timeFilter.addEventListener('change', function() {
            filterOrdersByTime(this.value);
        });
    }

    // Search functionality
    const orderSearch = document.getElementById('orderSearch');
    if (orderSearch) {
        orderSearch.addEventListener('input', function() {
            searchOrders(this.value);
        });
    }

    // Order action buttons
    initializeOrderActions();

    // Pagination
    initializePagination();
}

function filterOrdersByStatus(status) {
    const orderCards = document.querySelectorAll('.order-card');

    orderCards.forEach(card => {
        if (status === 'all' || card.getAttribute('data-status') === status) {
            card.style.display = 'block';
            // Animate in
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 100);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
}

function filterOrdersByPlatform(platform) {
    const orderCards = document.querySelectorAll('.order-card');

    orderCards.forEach(card => {
        if (platform === 'all' || card.getAttribute('data-platform') === platform) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function filterOrdersByTime(timeRange) {
    // This would typically filter based on actual dates
    // For demo purposes, we'll just show all orders
    console.log('Filtering by time range:', timeRange);
}

function searchOrders(searchTerm) {
    const orderCards = document.querySelectorAll('.order-card');
    const searchLower = searchTerm.toLowerCase();

    orderCards.forEach(card => {
        const orderId = card.querySelector('.order-id').textContent.toLowerCase();
        const productTitle = card.querySelector('.product-info h4').textContent.toLowerCase();
        const platform = card.querySelector('.platform-badge').textContent.toLowerCase();

        if (orderId.includes(searchLower) || 
            productTitle.includes(searchLower) || 
            platform.includes(searchLower)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function initializeOrderActions() {
    // View order details
    const viewBtns = document.querySelectorAll('.view-btn');
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const orderId = this.closest('.order-card').querySelector('.order-id').textContent;
            viewOrderDetails(orderId);
        });
    });

    // Message buttons
    const messageBtns = document.querySelectorAll('.message-btn');
    messageBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const orderId = this.closest('.order-card').querySelector('.order-id').textContent;
            alert(`${orderId} siparişi için mesaj gönderme özelliği yakında aktif olacak!`);
        });
    });

    // Cancel buttons
    const cancelBtns = document.querySelectorAll('.cancel-btn');
    cancelBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const orderId = this.closest('.order-card').querySelector('.order-id').textContent;
            if (confirm(`${orderId} siparişini iptal etmek istediğinizden emin misiniz?`)) {
                // Simulate cancellation
                const orderCard = this.closest('.order-card');
                const statusBadge = orderCard.querySelector('.status-badge');

                statusBadge.textContent = 'İptal Edildi';
                statusBadge.className = 'status-badge cancelled';
                orderCard.setAttribute('data-status', 'cancelled');

                // Update order details to show cancellation
                const orderDetails = orderCard.querySelector(`.order-details`);
                orderDetails.innerHTML = `
                    <div class="order-cancelled">
                        <div class="cancelled-info">
                            <i class="fas fa-exclamation-triangle"></i>
                            <div>
                                <h4>Sipariş İptal Edildi</h4>
                                <p>Siparişiniz başarıyla iptal edildi. Para iadesi 3-5 iş günü içinde hesabınıza geçecektir.</p>
                            </div>
                        </div>
                    </div>
                `;

                // Update actions
                const actions = orderCard.querySelector('.order-actions');
                actions.innerHTML = `
                    <button class="action-btn reorder-btn">
                        <i class="fas fa-redo"></i>
                        Tekrar Sipariş
                    </button>
                    <button class="action-btn support-btn">
                        <i class="fas fa-headset"></i>
                        Destek
                    </button>
                `;

                // Kullanıcı istatistiklerini güncelle
                cancelOrder();

                alert('Sipariş başarıyla iptal edildi!');
            }
        });
    });

    // Complete payment buttons
    const paymentBtns = document.querySelectorAll('.complete-payment-btn');
    paymentBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const orderId = this.closest('.order-card').querySelector('.order-id').textContent;
            alert(`${orderId} siparişi için ödeme sayfasına yönlendiriliyorsunuz...`);
            // Here you would redirect to payment processing
        });
    });

    // Download report buttons
    const downloadBtns = document.querySelectorAll('.download-btn');
    downloadBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const orderId = this.closest('.order-card').querySelector('.order-id').textContent;
            alert(`${orderId} siparişinin raporu indiriliyor...`);
            // Here you would trigger a file download
        });
    });

    // Reorder buttons
    const reorderBtns = document.querySelectorAll('.reorder-btn');
    reorderBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const orderId = this.closest('.order-card').querySelector('.order-id').textContent;
            if (confirm(`${orderId} siparişini tekrar vermek istediğinizden emin misiniz?`)) {
                alert('Sipariş formuna yönlendiriliyorsunuz...');
                // Here you would navigate to the rating maker with pre-filled data
            }
        });
    });

    // Edit buttons
    const editBtns = document.querySelectorAll('.edit-btn');
    editBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const orderId = this.closest('.order-card').querySelector('.order-id').textContent;
            alert(`${orderId} siparişini düzenleme özelliği yakında aktif olacak!`);
        });
    });

    // Support buttons
    const supportBtns = document.querySelectorAll('.support-btn');
    supportBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            alert('Destek ekibimizle iletişime geçiliyor...');
        });
    });
}

function initializePagination() {
    const paginationBtns = document.querySelectorAll('.pagination-btn');
    const paginationPages = document.querySelectorAll('.pagination-page');

    paginationBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            if (!this.disabled) {
                const direction = this.textContent.includes('Sonraki') ? 'next' : 'prev';
                console.log('Pagination:', direction);
                // Here you would handle pagination logic
            }
        });
    });

    paginationPages.forEach(page => {
        page.addEventListener('click', function() {
            // Remove active from all pages
            paginationPages.forEach(p => p.classList.remove('active'));
            // Add active to clicked page
            this.classList.add('active');

            const pageNumber = this.textContent;
            console.log('Loading page:', pageNumber);
            // Here you would load the specific page
        });
    });
}

// Auto-update order progress (simulation)
function simulateOrderProgress() {
    const progressBars = document.querySelectorAll('.progress-fill');

    setInterval(() => {
        progressBars.forEach(bar => {
            const currentWidth = parseInt(bar.style.width) || 0;
            if (currentWidth < 100) {
                const newWidth = Math.min(currentWidth + Math.random() * 5, 100);
                bar.style.width = newWidth + '%';

                // Update progress text
                const progressInfo = bar.closest('.order-progress').querySelector('.progress-info span:first-child');
                const total = 25; // Example total
                const completed = Math.floor((newWidth / 100) * total);
                progressInfo.textContent = `${completed}/${total} Yorum Tamamlandı`;

                // If completed, update status
                if (newWidth >= 100) {
                    const orderCard = bar.closest('.order-card');
                    const statusBadge = orderCard.querySelector('.status-badge');
                    if (statusBadge.textContent === 'İşlemde') {
                        statusBadge.textContent = 'Tamamlandı';
                        statusBadge.className = 'status-badge completed';
                        orderCard.setAttribute('data-status', 'completed');

                        // Kullanıcı istatistiklerini güncelle
                        const randomRating = 4.5 + Math.random() * 0.5; // 4.5-5.0 arası rating
                        completeOrder(total, randomRating);

                        // Update order details to show completion
                        const orderDetails = orderCard.querySelector('.order-details');
                        orderDetails.innerHTML = `
                            <div class="order-completion">
                                <div class="completion-badge">
                                    <i class="fas fa-check-circle"></i>
                                    <span>Başarıyla Tamamlandı</span>
                                </div>
                                <div class="completion-stats">
                                    <div class="stat">
                                        <span class="stat-label">Yorum:</span>
                                        <span class="stat-value">${total}/${total}</span>
                                    </div>
                                    <div class="stat">
                                        <span class="stat-label">Ortalama Rating:</span>
                                        <div class="rating-display">
                                            <i class="fas fa-star"></i>
                                            <i class="fas fa-star"></i>
                                            <i class="fas fa-star"></i>
                                            <i class="fas fa-star"></i>
                                            <i class="fas fa-star"></i>
                                            <span>${randomRating.toFixed(1)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;
                    }
                }
            }
        });
    }, 10000); // Update every 10 seconds
}

// Profile Section JavaScript
function initializeProfileSection() {
    // Edit profile functionality
    const editProfileBtn = document.querySelector('.edit-profile-btn');
    const profileInputs = document.querySelectorAll('.profile-form .form-input');

    editProfileBtn?.addEventListener('click', function() {
        const isEditing = this.textContent.includes('Kaydet');

        if (isEditing) {
            // Save changes
            profileInputs.forEach(input => {
                input.readOnly = true;
                input.style.background = 'rgba(51, 51, 68, 0.2)';
                input.style.borderColor = 'rgba(51, 51, 68, 0.4)';
                input.style.color = '#a0a0a0';
            });

            this.innerHTML = '<i class="fas fa-edit"></i> Düzenle';
            alert('Profil bilgileri başarıyla güncellendi!');
        } else {
            // Enable editing
            profileInputs.forEach(input => {
                if (input.type !== 'email') { // Email usually shouldn't be editable
                    input.readOnly = false;
                    input.style.background = 'rgba(51, 51, 68, 0.4)';
                    input.style.borderColor = 'rgba(51, 51, 68, 0.6)';
                    input.style.color = '#ffffff';
                }
            });

            this.innerHTML = '<i class="fas fa-save"></i> Kaydet';
        }
    });

    // Avatar upload
    const avatarUploadBtn = document.querySelector('.avatar-upload-btn');
    avatarUploadBtn?.addEventListener('click', function() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const avatar = document.querySelector('.profile-avatar-large');
                    avatar.innerHTML = `<img src="${e.target.result}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    });

    // Toggle switches
    const toggleSwitches = document.querySelectorAll('.toggle-switch input');
    toggleSwitches.forEach(toggle => {
        toggle.addEventListener('change', function() {
            const settingName = this.closest('.setting-item').querySelector('h4').textContent;
            const status = this.checked ? 'etkinleştirildi' : 'devre dışı bırakıldı';
            console.log(`${settingName} ${status}`);
        });
    });

    // Platform connection buttons
    const platformBtns = document.querySelectorAll('.platform-connection-item button');
    platformBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const platformName = this.closest('.platform-connection-item').querySelector('h4').textContent;
            const isConnected = this.closest('.platform-connection-item').classList.contains('connected');

            if (isConnected) {
                if (this.textContent.includes('Ayarlar')) {
                    alert(`${platformName} platform ayarları açılıyor...`);
                }
            } else {
                alert(`${platformName} platformuna bağlanılıyor...`);
                // Simulate connection
                setTimeout(() => {
                    this.closest('.platform-connection-item').classList.add('connected');
                    this.closest('.platform-connection-item').querySelector('.connection-status').textContent = 'Bağlı - Yeni hesap';
                    this.textContent = 'Ayarlar';
                    this.className = 'btn btn-outline btn-small';
                }, 2000);
            }
        });
    });

    // Security buttons
    const securityBtns = document.querySelectorAll('.security-item button');
    securityBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const actionText = this.textContent;
            alert(`${actionText} özelliği yakında aktif olacak!`);
        });
    });

    // Subscription buttons
    const subscriptionBtns = document.querySelectorAll('.plan-actions button');
    subscriptionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const actionText = this.textContent;
            if (actionText.includes('İptal')) {
                if (confirm('Aboneliğinizi iptal etmek istediğinizden emin misiniz?')) {
                    alert('Abonelik iptal talebiniz alındı. Müşteri hizmetleri en kısa sürede sizinle iletişime geçecek.');
                }
            } else {
                alert(`${actionText} özelliği yakında aktif olacak!`);
            }
        });
    });

    // Two-factor authentication
    const twoFactorBtn = document.querySelector('.setting-item button');
    twoFactorBtn?.addEventListener('click', function() {
        if (this.textContent.includes('Etkinleştir')) {
            alert('İki faktörlü doğrulama kurulum süreci başlatılıyor...');
            this.textContent = 'Devre Dışı Bırak';
            this.className = 'btn btn-outline btn-small';
        } else {
            if (confirm('İki faktörlü doğrulamayı devre dışı bırakmak istediğinizden emin misiniz?')) {
                this.textContent = 'Etkinleştir';
                this.className = 'btn btn-primary btn-small';
            }
        }
    });
}

// Reset user stats (for testing purposes)
function resetUserStats() {
    if (confirm('Tüm istatistikleri sıfırlamak istediğinizden emin misiniz?')) {
        userStats = {
            totalComments: 0,
            averageRating: 0,
            monthlyRevenue: 0,
            totalOrders: 0,
            ordersInProgress: 0,
            completedOrders: 0,
            cancelledOrders: 0
        };
        saveUserStats();
        updateStatsDisplay();
        alert('İstatistikler sıfırlandı!');
    }
}

// Support System JavaScript
function startLiveChat() {
    toggleChat();
}

function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    chatWindow.classList.toggle('active');

    if (chatWindow.classList.contains('active')) {
        document.getElementById('chatInput').focus();
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');
    const message = chatInput.value.trim();

    if (message) {
        // Add user message
        const userMessage = document.createElement('div');
        userMessage.className = 'chat-message user';
        userMessage.textContent = message;
        chatMessages.appendChild(userMessage);

        // Clear input
        chatInput.value = '';

        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Save message to admin panel (simulate sending to backend)
        const currentUser = {
            name: 'Ahmet Yılmaz', // Bu normalde oturum açmış kullanıcıdan gelir
            email: 'ahmet@email.com'
        };

        saveChatMessageToAdmin(currentUser, message);

        // Simulate support response
        setTimeout(() => {
            const supportMessage = document.createElement('div');
            supportMessage.className = 'chat-message support';

            const responses = [
                'Mesajınızı aldım, size yardımcı olmaya çalışayım.',
                'Bu konuda daha detaylı bilgi verebilir misiniz?',
                'Sorununuzu anlıyorum, çözüm üretiyorum.',
                'Bir uzmanımızı size bağlıyorum, lütfen bekleyin.',
                'Bu durumu araştırıp size geri dönüş yapacağım.'
            ];

            supportMessage.textContent = responses[Math.floor(Math.random() * responses.length)];
            chatMessages.appendChild(supportMessage);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 1000 + Math.random() * 2000);
    }
}

function saveChatMessageToAdmin(user, message) {
    // Bu fonksiyon müşteri mesajlarını admin panelde görünür hale getirir
    const chatData = {
        userId: user.email,
        userName: user.name,
        userEmail: user.email,
        message: message,
        timestamp: new Date().toLocaleString('tr-TR'),
        status: 'waiting' // Yeni mesaj olduğu için beklemede
    };

    // LocalStorage'a kaydet (gerçek uygulamada bu API call olur)
    let adminChats = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');

    // Mevcut sohbet var mı kontrol et
    let existingChat = adminChats.find(chat => chat.userEmail === user.email);

    if (existingChat) {
        // Mevcut sohbete mesaj ekle
        if (!existingChat.messages) existingChat.messages = [];
        existingChat.messages.push({
            id: existingChat.messages.length + 1,
            author: user.name,
            type: 'customer',
            content: message,
            timestamp: chatData.timestamp
        });
        existingChat.lastMessage = message;
        existingChat.messageCount = existingChat.messages.length;
        existingChat.unread = true;
        existingChat.status = 'waiting';
    } else {
        // Yeni sohbet oluştur
        const newChat = {
            id: 'chat-' + Date.now(),
            customerName: user.name,
            customerEmail: user.email,
            status: 'waiting',
            startTime: chatData.timestamp,
            lastMessage: message,
            messageCount: 1,
            unread: true,
            messages: [{
                id: 1,
                author: user.name,
                type: 'customer',
                content: message,
                timestamp: chatData.timestamp
            }]
        };
        adminChats.push(newChat);
    }

    localStorage.setItem('adminLiveChats', JSON.stringify(adminChats));

    // Admin panele bildirim gönder (eğer açıksa)
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({
            type: 'NEW_CHAT_MESSAGE',
            data: chatData
        }, '*');
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function openNewTicket() {
    document.getElementById('supportModal').classList.add('active');
}

function openNewTicket() {
    document.getElementById('supportModal').classList.add('active');
}

function closeSupportModal() {
    document.getElementById('supportModal').classList.remove('active');
    document.getElementById('supportForm').reset();
}

function submitSupportRequest() {
    const subject = document.getElementById('supportSubject').value;
    const category = document.getElementById('supportCategory').value;
    const priority = document.getElementById('supportPriority').value;
    const message = document.getElementById('supportMessage').value;

    if (!subject || !category || !message) {
        alert('Lütfen tüm zorunlu alanları doldurun!');
        return;
    }

    // Simulate ticket creation
    const ticketId = 'TKT-2024-' + String(Math.floor(Math.random() * 1000)).padStart(3, '0');

    // Add new ticket to the list
    const ticketsContainer = document.querySelector('.tickets-container');
    const newTicket = document.createElement('div');
    newTicket.className = 'ticket-card';
    newTicket.setAttribute('data-status', 'open');

    const priorityClass = priority === 'urgent' ? 'high' : priority === 'high' ? 'high' : priority === 'medium' ? 'medium' : 'low';
    const statusText = 'Açık';

    newTicket.innerHTML = `
        <div class="ticket-header">
            <div class="ticket-info">
                <h4 class="ticket-id">#${ticketId}</h4>
                <div class="ticket-meta">
                    <span class="ticket-date">${new Date().toLocaleDateString('tr-TR')}</span>
                    <span class="status-badge pending">${statusText}</span>
                    <span class="priority-badge ${priorityClass}">${priority === 'urgent' ? 'Acil' : priority === 'high' ? 'Yüksek' : priority === 'medium' ? 'Orta' : 'Düşük'}</span>
                </div>
            </div>
            <div class="ticket-actions">
                <button class="action-btn" onclick="viewTicket('${ticketId}')">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
        <div class="ticket-content">
            <h5 class="ticket-subject">${subject}</h5>
            <p class="ticket-preview">${message.substring(0, 100)}${message.length > 100 ? '...' : ''}</p>
            <div class="ticket-stats">
                <span><i class="fas fa-comment"></i> 1 Mesaj</span>
                <span><i class="fas fa-clock"></i> Şimdi</span>
            </div>
        </div>
    `;

    ticketsContainer.insertBefore(newTicket, ticketsContainer.firstChild);

    closeSupportModal();
    alert(`Destek talebiniz oluşturuldu!\nTicket ID: #${ticketId}\n\nEn kısa sürede size dönüş yapacağız.`);
}

function viewTicket(ticketId) {
    alert(`${ticketId} numaralı ticket detayları görüntüleniyor...`);
}

function openFAQ() {
    const faqSection = document.getElementById('faqSection');
    faqSection.style.display = faqSection.style.display === 'none' ? 'block' : 'none';
}

function toggleFAQ(element) {
    const answer = element.nextElementSibling;
    const icon = element.querySelector('i');

    element.classList.toggle('active');
    answer.classList.toggle('active');
}

function openVideoGuides() {
    alert('Video rehberler sayfası yakında açılacak!');
}

function openWhatsApp() {
    const phoneNumber = '905XXXXXXXXX'; // Gerçek WhatsApp numaranızı buraya ekleyin
    const message = 'Merhaba, ReviewBoost hakkında yardım almak istiyorum.';
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}

// Initialize when orders section is loaded
document.addEventListener('DOMContentLoaded', function() {
    const ordersNav = document.querySelector('[data-section="orders"]');
    if (ordersNav) {
        ordersNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeOrdersSection();
                simulateOrderProgress();
            }, 100);
        });
    }

    // Initialize profile section
    const profileNav = document.querySelector('[data-section="profile"]');
    if (profileNav) {
        profileNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeProfileSection();
            }, 100);
        });
    }

    // Initialize support section
    const supportNav = document.querySelector('[data-section="support"]');
    if (supportNav) {
        supportNav.addEventListener('click', function() {
            setTimeout(() => {
                initializeSupportSection();
            }, 100);
        });
    }
});

function initializeSupportSection() {
    // Ticket filter functionality
    const ticketStatusFilter = document.getElementById('ticketStatusFilter');
    if (ticketStatusFilter) {
        ticketStatusFilter.addEventListener('change', function() {
            filterTicketsByStatus(this.value);
        });
    }
}

function filterTicketsByStatus(status) {
    const ticketCards = document.querySelectorAll('.ticket-card');

    ticketCards.forEach(card => {
        if (status === 'all' || card.getAttribute('data-status') === status) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('supportModal');
    if (e.target === modal) {
        closeSupportModal();
    }
});

// Save order data to admin system
function saveOrderToAdmin(orderData) {
    try {
        // Get existing admin orders
        let adminOrders = JSON.parse(localStorage.getItem('reviewboost-admin-orders') || '[]');

        // Add new order
        adminOrders.push({
            ...orderData,
            progress: 0,
            completedComments: 0,
            createdAt: new Date().toISOString()
        });

        // Save to localStorage
        localStorage.setItem('reviewboost-admin-orders', JSON.stringify(adminOrders));

        console.log('Sipariş admin panele kaydedildi:', orderData.id);
    } catch (error) {
        console.error('Admin sipariş kaydetme hatası:', error);
    }
}

// Close chat when clicking outside
document.addEventListener('click', function(e) {
    const chatWidget = document.getElementById('liveChatWidget');
    const chatWindow = document.getElementById('chatWindow');

    if (chatWindow.classList.contains('active') && 
        !chatWidget.contains(e.target) && 
        !e.target.closest('.chat-window')) {
        chatWindow.classList.remove('active');
    }
});

// Order details viewing functions
function viewOrderDetails(orderId) {
    try {
        const customerOrders = JSON.parse(localStorage.getItem('reviewboost-admin-orders') || '[]');
        const order = customerOrders.find(o => o.id === orderId);

        if (!order) {
            alert('Sipariş bulunamadı!');
            return;
        }

        const photoSection = order.photos && order.photos.length > 0 ? `
            <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                <h4>📸 Müşteri Fotoğrafları (${order.photos.length} adet)</h4>
                <div class="photos-preview" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 10px; margin-top: 10px;">
                    ${order.photos.slice(0, 4).map(photo => `
                        <img src="${photo.data}" alt="${photo.name}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 8px; cursor: pointer;" onclick="viewOrderPhotos('${orderId}')">
                    `).join('')}
                    ${order.photos.length > 4 ? `<div style="width: 100px; height: 100px; background: rgba(0, 212, 170, 0.2); border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #00d4aa; cursor: pointer;" onclick="viewOrderPhotos('${orderId}')">+${order.photos.length - 4}</div>` : ''}
                </div>
                <button class="btn btn-primary" onclick="viewOrderPhotos('${orderId}')" style="margin-top: 10px; background: #00d4aa; border: none; padding: 8px 16px; border-radius: 6px; color: white; cursor: pointer;">
                    <i class="fas fa-images"></i> Tüm Fotoğrafları Görüntüle
                </button>
            </div>
        ` : '<p>Bu siparişte fotoğraf bulunmuyor.</p>';

        const modalHTML = `
            <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
                <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid rgba(0, 212, 170, 0.3); border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 600px; max-height: 90vh; overflow: auto;">
                    <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                        <h3 style="color: #ffffff; margin: 0;">Sipariş Detayları - ${order.id}</h3>
                        <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; border-radius: 6px; transition: all 0.3s ease;">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body" style="padding: 2rem; color: #ffffff;">
                        <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                            <h4>📋 Genel Bilgiler</h4>
                            <p><strong>Müşteri:</strong> ${order.customerName}</p>
                            <p><strong>E-posta:</strong> ${order.customerEmail}</p>
                            <p><strong>Platform:</strong> ${order.platform}</p>
                            <p><strong>Tarih:</strong> ${order.date}</p>
                            <p><strong>Durum:</strong> ${getStatusText(order.status)}</p>
                            <p><strong>Tutar:</strong> ₺${order.amount}</p>
                        </div>

                        <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                            <h4>🎯 Sipariş İçeriği</h4>
                            <p><strong>Yorum Sayısı:</strong> ${order.commentCount}</p>
                            <p><strong>Rating:</strong> ${order.rating} ⭐</p>
                            <p><strong>Teslimat:</strong> ${order.delivery}</p>
                            <p><strong>Ürün URL:</strong> <a href="${order.productUrl}" target="_blank" style="color: #00d4aa; text-decoration: underline;">${order.productUrl}</a></p>
                        </div>

                        ${order.customComment ? `
                            <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                                <h4>💬 Özel Yorum</h4>
                                <p style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 6px; margin: 0;">${order.customComment}</p>
                            </div>
                        ` : ''}

                        ${order.keywords ? `
                            <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                                <h4>🔑 Anahtar Kelimeler</h4>
                                <p>${order.keywords}</p>
                            </div>
                        ` : ''}

                        <div class="order-detail-section" style="margin-bottom: 1.5rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                            ${photoSection}
                        </div>
                    </div>
                    <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid rgba(51, 51, 68, 0.4); display: flex; gap: 1rem; justify-content: flex-end; background: rgba(0, 212, 170, 0.02);">
                        <button onclick="closeOrderDetailsModal()" style="background: transparent; border: 2px solid rgba(51, 51, 68, 0.4); color: #a0a0a0; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; transition: all 0.3s ease;">
                            Kapat
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Add click outside to close
        document.getElementById('orderDetailsModal').addEventListener('click', function(e) {
            if (e.target === this) {
                closeOrderDetailsModal();
            }
        });

    } catch (error) {
        console.error('Sipariş detayları yükleme hatası:', error);
        alert('Sipariş detayları yüklenirken bir hata oluştu.');
    }
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function viewOrderPhotos(orderId) {
    try {
        const customerOrders = JSON.parse(localStorage.getItem('reviewboost-admin-orders') || '[]');
        const order = customerOrders.find(o => o.id === orderId);

        if (!order || !order.photos || order.photos.length === 0) {
            alert('Bu siparişte fotoğraf bulunmuyor!');
            return;
        }

        const photosHTML = order.photos.map((photo, index) => `
            <div class="photo-item" style="margin-bottom: 20px;">
                <img src="${photo.data}" alt="${photo.name}" style="width: 100%; max-width: 400px; height: auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);">
                <p style="margin-top: 10px; color: #a0a0a0; font-size: 14px;">${photo.name} (${(photo.size / 1024).toFixed(1)} KB)</p>
            </div>
        `).join('');

        const photosModalHTML = `
            <div class="photos-modal-overlay" id="photosModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.9); display: flex; align-items: center; justify-content: center; z-index: 10001;">
                <div class="photos-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid rgba(0, 212, 170, 0.3); border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 800px; max-height: 90vh; overflow: auto;">
                    <div class="modal-header" style="padding: 1.5rem 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                        <h3 style="color: #ffffff; margin: 0;">Müşteri Fotoğrafları - ${order.id}</h3>
                        <button onclick="closePhotosModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; border-radius: 6px;">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body" style="padding: 2rem; text-align: center;">
                        ${photosHTML}
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', photosModalHTML);

        // Add click outside to close
        document.getElementById('photosModal').addEventListener('click', function(e) {
            if (e.target === this) {
                closePhotosModal();
            }
        });

    } catch (error) {
        console.error('Fotoğraf görüntüleme hatası:', error);
        alert('Fotoğraflar yüklenirken bir hata oluştu.');
    }
}

function closePhotosModal() {
    const modal = document.getElementById('photosModal');
    if (modal) {
        modal.remove();
    }
}

function getStatusText(status) {
    const statusTexts = {
        'pending': 'Beklemede',
        'processing': 'İşlemde',
        'completed': 'Tamamlandı',
        'cancelled': 'İptal Edildi'
    };
    return statusTexts[status] || status;
}

// Make functions global for onclick handlers
window.viewOrderDetails = viewOrderDetails;
window.closeOrderDetailsModal = closeOrderDetailsModal;
window.viewOrderPhotos = viewOrderPhotos;
window.closePhotosModal = closePhotosModal;