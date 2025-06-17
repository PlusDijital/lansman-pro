
// Dashboard JavaScript - Tam Yeniden Yazılmış Versiyon

// Global değişkenler
let currentSection = 'dashboard';
let selectedPlatform = null;
let selectedRating = 5;
let selectedDelivery = '3days';
let uploadedPhotos = [];

// DOM yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    initializeNavigationSystem();
    initializeRatingMaker();
    initializePlatformChart();
    initializeMobileNavigation();
    initializeLiveChat();
    initializePhotoUpload();
    initializePriceCalculator();
    initializeStarRating();
    initializeDeliveryOptions();
    initializeFAQ();
    initializeQuickActions();
    initializeFilters();
    initializeProfileEdit();
});

// Ana dashboard başlatma
function initializeDashboard() {
    console.log('Dashboard başlatılıyor...');
    
    // İlk olarak dashboard bölümünü aktif et
    showSection('dashboard');
    
    // Sidebar toggle işlevselliği
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('collapsed');
            mainContent.classList.toggle('expanded');
        });
    }
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
    // Sidebar dışında tıklandığında kapat (mobil)
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
}

// Navigasyon sistemi
function initializeNavigationSystem() {
    // Sol panel navigasyon linkleri
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    const pageTitle = document.querySelector('.page-title');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetSection = this.getAttribute('data-section');
            if (!targetSection) return;
            
            // Tüm nav itemlerden active sınıfını kaldır
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Bu nav item'e active sınıfı ekle
            this.classList.add('active');
            
            // Bölümü göster
            showSection(targetSection);
            
            // Sayfa başlığını güncelle
            const sectionTitle = this.querySelector('span').textContent;
            if (pageTitle) {
                pageTitle.textContent = sectionTitle;
            }
            
            // Mobil menüyü kapat
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) {
                sidebar.classList.remove('active');
            }
            
            console.log('Navigasyon:', targetSection);
        });
    });
}

// Bölüm gösterme fonksiyonu
function showSection(sectionName) {
    // Tüm bölümleri gizle
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Hedef bölümü göster
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        currentSection = sectionName;
        
        // Bölüme özel işlemleri çalıştır
        switch(sectionName) {
            case 'dashboard':
                initializePlatformChart();
                break;
            case 'rating-maker':
                initializeRatingMaker();
                break;
            case 'orders':
                loadOrders();
                break;
            case 'profile':
                loadProfile();
                break;
            case 'support':
                loadSupportTickets();
                break;
        }
        
        console.log('Bölüm gösterildi:', sectionName);
    } else {
        console.error('Bölüm bulunamadı:', sectionName);
    }
}

// Rating Maker başlatma
function initializeRatingMaker() {
    // Platform seçimi
    const platformOptions = document.querySelectorAll('.platform-option');
    platformOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Tüm seçeneklerden active sınıfını kaldır
            platformOptions.forEach(opt => opt.classList.remove('active'));
            
            // Bu seçeneğe active sınıfı ekle
            this.classList.add('active');
            
            // Seçili platformu kaydet
            selectedPlatform = this.getAttribute('data-platform');
            console.log('Platform seçildi:', selectedPlatform);
            
            // Form verilerini güncelle
            updateRatingForm();
        });
    });
}

// Platform chart başlatma
function initializePlatformChart() {
    const canvas = document.getElementById('platformChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Chart verilerini temizle
    if (window.platformChartInstance) {
        window.platformChartInstance.destroy();
    }
    
    // Yeni chart oluştur
    window.platformChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Etsy', 'eBay', 'Fiverr'],
            datasets: [{
                data: [0, 0, 0], // Başlangıçta sıfır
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
                        usePointStyle: true,
                        padding: 20
                    }
                }
            }
        }
    });
}

// Mobil navigasyon
function initializeMobileNavigation() {
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item[data-section]');
    
    mobileNavItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetSection = this.getAttribute('data-section');
            if (!targetSection) return;
            
            // Tüm mobil nav itemlerden active sınıfını kaldır
            mobileNavItems.forEach(nav => nav.classList.remove('active'));
            
            // Bu nav item'e active sınıfı ekle
            this.classList.add('active');
            
            // Bölümü göster
            showSection(targetSection);
        });
    });
}

// Canlı sohbet
function initializeLiveChat() {
    const chatButton = document.querySelector('.chat-button');
    const chatWindow = document.getElementById('chatWindow');
    const chatClose = document.querySelector('.chat-close');
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');
    
    if (chatButton) {
        chatButton.addEventListener('click', toggleChat);
    }
    
    if (chatClose) {
        chatClose.addEventListener('click', toggleChat);
    }
    
    if (chatInput) {
        chatInput.addEventListener('keypress', handleChatKeyPress);
    }
}

function toggleChat() {
    const chatWindow = document.getElementById('chatWindow');
    if (chatWindow) {
        chatWindow.classList.toggle('active');
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');
    
    if (!chatInput || !chatMessages) return;
    
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Kullanıcı mesajını ekle
    const userMessage = document.createElement('div');
    userMessage.className = 'chat-message user';
    userMessage.textContent = message;
    chatMessages.appendChild(userMessage);
    
    // Input'u temizle
    chatInput.value = '';
    
    // Destek cevabını simüle et
    setTimeout(() => {
        const supportMessage = document.createElement('div');
        supportMessage.className = 'chat-message support';
        supportMessage.textContent = 'Mesajınız alındı. Bir temsilcimiz en kısa sürede size dönüş yapacaktır.';
        chatMessages.appendChild(supportMessage);
        
        // Scroll'u en alta kaydır
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);
    
    // Scroll'u en alta kaydır
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Fotoğraf yükleme
function initializePhotoUpload() {
    const photoUploadArea = document.getElementById('photoUploadArea');
    const photoInput = document.getElementById('photoInput');
    const uploadedPhotos = document.getElementById('uploadedPhotos');
    
    if (!photoUploadArea || !photoInput) return;
    
    // Tıklama ile dosya seçimi
    photoUploadArea.addEventListener('click', function() {
        photoInput.click();
    });
    
    // Drag & drop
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
        
        const files = e.dataTransfer.files;
        handlePhotoFiles(files);
    });
    
    // Dosya seçimi
    photoInput.addEventListener('change', function() {
        handlePhotoFiles(this.files);
    });
}

function handlePhotoFiles(files) {
    const uploadedPhotos = document.getElementById('uploadedPhotos');
    if (!uploadedPhotos) return;
    
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const photoItem = document.createElement('div');
                photoItem.className = 'photo-item';
                photoItem.innerHTML = `
                    <img src="${e.target.result}" alt="Uploaded photo">
                    <button class="photo-remove" onclick="removePhoto(this)">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                uploadedPhotos.appendChild(photoItem);
            };
            reader.readAsDataURL(file);
        }
    });
}

function removePhoto(button) {
    const photoItem = button.closest('.photo-item');
    if (photoItem) {
        photoItem.remove();
    }
}

// Fiyat hesaplayıcı
function initializePriceCalculator() {
    const commentCountSelect = document.getElementById('commentCount');
    const deliveryOptions = document.querySelectorAll('input[name="delivery"]');
    
    if (commentCountSelect) {
        commentCountSelect.addEventListener('change', updatePrice);
    }
    
    deliveryOptions.forEach(option => {
        option.addEventListener('change', updatePrice);
    });
    
    // İlk fiyatı hesapla
    updatePrice();
}

function updatePrice() {
    const commentCount = parseInt(document.getElementById('commentCount')?.value) || 1;
    const deliveryOption = document.querySelector('input[name="delivery"]:checked')?.value || '3days';
    
    const basePrice = commentCount * 30;
    let deliveryPrice = 0;
    
    switch(deliveryOption) {
        case '24h':
            deliveryPrice = 50;
            break;
        case '7days':
            deliveryPrice = -25;
            break;
        default:
            deliveryPrice = 0;
    }
    
    const totalPrice = basePrice + deliveryPrice;
    
    // Fiyatları güncelle
    const basePriceElement = document.getElementById('basePrice');
    const deliveryPriceElement = document.getElementById('deliveryPrice');
    const totalPriceElement = document.getElementById('totalPrice');
    
    if (basePriceElement) basePriceElement.textContent = `₺${basePrice}`;
    if (deliveryPriceElement) deliveryPriceElement.textContent = `₺${deliveryPrice}`;
    if (totalPriceElement) totalPriceElement.textContent = `₺${totalPrice}`;
}

// Yıldız rating sistemi
function initializeStarRating() {
    const stars = document.querySelectorAll('.star-rating i');
    const ratingText = document.querySelector('.rating-text');
    
    stars.forEach((star, index) => {
        star.addEventListener('click', function() {
            selectedRating = index + 1;
            
            // Tüm yıldızları temizle
            stars.forEach(s => s.classList.remove('active'));
            
            // Seçili yıldızları aktif et
            for (let i = 0; i <= index; i++) {
                stars[i].classList.add('active');
            }
            
            // Rating tekstini güncelle
            if (ratingText) {
                ratingText.textContent = `${selectedRating} Yıldız`;
            }
        });
        
        star.addEventListener('mouseover', function() {
            // Hover efekti
            stars.forEach(s => s.classList.remove('active'));
            for (let i = 0; i <= index; i++) {
                stars[i].classList.add('active');
            }
        });
    });
    
    // Mouse leave'de orijinal rating'i göster
    const starRating = document.querySelector('.star-rating');
    if (starRating) {
        starRating.addEventListener('mouseleave', function() {
            stars.forEach(s => s.classList.remove('active'));
            for (let i = 0; i < selectedRating; i++) {
                stars[i].classList.add('active');
            }
        });
    }
}

// Teslimat seçenekleri
function initializeDeliveryOptions() {
    const deliveryOptions = document.querySelectorAll('input[name="delivery"]');
    
    deliveryOptions.forEach(option => {
        option.addEventListener('change', function() {
            selectedDelivery = this.value;
            updatePrice();
        });
    });
}

// FAQ sistemi
function initializeFAQ() {
    // FAQ toggle fonksiyonu global olarak tanımlanır
    window.toggleFAQ = function(questionElement) {
        const faqItem = questionElement.closest('.faq-item');
        const answer = faqItem.querySelector('.faq-answer');
        const icon = questionElement.querySelector('i');
        
        if (answer.classList.contains('active')) {
            answer.classList.remove('active');
            questionElement.classList.remove('active');
        } else {
            // Diğer FAQ'ları kapat
            document.querySelectorAll('.faq-answer.active').forEach(activeAnswer => {
                activeAnswer.classList.remove('active');
            });
            document.querySelectorAll('.faq-question.active').forEach(activeQuestion => {
                activeQuestion.classList.remove('active');
            });
            
            // Bu FAQ'ı aç
            answer.classList.add('active');
            questionElement.classList.add('active');
        }
    };
}

// Hızlı işlemler
function initializeQuickActions() {
    const quickActionBtns = document.querySelectorAll('.quick-action-btn[data-section]');
    
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const targetSection = this.getAttribute('data-section');
            if (targetSection) {
                showSection(targetSection);
                
                // Sol panelde de ilgili menüyü aktif et
                const navItem = document.querySelector(`.nav-item[data-section="${targetSection}"]`);
                if (navItem) {
                    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
                    navItem.classList.add('active');
                }
            }
        });
    });
}

// Filtreler
function initializeFilters() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Tüm tablerden active sınıfını kaldır
            filterTabs.forEach(t => t.classList.remove('active'));
            
            // Bu tab'e active sınıfı ekle
            this.classList.add('active');
            
            const status = this.getAttribute('data-status');
            console.log('Filtre seçildi:', status);
            
            // Burada filtreleme işlemi yapılabilir
            filterOrders(status);
        });
    });
}

// Profil düzenleme
function initializeProfileEdit() {
    const editProfileBtn = document.querySelector('.edit-profile-btn');
    const formInputs = document.querySelectorAll('.profile-form .form-input');
    
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', function() {
            const isEditing = this.textContent.trim().includes('Düzenle');
            
            if (isEditing) {
                // Düzenleme moduna geç
                formInputs.forEach(input => {
                    input.removeAttribute('readonly');
                    input.classList.add('editing');
                });
                
                this.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                this.classList.remove('btn-outline');
                this.classList.add('btn-primary');
            } else {
                // Kaydet ve düzenleme modundan çık
                formInputs.forEach(input => {
                    input.setAttribute('readonly', true);
                    input.classList.remove('editing');
                });
                
                this.innerHTML = '<i class="fas fa-edit"></i> Düzenle';
                this.classList.remove('btn-primary');
                this.classList.add('btn-outline');
                
                // Burada profil kaydetme işlemi yapılabilir
                showAlert('Profil bilgileriniz başarıyla güncellendi!', 'success');
            }
        });
    }
}

// Destek fonksiyonları
function updateRatingForm() {
    // Form güncellemeleri burada yapılabilir
    console.log('Rating form güncellendi');
}

function loadOrders() {
    console.log('Siparişler yükleniyor...');
}

function loadProfile() {
    console.log('Profil yükleniyor...');
}

function loadSupportTickets() {
    console.log('Destek biletleri yükleniyor...');
}

function filterOrders(status) {
    console.log('Siparişler filtreleniyor:', status);
}

function showAlert(message, type) {
    // Basit alert sistemi
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        z-index: 9999;
        font-weight: 600;
        ${type === 'success' ? 'background: #28a745;' : 'background: #dc3545;'}
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

// Destek modal fonksiyonları (global)
window.openNewTicket = function() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.classList.add('active');
    }
};

window.closeSupportModal = function() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.classList.remove('active');
    }
};

window.submitSupportRequest = function() {
    const subject = document.getElementById('supportSubject')?.value;
    const category = document.getElementById('supportCategory')?.value;
    const message = document.getElementById('supportMessage')?.value;
    
    if (!subject || !category || !message) {
        showAlert('Lütfen tüm alanları doldurun!', 'error');
        return;
    }
    
    // Burada destek talebi gönderme işlemi yapılır
    showAlert('Destek talebiniz başarıyla gönderildi!', 'success');
    closeSupportModal();
    
    // Formu temizle
    document.getElementById('supportSubject').value = '';
    document.getElementById('supportCategory').value = '';
    document.getElementById('supportMessage').value = '';
};

// Diğer destek fonksiyonları
window.startLiveChat = function() {
    toggleChat();
};

window.openFAQ = function() {
    showSection('support');
    const faqSection = document.getElementById('faqSection');
    if (faqSection) {
        faqSection.style.display = 'block';
        faqSection.scrollIntoView({ behavior: 'smooth' });
    }
};

window.openVideoGuides = function() {
    showAlert('Video rehberler yakında eklenecek!', 'info');
};

window.openWhatsApp = function() {
    window.open('https://wa.me/905555555555', '_blank');
};

console.log('Dashboard.js başarıyla yüklendi!');
