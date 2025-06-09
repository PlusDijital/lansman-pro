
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
    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        new Chart(salesCtx, {
            type: 'line',
            data: {
                labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem'],
                datasets: [{
                    label: 'Satış Artışı (%)',
                    data: [45, 78, 92, 134, 156, 187, 210],
                    borderColor: '#00d4aa',
                    backgroundColor: 'rgba(0, 212, 170, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#00d4aa',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(26, 27, 46, 0.9)',
                        titleColor: '#ffffff',
                        bodyColor: '#a0a0a0',
                        borderColor: '#00d4aa',
                        borderWidth: 1
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(51, 51, 68, 0.4)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#a0a0a0'
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(51, 51, 68, 0.4)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#a0a0a0',
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    // Platform Chart
    const platformCtx = document.getElementById('platformChart');
    if (platformCtx) {
        new Chart(platformCtx, {
            type: 'doughnut',
            data: {
                labels: ['Etsy', 'eBay', 'Fiverr'],
                datasets: [{
                    data: [45, 35, 20],
                    backgroundColor: ['#ffa500', '#007bff', '#28a745'],
                    borderWidth: 0,
                    hoverBorderWidth: 2,
                    hoverBorderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#a0a0a0',
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(26, 27, 46, 0.9)',
                        titleColor: '#ffffff',
                        bodyColor: '#a0a0a0',
                        borderColor: '#00d4aa',
                        borderWidth: 1,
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
