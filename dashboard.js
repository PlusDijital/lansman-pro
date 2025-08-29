
// Global variables
let currentUser = null;
let userOrders = [];
let orderComments = {};

// API Base URL
const API_BASE = window.location.origin + '/api';

// Dashboard initialization
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Dashboard.js başarıyla yüklendi!');
    initializeDashboard();
});

async function initializeDashboard() {
    console.log('🚀 Dashboard yükleniyor...');
    
    try {
        console.log('🚀 Dashboard başlatılıyor...');
        
        // Admin panel senkronizasyonu başlat
        console.log('🔗 Admin panel senkronizasyonu başlatılıyor...');
        
        setupMobileNavigation();
        setupLiveSupport();
        await loadDashboardData();
        setupNavigation();
        
        console.log('📊 Dashboard yüklendi');
        
    } catch (error) {
        console.error('❌ Dashboard yükleme hatası:', error);
        showAlert('Dashboard yüklenirken bir hata oluştu', 'error');
    }
}

// Mobile Navigation Setup
function setupMobileNavigation() {
    console.log('📱 Mobil navigasyon hazır');
    
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const sidebar = document.querySelector('.dashboard-sidebar');
    
    if (mobileMenuBtn && sidebar) {
        mobileMenuBtn.addEventListener('click', function() {
            sidebar.classList.toggle('mobile-open');
        });
        
        // Close sidebar when clicking outside
        document.addEventListener('click', function(e) {
            if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('mobile-open');
            }
        });
    }
}

// Live Support Setup
function setupLiveSupport() {
    console.log('💬 Canlı destek başlatıldı');
    
    const supportBtn = document.querySelector('.live-support-btn');
    if (supportBtn) {
        supportBtn.addEventListener('click', function() {
            showAlert('💬 Canlı destek özelliği yakında aktif olacak!', 'info');
        });
    }
}

// Load Dashboard Data
async function loadDashboardData() {
    try {
        console.log('📊 Dashboard istatistikleri güncelleniyor...');
        
        // Load user data from localStorage
        currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
        userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        orderComments = JSON.parse(localStorage.getItem('orderComments') || '{}');
        
        // Calculate stats
        const totalSpent = userOrders.reduce((sum, order) => sum + (order.total_price || 0), 0);
        const allTimeComments = userOrders.reduce((sum, order) => sum + (order.comment_count || 0), 0);
        const totalProducts = userOrders.length;
        const completedOrders = userOrders.filter(order => order.status === 'Tamamlandı').length;
        const pendingOrders = userOrders.filter(order => order.status === 'Beklemede').length;
        
        // Update stats in UI
        updateDashboardStats({
            totalSpent,
            allTimeComments,
            totalProducts,
            completedOrders,
            pendingOrders
        });
        
        console.log('💰 Dashboard istatistikleri güncellendi:', {
            totalSpent,
            allTimeComments,
            totalProducts,
            completedOrders,
            pendingOrders
        });
        
        // Load orders for current section
        loadOrdersSection();
        
    } catch (error) {
        console.error('❌ Dashboard data yükleme hatası:', error);
    }
}

// Update Dashboard Stats
function updateDashboardStats(stats) {
    // Update stat elements
    const statElements = {
        'total-spent': `$${stats.totalSpent}`,
        'total-comments': stats.allTimeComments.toString(),
        'total-products': stats.totalProducts.toString(),
        'completed-orders': stats.completedOrders.toString(),
        'pending-orders': stats.pendingOrders.toString()
    };
    
    Object.entries(statElements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    });
}

// Navigation Setup
function setupNavigation() {
    const navItems = document.querySelectorAll('.menu-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            const section = this.getAttribute('data-section');
            if (section) {
                showSection(section);
            }
        });
    });
    
    // Show default section
    showSection('rating-maker');
}

// Show Section
function showSection(sectionName) {
    console.log('📄 Bölüm değiştirildi:', sectionName);
    
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update active navigation
    const navItems = document.querySelectorAll('.menu-item');
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === sectionName) {
            item.classList.add('active');
        }
    });
    
    // Load section specific data
    if (sectionName === 'orders') {
        loadOrdersSection();
    }
}

// Load Orders Section
function loadOrdersSection() {
    const ordersContainer = document.querySelector('.orders-container');
    if (!ordersContainer) return;
    
    ordersContainer.innerHTML = '';
    
    if (userOrders.length === 0) {
        ordersContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Henüz siparişiniz bulunmuyor</h3>
                <p>İlk siparişinizi vermek için Rating Maker bölümünü kullanın.</p>
            </div>
        `;
        return;
    }
    
    userOrders.forEach(order => {
        const orderCard = createOrderCard(order);
        ordersContainer.appendChild(orderCard);
    });
}

// Create Order Card
function createOrderCard(order) {
    const card = document.createElement('div');
    card.className = 'order-card';
    
    const comments = orderComments[order.id] || [];
    const statusClass = getStatusClass(order.status);
    const progressWidth = order.progress || 0;
    
    card.innerHTML = `
        <div class="order-header">
            <div class="order-info">
                <h3>Sipariş #${order.id}</h3>
                <span class="order-status status-${statusClass}">${order.status || 'Beklemede'}</span>
            </div>
            <div class="order-details">
                <p><strong>Kullanıcı:</strong> ${order.username || 'N/A'}</p>
                <p><strong>Platform:</strong> <span class="platform-badge platform-${order.platform.toLowerCase()}">${order.platform}</span></p>
                <p><strong>Yorum Sayısı:</strong> ${order.comment_count}</p>
                <p><strong>Rating:</strong> ${'⭐'.repeat(order.rating)}</p>
                <p><strong>Tutar:</strong> $${order.total_price}</p>
                <p><strong>Tarih:</strong> ${formatDate(order.created_at)}</p>
                <p><strong>İlerleme:</strong> ${progressWidth}%</p>
            </div>
        </div>
        
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${progressWidth}%"></div>
        </div>
        
        <div class="order-actions">
            <button class="btn btn-outline btn-sm" onclick="toggleOrderDetails(${order.id})">
                <i class="fas fa-eye"></i>
                Detaylar
            </button>
            <button class="btn btn-success btn-sm">
                <i class="fas fa-check"></i>
                Tamamla
            </button>
            <button class="btn btn-danger btn-sm" onclick="cancelOrder(${order.id})">
                <i class="fas fa-times"></i>
                İptal Et
            </button>
        </div>
        
        <div class="order-details-section" id="order-details-${order.id}" style="display: none;">
            <h4>Yorum Bilgileri</h4>
            <div class="comments-grid" id="comments-${order.id}">
                ${comments.length > 0 ? comments.map((comment, index) => `
                    <div class="comment-info-card">
                        <h5>Yorum ${index + 1}</h5>
                        <div class="comment-details">
                            ${comment.order_no ? `<p><strong>Order No:</strong> ${comment.order_no}</p>` : ''}
                            ${comment.tracking_no ? `<p><strong>Kargo Takip:</strong> ${comment.tracking_no}</p>` : ''}
                            ${comment.shipping_status ? `<p><strong>Kargo Durumu:</strong> <span class="shipping-status">${comment.shipping_status}</span></p>` : ''}
                            ${comment.notes ? `<p><strong>Notlar:</strong> ${comment.notes}</p>` : ''}
                        </div>
                        ${!comment.order_no && !comment.tracking_no ? '<p class="no-info">Manuel bilgi henüz girilmedi</p>' : ''}
                    </div>
                `).join('') : '<p class="no-comments">Yorum bilgileri henüz mevcut değil</p>'}
            </div>
        </div>
    `;
    
    return card;
}

// Toggle Order Details
function toggleOrderDetails(orderId) {
    const detailsSection = document.getElementById(`order-details-${orderId}`);
    if (detailsSection) {
        const isVisible = detailsSection.style.display !== 'none';
        detailsSection.style.display = isVisible ? 'none' : 'block';
    }
}

// Cancel Order
function cancelOrder(orderId) {
    if (confirm('Bu siparişi iptal etmek istediğinizden emin misiniz?')) {
        // Remove from userOrders
        userOrders = userOrders.filter(order => order.id !== orderId);
        
        // Remove from orderComments
        delete orderComments[orderId];
        
        // Update localStorage
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        localStorage.setItem('orderComments', JSON.stringify(orderComments));
        
        // Reload dashboard
        loadDashboardData();
        
        showAlert('Sipariş başarıyla iptal edildi', 'success');
    }
}

// Utility Functions
function getStatusClass(status) {
    const statusMap = {
        'Beklemede': 'pending',
        'İşleniyor': 'processing',
        'Tamamlandı': 'completed',
        'İptal Edildi': 'cancelled'
    };
    return statusMap[status] || 'pending';
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Show Alert Function
function showAlert(message, type = 'info') {
    // Create alert element if it doesn't exist
    let alertContainer = document.querySelector('.alert-container');
    if (!alertContainer) {
        alertContainer = document.createElement('div');
        alertContainer.className = 'alert-container';
        document.body.appendChild(alertContainer);
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <span class="alert-message">${message}</span>
        <button class="alert-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    alertContainer.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentElement) {
            alert.remove();
        }
    }, 5000);
}

// Event Listeners for order updates
window.addEventListener('storage', function(e) {
    if (e.key === 'orderComments' || e.key === 'userOrders') {
        console.log('📦 Storage değişikliği tespit edildi, dashboard güncelleniyor...');
        loadDashboardData();
    }
});

// Admin panel sync signal listener
window.addEventListener('admin-order-update', function(event) {
    console.log('📦 Admin order update signal alındı:', event.detail);
    loadDashboardData();
});

console.log('✅ Dashboard başarıyla yüklendi');
