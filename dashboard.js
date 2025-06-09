// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Sidebar toggle functionality
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');

    function toggleSidebar() {
        sidebar.classList.toggle('collapsed');
        sidebar.classList.toggle('active');
        mainContent.classList.toggle('expanded');
    }

    sidebarToggle?.addEventListener('click', toggleSidebar);
    mobileMenuBtn?.addEventListener('click', toggleSidebar);

    // Navigation functionality
    const navItems = document.querySelectorAll('.nav-item');
    const contentSections = document.querySelectorAll('.content-section');
    const pageTitle = document.querySelector('.page-title');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();

            // Remove active class from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));

            // Add active class to clicked item
            this.classList.add('active');

            // Hide all content sections
            contentSections.forEach(section => section.classList.remove('active'));

            // Show target section
            const targetSection = this.getAttribute('data-section');
            const targetElement = document.getElementById(targetSection);
            if (targetElement) {
                targetElement.classList.add('active');

                // Update page title
                const sectionTitle = this.querySelector('span').textContent;
                pageTitle.textContent = sectionTitle;
            }

            // Close sidebar on mobile after navigation
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
                sidebar.classList.add('collapsed');
                mainContent.classList.add('expanded');
            }
        });
    });

    // Initialize charts
    initializeCharts();

    // Real-time updates simulation
    startRealTimeUpdates();
});

// Chart initialization
function initializeCharts() {
    // Platform Chart
    const platformCtx = document.getElementById('platformChart');
    if (platformCtx) {
        // Set fixed dimensions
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
                    animateRotate: false,
                    animateScale: false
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
                        backgroundColor: 'rgba(26, 27, 46, 0.9)',
                        titleColor: '#ffffff',
                        bodyColor: '#a0a0a0',
                        borderColor: '#00d4aa',
                        borderWidth: 1,
                        caretPadding: 4,
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + '%';
                            }
                        }
                    }
                }
            }
        });
    }
}

// Real-time updates simulation
function startRealTimeUpdates() {
    // Simulate real-time stat updates
    setInterval(() => {
        updateRandomStat();
    }, 5000);

    // Simulate new activities
    setInterval(() => {
        addNewActivity();
    }, 10000);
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
            let orderDetails = `Siparişiniz başarıyla oluşturuldu!\n\nPlatform: ${selectedPlatform.querySelector('span').textContent}\nYorum Sayısı: ${commentCount}\nRating: ${selectedRating} yıldız\nTeslimat: ${selectedDelivery === '24h' ? '24 Saat' : selectedDelivery === '3days' ? '3 Gün' : '7 Gün'}`;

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

// Window resize handler
window.addEventListener('resize', function() {
    if (window.innerWidth > 1024) {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');

        sidebar.classList.remove('collapsed', 'active');
        mainContent.classList.remove('expanded');
    }
});

// Close sidebar when clicking outside on mobile
document.addEventListener('click', function(e) {
    if (window.innerWidth <= 1024) {
        const sidebar = document.getElementById('sidebar');
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');

        if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            sidebar.classList.remove('active');
            sidebar.classList.add('collapsed');
            document.querySelector('.main-content').classList.add('expanded');
        }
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
            alert(`${orderId} siparişinin detayları gösteriliyor...`);
            // Here you would typically open a modal or navigate to a detail page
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
                const orderDetails = orderCard.querySelector('.order-details');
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
                                            <span>4.9</span>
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

// Support Section JavaScript
function initializeSupportSection() {
    // Quick action buttons
    const quickActionBtns = document.querySelectorAll('.quick-action-card button');
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const actionText = this.closest('.quick-action-card').querySelector('h4').textContent;
            
            if (actionText.includes('Sık Sorulan')) {
                showFAQModal();
            } else if (actionText.includes('Kullanım Kılavuzu')) {
                alert('Kullanım kılavuzu sayfasına yönlendiriliyorsunuz...');
            } else if (actionText.includes('Video Eğitimler')) {
                alert('Video eğitim sayfasına yönlendiriliyorsunuz...');
            } else if (actionText.includes('Sorun Giderme')) {
                alert('Sorun giderme sihirbazı başlatılıyor...');
            }
        });
    });

    // Contact form submission
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const subject = formData.get('subject') || this.querySelector('select').value;
            const priority = formData.get('priority');
            const message = this.querySelector('textarea').value;
            
            if (!subject) {
                alert('Lütfen bir konu seçin!');
                return;
            }
            
            if (!message.trim()) {
                alert('Lütfen mesajınızı yazın!');
                return;
            }
            
            // Simulate form submission
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gönderiliyor...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                alert('Mesajınız başarıyla gönderildi! En kısa sürede size dönüş yapacağız.');
                this.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Add new ticket to list
                addNewTicket(subject, message, priority);
            }, 2000);
        });
    }

    // Ticket filter
    const ticketFilter = document.querySelector('.tickets-filter select');
    if (ticketFilter) {
        ticketFilter.addEventListener('change', function() {
            filterTickets(this.value);
        });
    }

    // Ticket action buttons
    const ticketBtns = document.querySelectorAll('.ticket-card button');
    ticketBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const ticketId = this.closest('.ticket-card').querySelector('h4').textContent;
            const actionText = this.textContent;
            
            if (actionText.includes('Yanıtla')) {
                alert(`${ticketId} numaralı talebe yanıt yazma sayfası açılıyor...`);
            } else if (actionText.includes('Detaylar')) {
                alert(`${ticketId} numaralı talebin detayları gösteriliyor...`);
            } else if (actionText.includes('Takip Et')) {
                alert(`${ticketId} numaralı talep takibe alındı. Bildirimler aktif edildi.`);
            }
        });
    });

    // Contact method buttons
    const contactMethodBtns = document.querySelectorAll('.contact-method button');
    contactMethodBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const methodName = this.closest('.contact-method').querySelector('h4').textContent;
            
            if (methodName.includes('Canlı Destek')) {
                alert('Canlı destek penceresi açılıyor...');
            } else if (methodName.includes('WhatsApp')) {
                window.open('https://wa.me/905551234567', '_blank');
            } else if (methodName.includes('E-posta')) {
                window.open('mailto:destek@reviewboost.com', '_blank');
            } else if (methodName.includes('Telegram')) {
                window.open('https://t.me/reviewboost_destek', '_blank');
            }
        });
    });

    // File upload handling
    const fileInput = document.getElementById('supportFile');
    if (fileInput) {
        fileInput.addEventListener('change', function() {
            const files = Array.from(this.files);
            const fileNames = files.map(file => file.name).join(', ');
            
            if (files.length > 0) {
                const label = this.nextElementSibling;
                label.querySelector('span').textContent = `${files.length} dosya seçildi: ${fileNames}`;
                label.style.borderColor = 'rgba(0, 212, 170, 0.5)';
                label.style.background = 'rgba(0, 212, 170, 0.1)';
            }
        });
    }
}

function showFAQModal() {
    const faqData = [
        {
            question: "Sipariş verdikten sonra ne kadar sürede teslim alırım?",
            answer: "Seçtiğiniz teslimat seçeneğine göre 24 saat ile 7 gün arasında değişmektedir. Acil siparişler 24 saat içinde tamamlanır."
        },
        {
            question: "Yorumlar gerçek mi, bot mu?",
            answer: "Tüm yorumlarımız gerçek kullanıcılar tarafından yazılmaktadır. Yapay zeka sadece konu ve ton belirleme için kullanılır."
        },
        {
            question: "Platform hesabımda sorun yaşarım mı?",
            answer: "Hayır, tüm işlemler platform kurallarına uygun şekilde yapılmaktadır. 5 yıllık deneyimimizde hiçbir müşterimizin hesabında sorun yaşanmamıştır."
        },
        {
            question: "Para iade garantiniz var mı?",
            answer: "Evet, 30 gün para iade garantimiz bulunmaktadır. Memnun kalmazsanız ücretinizin tamamını iade ediyoruz."
        },
        {
            question: "Hangi platformları destekliyorsunuz?",
            answer: "Şu anda Etsy, eBay ve Fiverr platformlarını destekliyoruz. Yakında Amazon ve diğer platformlar da eklenecek."
        }
    ];
    
    let faqHtml = '<div style="max-height: 400px; overflow-y: auto;">';
    faqData.forEach((faq, index) => {
        faqHtml += `
            <div style="margin-bottom: 16px; padding: 16px; background: rgba(51, 51, 68, 0.3); border-radius: 8px;">
                <h4 style="color: #00d4aa; margin-bottom: 8px; font-size: 16px;">${faq.question}</h4>
                <p style="color: #a0a0a0; margin: 0; line-height: 1.5;">${faq.answer}</p>
            </div>
        `;
    });
    faqHtml += '</div>';
    
    alert('Sık Sorulan Sorular:\n\n' + faqData.map((faq, i) => `${i + 1}. ${faq.question}\n${faq.answer}`).join('\n\n'));
}

function filterTickets(status) {
    const tickets = document.querySelectorAll('.ticket-card');
    
    tickets.forEach(ticket => {
        const ticketStatus = ticket.querySelector('.ticket-status').textContent.toLowerCase();
        
        if (status === 'all' || 
            (status === 'open' && ticketStatus.includes('açık')) ||
            (status === 'pending' && ticketStatus.includes('beklemede')) ||
            (status === 'resolved' && ticketStatus.includes('çözüldü')) ||
            (status === 'closed' && ticketStatus.includes('kapalı'))) {
            ticket.style.display = 'block';
        } else {
            ticket.style.display = 'none';
        }
    });
}

function addNewTicket(subject, message, priority) {
    const ticketsList = document.querySelector('.tickets-list');
    if (!ticketsList) return;
    
    const ticketNumber = '#TIC-2024-' + String(Math.floor(Math.random() * 1000)).padStart(3, '0');
    const priorityClass = priority || 'medium';
    const priorityText = {
        'low': 'Düşük',
        'medium': 'Orta', 
        'high': 'Yüksek',
        'urgent': 'Acil'
    }[priority] || 'Orta';
    
    const newTicket = document.createElement('div');
    newTicket.className = 'ticket-card';
    newTicket.style.opacity = '0';
    newTicket.style.transform = 'translateY(-20px)';
    
    newTicket.innerHTML = `
        <div class="ticket-header">
            <div class="ticket-info">
                <h4>${ticketNumber}</h4>
                <p class="ticket-subject">${subject}</p>
            </div>
            <div class="ticket-meta">
                <span class="ticket-status open">Açık</span>
                <span class="ticket-priority ${priorityClass}">${priorityText}</span>
            </div>
        </div>
        <div class="ticket-details">
            <p>${message.substring(0, 100)}${message.length > 100 ? '...' : ''}</p>
            <div class="ticket-footer">
                <span class="ticket-date">Şimdi</span>
                <button class="btn btn-outline btn-small">Yanıtla</button>
            </div>
        </div>
    `;
    
    // Insert at the beginning
    ticketsList.insertBefore(newTicket, ticketsList.firstChild);
    
    // Animate in
    setTimeout(() => {
        newTicket.style.transition = 'all 0.3s ease';
        newTicket.style.opacity = '1';
        newTicket.style.transform = 'translateY(0)';
    }, 100);
    
    // Add event listener to new ticket button
    const newTicketBtn = newTicket.querySelector('button');
    newTicketBtn.addEventListener('click', function() {
        alert(`${ticketNumber} numaralı talebe yanıt yazma sayfası açılıyor...`);
    });
});