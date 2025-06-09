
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
