// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize admin panel
    initializeAdminPanel();
    initializeCharts();
    initializeEventListeners();
    loadDefaultData();
    initializePWA();
    initializeThemeSystem();
    initializeLanguageSystem();
    initializeProfileUpload();
});

// Global variables
let currentSection = 'content-management';
let unsavedChanges = false;
let originalData = {};

// Initialize admin panel
function initializeAdminPanel() {
    console.log('Initializing admin panel...'); // Debug log
    
    // Sidebar toggle functionality
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.querySelector('.admin-sidebar');
    const mainContent = document.querySelector('.admin-main-content');
    
    console.log('Sidebar elements found:', {
        sidebarToggle: !!sidebarToggle,
        mobileMenuBtn: !!mobileMenuBtn,
        sidebar: !!sidebar,
        mainContent: !!mainContent
    });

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
    
    console.log('Navigation elements found:', {
        navItems: navItems.length,
        contentSections: contentSections.length,
        pageTitle: !!pageTitle
    });
    
    // Check if all required sections exist
    const requiredSections = [
        'content-management',
        'header-footer', 
        'pages-management',
        'dashboard-config',
        'packages-management',
        'user-management',
        'order-management',
        'support-management',
        'live-chat-management',
        'settings'
    ];
    
    requiredSections.forEach(sectionId => {
        const section = document.getElementById(sectionId);
        if (!section) {
            console.warn('Missing section:', sectionId);
        }
    });

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            console.log('Nav item clicked:', this.getAttribute('data-section')); // Debug log

            // Check for unsaved changes
            if (unsavedChanges) {
                if (!confirm('Kaydedilmemiş değişiklikler var. Devam etmek istediğinizden emin misiniz?')) {
                    return;
                }
            }

            // Remove active class from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));

            // Add active class to clicked item
            this.classList.add('active');

            // Hide all content sections
            contentSections.forEach(section => section.classList.remove('active'));

            // Show target section
            const targetSection = this.getAttribute('data-section');
            console.log('Target section:', targetSection); // Debug log
            
            const targetElement = document.getElementById(targetSection);
            console.log('Target element found:', !!targetElement); // Debug log
            
            if (targetElement) {
                targetElement.classList.add('active');
                currentSection = targetSection;

                // Update page title
                const sectionTitle = this.querySelector('span').textContent;
                if (pageTitle) {
                    pageTitle.textContent = sectionTitle;
                }

                // Load section-specific data
                loadSectionData(targetSection);
            } else {
                console.error('Target section not found:', targetSection);
                // Create missing section if it doesn't exist
                createMissingSection(targetSection, this.querySelector('span').textContent);
            }

            // Close sidebar on mobile after navigation
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
                sidebar.classList.add('collapsed');
                mainContent.classList.add('expanded');
            }
        });
    });
}

// Initialize event listeners
function initializeEventListeners() {
    // Save all button
    const saveAllBtn = document.getElementById('saveAllBtn');
    saveAllBtn?.addEventListener('click', saveAllChanges);

    // Preview button
    const previewBtn = document.getElementById('previewBtn');
    previewBtn?.addEventListener('click', previewChanges);

    // Reset buttons
    const resetBtns = document.querySelectorAll('.reset-btn');
    resetBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const target = this.getAttribute('data-target');
            resetSection(target);
        });
    });

    // Add feature button
    const addFeatureBtn = document.querySelector('.add-feature-btn');
    addFeatureBtn?.addEventListener('click', addNewFeature);

    // Add testimonial button
    const addTestimonialBtn = document.querySelector('.add-testimonial-btn');
    addTestimonialBtn?.addEventListener('click', addNewTestimonial);

    // Add navigation item button
    const addNavBtn = document.querySelector('.add-nav-btn');
    addNavBtn?.addEventListener('click', addNewNavItem);

    // Add footer section button
    const addFooterSectionBtn = document.querySelector('.add-footer-section-btn');
    addFooterSectionBtn?.addEventListener('click', addNewFooterSection);

    // Add dashboard nav button
    const addDashboardNavBtn = document.querySelector('.add-dashboard-nav-btn');
    addDashboardNavBtn?.addEventListener('click', addNewDashboardNav);

    // Add stat button
    const addStatBtn = document.querySelector('.add-stat-btn');
    addStatBtn?.addEventListener('click', addNewStat);

    // Add live stat button
    const addLiveStatBtn = document.querySelector('.add-live-stat-btn');
    addLiveStatBtn?.addEventListener('click', addNewLiveStat);

    // Add CTA stat button
    const addCtaStatBtn = document.querySelector('.add-cta-stat-btn');
    addCtaStatBtn?.addEventListener('click', addNewCtaStat);

    // Package management buttons
    const addPackageBtn = document.querySelector('.add-package-btn');
    addPackageBtn?.addEventListener('click', addNewPackage);

    const savePackageBtn = document.querySelector('.save-package-btn');
    savePackageBtn?.addEventListener('click', savePackage);

    const clearPackageBtn = document.querySelector('.clear-package-btn');
    clearPackageBtn?.addEventListener('click', clearPackageForm);

    const addFeatureToPackageBtn = document.querySelector('.add-feature-to-package-btn');
    addFeatureToPackageBtn?.addEventListener('click', addFeatureToPackage);

    // User management buttons
    const addUserBtn = document.querySelector('.add-user-btn');
    addUserBtn?.addEventListener('click', () => openUserModal());

    // Track changes
    const inputs = document.querySelectorAll('.form-input, .form-textarea, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    // Search functionality
    const userSearch = document.getElementById('userSearch');
    userSearch?.addEventListener('input', function() {
        searchUsers(this.value);
    });

    // Filter functionality
    const orderStatusFilter = document.getElementById('orderStatusFilter');
    const orderPlatformFilter = document.getElementById('orderPlatformFilter');
    const orderDateFilter = document.getElementById('orderDateFilter');

    orderStatusFilter?.addEventListener('change', filterOrders);
    orderPlatformFilter?.addEventListener('change', filterOrders);
    orderDateFilter?.addEventListener('change', filterOrders);

    // Window resize handler
    window.addEventListener('resize', function() {
        if (window.innerWidth > 1024) {
            const sidebar = document.querySelector('.admin-sidebar');
            const mainContent = document.querySelector('.admin-main-content');

            sidebar.classList.remove('collapsed', 'active');
            mainContent.classList.remove('expanded');
        }
    });

    // Before unload warning
    window.addEventListener('beforeunload', function(e) {
        if (unsavedChanges) {
            e.preventDefault();
            e.returnValue = '';
        }
    });
}

// Track changes
function trackChanges() {
    unsavedChanges = true;
    const saveBtn = document.getElementById('saveAllBtn');
    if (saveBtn) {
        saveBtn.classList.add('btn-warning');
        saveBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Kaydedilmemiş Değişiklikler';
    }
}

// Save all changes
function saveAllChanges() {
    const saveBtn = document.getElementById('saveAllBtn');

    // Show loading state
    saveBtn.innerHTML = '<i class="spinner"></i> Kaydediliyor...';
    saveBtn.disabled = true;

    // Simulate save process
    setTimeout(() => {
        // Collect all form data
        const formData = collectFormData();

        // Save to localStorage (in real app, this would be an API call)
        localStorage.setItem('adminData', JSON.stringify(formData));

        // Reset unsaved changes flag
        unsavedChanges = false;

        // Update button state
        saveBtn.innerHTML = '<i class="fas fa-check"></i> Kaydedildi';
        saveBtn.classList.remove('btn-warning');
        saveBtn.classList.add('btn-success');
        saveBtn.disabled = false;

        // Show success message
        showAlert('Tüm değişiklikler başarıyla kaydedildi!', 'success');

        // Apply code injections after save
        applyCodeInjections();

        // Reset button after 3 seconds
        setTimeout(() => {
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Tümünü Kaydet';
            saveBtn.classList.remove('btn-success');
        }, 3000);

    }, 2000);
}

// Collect form data
function collectFormData() {
    const data = {};

    // Hero section
    data.hero = {
        badge: document.getElementById('heroBadge')?.value || '',
        title: document.getElementById('heroTitle')?.value || '',
        description: document.getElementById('heroDescription')?.value || '',
        btn1: document.getElementById('heroBtn1')?.value || '',
        btn2: document.getElementById('heroBtn2')?.value || ''
    };

    // Features section
    data.features = {
        title: document.getElementById('featuresTitle')?.value || '',
        description: document.getElementById('featuresDescription')?.value || '',
        items: collectFeatureItems()
    };

    // Pricing section
    data.pricing = {
        title: document.getElementById('pricingTitle')?.value || '',
        description: document.getElementById('pricingDescription')?.value || '',
        packages: collectPricingPackages()
    };

    // Testimonials section
    data.testimonials = {
        title: document.getElementById('testimonialsTitle')?.value || '',
        items: collectTestimonialItems()
    };

    // Header/Footer
    data.header = {
        logoText: document.getElementById('logoText')?.value || '',
        navigation: collectNavigationItems(),
        btn1: document.getElementById('headerBtn1')?.value || '',
        btn2: document.getElementById('headerBtn2')?.value || ''
    };

    data.footer = {
        description: document.getElementById('footerDescription')?.value || '',
        sections: collectFooterSections(),
        copyright: document.getElementById('copyrightText')?.value || ''
    };

    // Settings
    data.settings = {
        siteTitle: document.getElementById('siteTitle')?.value || '',
        siteDescription: document.getElementById('siteDescription')?.value || '',
        contactEmail: document.getElementById('contactEmail')?.value || '',
        contactPhone: document.getElementById('contactPhone')?.value || ''
    };

    // Code Injection
    data.codes = {
        headCode: document.getElementById('headCodes')?.value || '',
        footerCode: document.getElementById('footerCodes')?.value || '',
        customCSS: document.getElementById('customCSS')?.value || '',
        enableHeadCodes: document.getElementById('enableHeadCodes')?.checked || false,
        enableFooterCodes: document.getElementById('enableFooterCodes')?.checked || false,
        enableCustomCSS: document.getElementById('enableCustomCSS')?.checked || false
    };

    // Live Stats
    data.liveStats = collectLiveStats();

    // CTA Section
    data.cta = {
        title: document.getElementById('ctaTitle')?.value || '',
        description: document.getElementById('ctaDescription')?.value || '',
        urgency: document.getElementById('ctaUrgency')?.value || '',
        guarantee: document.getElementById('ctaGuarantee')?.value || '',
        stats: collectCtaStats()
    };

    // Packages
    data.packages = collectPackagesData();

    return data;
}

// Helper functions for data collection
function collectFeatureItems() {
    const features = [];
    const featureItems = document.querySelectorAll('.feature-item');

    featureItems.forEach(item => {
        const titleInput = item.querySelector('input[placeholder="Özellik Başlığı"]');
        const descInput = item.querySelector('textarea[placeholder="Özellik Açıklaması"]');
        const iconSelect = item.querySelector('select');

        if (titleInput && descInput && iconSelect) {
            features.push({
                title: titleInput.value,
                description: descInput.value,
                icon: iconSelect.value
            });
        }
    });

    return features;
}

function collectPricingPackages() {
    const packages = [];
    const packageItems = document.querySelectorAll('.package-item');

    packageItems.forEach(item => {
        const nameInput = item.querySelector('input[placeholder="Paket Adı"]');
        const priceInput = item.querySelector('input[placeholder="Fiyat"]');
        const featuresTextarea = item.querySelector('textarea[placeholder*="Özellikler"]');

        if (nameInput && priceInput && featuresTextarea) {
            packages.push({
                name: nameInput.value,
                price: priceInput.value,
                features: featuresTextarea.value.split('\n').filter(f => f.trim())
            });
        }
    });

    return packages;
}

function collectTestimonialItems() {
    const testimonials = [];
    const testimonialItems = document.querySelectorAll('.testimonial-item');

    testimonialItems.forEach(item => {
        const nameInput = item.querySelector('input[placeholder="Müşteri Adı"]');
        const roleInput = item.querySelector('input[placeholder="Müşteri Rolü"]');
        const platformSelect = item.querySelector('select');
        const textTextarea = item.querySelector('textarea[placeholder="Yorum Metni"]');

        if (nameInput && roleInput && platformSelect && textTextarea) {
            testimonials.push({
                name: nameInput.value,
                role: roleInput.value,
                platform: platformSelect.value,
                text: textTextarea.value
            });
        }
    });

    return testimonials;
}

function collectNavigationItems() {
    const navItems = [];
    const navItemForms = document.querySelectorAll('.nav-item-form');

    navItemForms.forEach(form => {
        const nameInput = form.querySelector('input[placeholder="Menü Adı"]');
        const linkInput = form.querySelector('input[placeholder="Link"]');

        if (nameInput && linkInput) {
            navItems.push({
                name: nameInput.value,
                link: linkInput.value
            });
        }
    });

    return navItems;
}

function collectFooterSections() {
    const sections = [];
    const footerSectionItems = document.querySelectorAll('.footer-section-item');

    footerSectionItems.forEach(item => {
        const titleInput = item.querySelector('input[placeholder="Bölüm Başlığı"]');
        const linksTextarea = item.querySelector('textarea[placeholder*="Linkler"]');

        if (titleInput && linksTextarea) {
            sections.push({
                title: titleInput.value,
                links: linksTextarea.value.split('\n').filter(l => l.trim())
            });
        }
    });

    return sections;
}

function collectLiveStats() {
    const stats = [];
    const liveStatItems = document.querySelectorAll('.live-stat-item');

    liveStatItems.forEach(item => {
        const titleInput = item.querySelector('input[placeholder="İstatistik Başlığı"]');
        const valueInput = item.querySelector('input[placeholder="Değer"]');
        const trendInput = item.querySelector('input[placeholder="Artış Oranı"]');
        const iconSelect = item.querySelector('select');

        if (titleInput && valueInput && trendInput && iconSelect) {
            stats.push({
                title: titleInput.value,
                value: valueInput.value,
                trend: trendInput.value,
                icon: iconSelect.value
            });
        }
    });

    return stats;
}

function collectCtaStats() {
    const stats = [];
    const ctaStatItems = document.querySelectorAll('.cta-stat-item');

    ctaStatItems.forEach(item => {
        const nameInput = item.querySelector('input[placeholder="İstatistik Adı"]');
        const valueInput = item.querySelector('input[placeholder="Değer"]');

        if (nameInput && valueInput) {
            stats.push({
                name: nameInput.value,
                value: valueInput.value
            });
        }
    });

    return stats;
}

function collectPackagesData() {
    const packages = [];
    const packageItems = document.querySelectorAll('.package-item');

    packageItems.forEach(item => {
        const name = item.querySelector('.package-name')?.textContent || '';
        const price = item.querySelector('.package-price')?.textContent || '';
        const featureTags = item.querySelectorAll('.feature-tag');
        const features = Array.from(featureTags).map(tag => tag.textContent);
        const statusBadge = item.querySelector('.status-badge');
        const status = statusBadge?.classList.contains('active') ? 'active' : 
                      statusBadge?.classList.contains('draft') ? 'draft' : 'inactive';
        const isPopular = item.classList.contains('popular');

        packages.push({
            name,
            price,
            features,
            status,
            isPopular
        });
    });

    return packages;
}

// Package Management Functions
function addNewPackage() {
    clearPackageForm();
    showAlert('Yeni paket formu hazır', 'success');

    // Focus on package name input
    const packageNameInput = document.getElementById('packageName');
    if (packageNameInput) {
        packageNameInput.focus();
    }
}

function clearPackageForm() {
    document.getElementById('packageName').value = '';
    document.getElementById('packagePrice').value = '';
    document.getElementById('packageType').value = 'basic';
    document.getElementById('packageDescription').value = '';
    document.getElementById('deliveryTime').value = '';
    document.getElementById('deliveryUnit').value = 'gün';
    document.getElementById('packageStatus').value = 'active';
    document.getElementById('packageOrder').value = '';

    // Clear features list
    const featuresList = document.getElementById('packageFeaturesList');
    if (featuresList) {
        featuresList.innerHTML = '';
    }

    // Clear feature input
    const featureInput = document.querySelector('.feature-input-group .form-input');
    if (featureInput) {
        featureInput.value = '';
    }
}

function addFeatureToPackage() {
    const featureInput = document.querySelector('.feature-input-group .form-input');
    const featuresList = document.getElementById('packageFeaturesList');

    if (!featureInput || !featuresList) return;

    const featureText = featureInput.value.trim();
    if (!featureText) {
        showAlert('Lütfen özellik adını girin', 'warning');
        return;
    }

    const featureItem = document.createElement('div');
    featureItem.className = 'feature-item-package fade-in';
    featureItem.innerHTML = `
        <span class="feature-text">${featureText}</span>
        <button class="remove-feature-package-btn" onclick="removeFeatureFromPackage(this)">
            <i class="fas fa-times"></i>
        </button>
    `;

    featuresList.appendChild(featureItem);
    featureInput.value = '';
    trackChanges();
}

function removeFeatureFromPackage(button) {
    button.closest('.feature-item-package').remove();
    trackChanges();
}

function savePackage() {
    const packageName = document.getElementById('packageName').value.trim();
    const packagePrice = document.getElementById('packagePrice').value.trim();
    const packageType = document.getElementById('packageType').value;
    const packageDescription = document.getElementById('packageDescription').value.trim();
    const deliveryTime = document.getElementById('deliveryTime').value.trim();
    const deliveryUnit = document.getElementById('deliveryUnit').value;
    const packageStatus = document.getElementById('packageStatus').value;
    const packageOrder = document.getElementById('packageOrder').value.trim();

    if (!packageName || !packagePrice) {
        showAlert('Paket adı ve fiyatı zorunludur', 'error');
        return;
    }

    const features = [];
    const featureItems = document.querySelectorAll('.feature-item-package .feature-text');
    featureItems.forEach(item => {
        features.push(item.textContent);
    });

    const packageData = {
        name: packageName,
        price: `₺${packagePrice}`,
        type: packageType,
        description: packageDescription,
        features: features,
        deliveryTime: deliveryTime ? `${deliveryTime} ${deliveryUnit}` : '',
        status: packageStatus,
        order: packageOrder || '1'
    };

    // Show loading state
    const saveBtn = document.querySelector('.save-package-btn');
    saveBtn.innerHTML = '<i class="spinner"></i> Kaydediliyor...';
    saveBtn.disabled = true;

    // Simulate save process
    setTimeout(() => {
        // Add package to the list
        addPackageToList(packageData);

        // Reset button
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Paketi Kaydet';
        saveBtn.disabled = false;

        // Clear form
        clearPackageForm();

        showAlert('Paket başarıyla kaydedildi', 'success');
        trackChanges();
    }, 1500);
}

function addPackageToList(packageData) {
    const packagesList = document.querySelector('.packages-list');

    const packageItem = document.createElement('div');
    packageItem.className = `package-item fade-in ${packageData.type === 'popular' ? 'popular' : ''}`;

    const popularLabel = packageData.type === 'popular' ? '<div class="popular-label">En Popüler</div>' : '';

    const featuresHtml = packageData.features.map(feature => 
        `<span class="feature-tag">${feature}</span>`
    ).join('');

    const statusClass = packageData.status === 'active' ? 'active' : 
                       packageData.status === 'draft' ? 'draft' : 'inactive';
    const statusText = packageData.status === 'active' ? 'Aktif' : 
                      packageData.status === 'draft' ? 'Taslak' : 'Pasif';

    packageItem.innerHTML = `
        ${popularLabel}
        <div class="package-info">
            <h4 class="package-name">${packageData.name}</h4>
            <div class="package-price">${packageData.price}</div>
            <div class="package-features">
                ${featuresHtml}
            </div>
            <span class="status-badge ${statusClass}">${statusText}</span>
        </div>
        <div class="package-actions">
            <button class="btn btn-small btn-outline edit-package-btn" onclick="editPackage('${packageData.name.toLowerCase()}')">
                <i class="fas fa-edit"></i>
                Düzenle
            </button>
            <button class="btn btn-small btn-danger delete-package-btn" onclick="deletePackage('${packageData.name.toLowerCase()}')">
                <i class="fas fa-trash"></i>
                Sil
            </button>
        </div>
    `;

    packagesList.appendChild(packageItem);
}

function editPackage(packageId) {
    // Find package data and populate form
    const packageItems = document.querySelectorAll('.package-item');

    packageItems.forEach(item => {
        const packageName = item.querySelector('.package-name')?.textContent;
        const packageNameLower = packageName ? packageName.toLowerCase().replace(/\s+/g, '') : '';
        const packageIdNormalized = packageId.toLowerCase().replace(/\s+/g, '');

        if (packageNameLower === packageIdNormalized || packageName === packageId) {
            const packagePrice = item.querySelector('.package-price').textContent.replace('₺', '').trim();
            const featureTags = item.querySelectorAll('.feature-tag');
            const isPopular = item.classList.contains('popular');
            const statusBadge = item.querySelector('.status-badge');
            const status = statusBadge?.classList.contains('active') ? 'active' : 
                          statusBadge?.classList.contains('draft') ? 'draft' : 'inactive';

            // Populate form
            document.getElementById('packageName').value = packageName;
            document.getElementById('packagePrice').value = packagePrice;
            document.getElementById('packageType').value = isPopular ? 'popular' : 'basic';
            document.getElementById('packageStatus').value = status;
            document.getElementById('packageDescription').value = `${packageName} paketi açıklaması`;
            document.getElementById('deliveryTime').value = '7';
            document.getElementById('deliveryUnit').value = 'gün';
            document.getElementById('packageOrder').value = '1';

            // Clear and populate features
            const featuresList = document.getElementById('packageFeaturesList');
            if (featuresList) {
                featuresList.innerHTML = '';

                featureTags.forEach(tag => {
                    const featureItem = document.createElement('div');
                    featureItem.className = 'feature-item-package fade-in';
                    featureItem.innerHTML = `
                        <span class="feature-text">${tag.textContent}</span>
                        <button class="remove-feature-package-btn" onclick="removeFeatureFromPackage(this)">
                            <i class="fas fa-times"></i>
                        </button>
                    `;
                    featuresList.appendChild(featureItem);
                });
            }

            showAlert(`${packageName} paketi düzenleme için yüklendi`, 'success');
            trackChanges();

            // Scroll to package editor
            const packageEditor = document.querySelector('.package-editor');
            if (packageEditor) {
                packageEditor.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
}

function deletePackage(packageId) {
    if (confirm('Bu paketi silmek istediğinizden emin misiniz?')) {
        const packageItems = document.querySelectorAll('.package-item');

        packageItems.forEach(item => {
            const packageName = item.querySelector('.package-name')?.textContent;
            const packageNameLower = packageName ? packageName.toLowerCase().replace(/\s+/g, '') : '';
            const packageIdNormalized = packageId.toLowerCase().replace(/\s+/g, '');

            if (packageNameLower === packageIdNormalized || packageName === packageId) {
                item.style.opacity = '0.5';
                setTimeout(() => {
                    item.remove();
                    showAlert('Paket başarıyla silindi', 'success');
                    trackChanges();
                }, 300);
            }
        });
    }
}

// Load section data (update existing function)
function loadSectionData(section) {
    console.log('Loading section data for:', section); // Debug log
    
    switch (section) {
        case 'content-management':
            loadDefaultData();
            console.log('Content management loaded');
            break;
        case 'header-footer':
            console.log('Header-footer section loaded');
            showAlert('Header & Footer bölümü yüklendi', 'success');
            break;
        case 'packages-management':
            initializePackagesManagement();
            break;
        case 'pages-management':
            initializePagesManagement();
            break;
        case 'dashboard-config':
            initializeDashboardConfig();
            break;
        case 'user-management':
            loadUserData();
            break;
        case 'order-management':
            loadOrderData();
            break;
        case 'support-management':
            initializeSupportManagement();
            break;
        case 'live-chat-management':
            initializeLiveChatManagement();
            break;
        case 'settings':
            console.log('Settings section loaded');
            showAlert('Genel ayarlar bölümü yüklendi', 'success');
            break;
        default:
            console.log('Unknown section:', section);
            showAlert(`${section} bölümü henüz hazır değil`, 'info');
            break;
    }
}

function initializePackagesManagement() {
    // Load default package settings
    const defaultCurrency = document.getElementById('defaultCurrency');
    const taxRate = document.getElementById('taxRate');
    const enableCoupons = document.getElementById('enableCoupons');
    const enableComparison = document.getElementById('enableComparison');

    if (defaultCurrency) defaultCurrency.value = 'TRY';
    if (taxRate) taxRate.value = '20';
    if (enableCoupons) enableCoupons.checked = true;
    if (enableComparison) enableComparison.checked = true;

    showAlert('Paketler yönetimi bölümü yüklendi', 'success');
}

function initializeDashboardConfig() {
    // Dashboard navigation management
    const dashboardNavItems = document.querySelectorAll('.dashboard-nav-item');
    dashboardNavItems.forEach(item => {
        const inputs = item.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('input', trackChanges);
        });
    });

    // Dashboard stats management
    const statItems = document.querySelectorAll('.stat-item-form');
    statItems.forEach(item => {
        const inputs = item.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('input', trackChanges);
        });
    });

    showAlert('Dashboard ayarları bölümü yüklendi', 'success');
}

// Preview changes
function previewChanges() {
    const previewBtn = document.getElementById('previewBtn');
    previewBtn.innerHTML = '<i class="spinner"></i> Hazırlanıyor...';

    // Simulate preview generation
    setTimeout(() => {
        // In a real app, this would generate a preview of the site
        window.open('index.html', '_blank');

        previewBtn.innerHTML = '<i class="fas fa-eye"></i> Önizleme';
        showAlert('Önizleme yeni sekmede açıldı', 'success');
    }, 1000);
}

// Add new feature
function addNewFeature() {
    const featuresList = document.querySelector('.features-list');
    const featureIndex = document.querySelectorAll('.feature-item').length;

    const newFeature = document.createElement('div');
    newFeature.className = 'feature-item fade-in';
    newFeature.setAttribute('data-index', featureIndex);

    newFeature.innerHTML = `
        <div class="feature-form">
            <input type="text" class="form-input" placeholder="Özellik Başlığı" value="">
            <textarea class="form-textarea" placeholder="Özellik Açıklaması" rows="2"></textarea>
            <select class="form-select">
                <option value="fas fa-shopping-bag">Alışveriş Çantası</option>
                <option value="fas fa-shield-alt">Kalkan</option>
                <option value="fas fa-clock">Saat</option>
                <option value="fas fa-comment">Yorum</option>
                <option value="fas fa-chart-line">Grafik</option>
                <option value="fas fa-users">Kullanıcılar</option>
            </select>
            <button class="btn btn-small btn-danger remove-feature-btn" onclick="removeFeature(this)">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;

    featuresList.appendChild(newFeature);

    // Add event listeners
    const inputs = newFeature.querySelectorAll('.form-input, .form-textarea, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
}

// Remove feature
function removeFeature(button) {
    if (confirm('Bu özelliği silmek istediğinizden emin misiniz?')) {
        button.closest('.feature-item').remove();
        trackChanges();
    }
}

// Add new testimonial
function addNewTestimonial() {
    const testimonialsList = document.querySelector('.testimonials-list');

    const newTestimonial = document.createElement('div');
    newTestimonial.className = 'testimonial-item fade-in';

    newTestimonial.innerHTML = `
        <div class="form-group">
            <input type="text" class="form-input" placeholder="Müşteri Adı" value="">
        </div>
        <div class="form-group">
            <input type="text" class="form-input" placeholder="Müşteri Rolü" value="">
        </div>
        <div class="form-group">
            <select class="form-select">
                <option value="etsy">Etsy</option>
                <option value="ebay">eBay</option>
                <option value="fiverr">Fiverr</option>
            </select>
        </div>
        <div class="form-group">
            <textarea class="form-textarea" placeholder="Yorum Metni" rows="3"></textarea>
        </div>
        <button class="btn btn-small btn-danger remove-testimonial-btn" onclick="removeTestimonial(this)">
            <i class="fas fa-trash"></i> Sil
        </button>
    `;

    testimonialsList.appendChild(newTestimonial);

    // Add event listeners
    const inputs = newTestimonial.querySelectorAll('.form-input, .form-textarea, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
}

// Remove testimonial
function removeTestimonial(button) {
    if (confirm('Bu yorumu silmek istediğinizden emin misiniz?')) {
        button.closest('.testimonial-item').remove();
        trackChanges();
    }
}

// Add new navigation item
function addNewNavItem() {
    const navigationList = document.querySelector('.navigation-list');

    const newNavItem = document.createElement('div');
    newNavItem.className = 'nav-item-form fade-in';

    newNavItem.innerHTML = `
        <input type="text" class="form-input" placeholder="Menü Adı" value="">
        <input type="text" class="form-input" placeholder="Link" value="">
        <button class="btn btn-small btn-danger remove-nav-btn" onclick="removeNavItem(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;

    navigationList.appendChild(newNavItem);

    // Add event listeners
    const inputs = newNavItem.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
}

// Remove navigation item
function removeNavItem(button) {
    if (confirm('Bu menü öğesini silmek istediğinizden emin misiniz?')) {
        button.closest('.nav-item-form').remove();
        trackChanges();
    }
}

// Add new footer section
function addNewFooterSection() {
    const footerSections = document.querySelector('.footer-sections');

    const newFooterSection = document.createElement('div');
    newFooterSection.className = 'footer-section-item fade-in';

    newFooterSection.innerHTML = `
        <div class="form-group">
            <input type="text" class="form-input" placeholder="Bölüm Başlığı" value="">
        </div>
        <div class="form-group">
            <textarea class="form-textarea" placeholder="Linkler (Her satıra bir link)" rows="4"></textarea>
        </div>
        <button class="btn btn-small btn-danger remove-footer-section-btn" onclick="removeFooterSection(this)">
            <i class="fas fa-trash"></i> Sil
        </button>
    `;

    footerSections.appendChild(newFooterSection);

    // Add event listeners
    const inputs = newFooterSection.querySelectorAll('.form-input, .form-textarea');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
}

// Remove footer section
function removeFooterSection(button) {
    if (confirm('Bu footer bölümünü silmek istediğinizden emin misiniz?')) {
        button.closest('.footer-section-item').remove();
        trackChanges();
    }
}

// Add new dashboard nav
function addNewDashboardNav() {
    const dashboardNavList = document.querySelector('.dashboard-nav-list');

    const newDashboardNav = document.createElement('div');
    newDashboardNav.className = 'dashboard-nav-item fade-in';

    newDashboardNav.innerHTML = `
        <input type="text" class="form-input" placeholder="Menü Adı" value="">
        <select class="form-select">
            <option value="fas fa-tachometer-alt">Dashboard</option>
            <option value="fas fa-comment">Yorum</option>
            <option value="fas fa-star">Yıldız        </select>
Code injection handling added to the save functionality.
```javascript
        <input type="text" class="form-input" placeholder="Bölüm ID" value="">
        <button class="btn btn-small btn-danger remove-dashboard-nav-btn" onclick="removeDashboardNav(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;

    dashboardNavList.appendChild(newDashboardNav);

    // Add event listeners
    const inputs = newDashboardNav.querySelectorAll('.form-input, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
}

// Remove dashboard nav
function removeDashboardNav(button) {
    if (confirm('Bu dashboard menüsünü silmek istediğinizden emin misiniz?')) {
        button.closest('.dashboard-nav-item').remove();
        trackChanges();
    }
}

// Add new stat
function addNewStat() {
    const statsList = document.querySelector('.stats-list');

    const newStat = document.createElement('div');
    newStat.className = 'stat-item-form fade-in';

    newStat.innerHTML = `
        <input type="text" class="form-input" placeholder="İstatistik Başlığı" value="">
        <input type="text" class="form-input" placeholder="Değer" value="">
        <input type="text" class="form-input" placeholder="Değişim" value="">
        <select class="form-select">
            <option value="fas fa-comment">Yorum</option>
            <option value="fas fa-star">Yıldız</option>
            <option value="fas fa-chart-line">Grafik</option>
            <option value="fas fa-wallet">Cüzdan</option>
        </select>
        <button class="btn btn-small btn-danger remove-stat-btn" onclick="removeStat(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;

    statsList.appendChild(newStat);

    // Add event listeners
    const inputs = newStat.querySelectorAll('.form-input, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
}

// Remove stat
function removeStat(button) {
    if (confirm('Bu istatistiği silmek istediğinizden emin misiniz?')) {
        button.closest('.stat-item-form').remove();
        trackChanges();
    }
}

// Add new live stat
function addNewLiveStat() {
    const liveStatsList = document.querySelector('.live-stats-list');

    const newLiveStat = document.createElement('div');
    newLiveStat.className = 'live-stat-item fade-in';

    newLiveStat.innerHTML = `
        <div class="form-group">
            <label class="form-label">İstatistik Başlığı</label>
            <input type="text" class="form-input" placeholder="İstatistik Başlığı" value="">
        </div>
        <div class="form-group">
            <label class="form-label">Değer</label>
            <input type="text" class="form-input" placeholder="Değer" value="">
        </div>
        <div class="form-group">
            <label class="form-label">Artış Oranı</label>
            <input type="text" class="form-input" placeholder="Artış Oranı" value="">
        </div>
        <div class="form-group">
            <label class="form-label">İkon</label>
            <select class="form-select">
                <option value="fas fa-users">Kullanıcılar</option>
                <option value="fas fa-star">Yıldız</option>
                <option value="fas fa-chart-line">Grafik</option>
                <option value="fas fa-clock">Saat</option>
                <option value="fas fa-wallet">Cüzdan</option>
                <option value="fas fa-comment">Yorum</option>
            </select>
        </div>
        <button class="btn btn-small btn-danger remove-live-stat-btn" onclick="removeLiveStat(this)">
            <i class="fas fa-trash"></i> Sil
        </button>
    `;

    liveStatsList.appendChild(newLiveStat);

    // Add event listeners
    const inputs = newLiveStat.querySelectorAll('.form-input, .form-select');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
}

// Remove live stat
function removeLiveStat(button) {
    if (confirm('Bu istatistiği silmek istediğinizden emin misiniz?')) {
        button.closest('.live-stat-item').remove();
        trackChanges();
    }
}

// Add new CTA stat
function addNewCtaStat() {
    const ctaStatsList = document.querySelector('.cta-stats-list');

    const newCtaStat = document.createElement('div');
    newCtaStat.className = 'cta-stat-item fade-in';

    newCtaStat.innerHTML = `
        <input type="text" class="form-input" placeholder="İstatistik Adı" value="">
        <input type="text" class="form-input" placeholder="Değer" value="">
        <button class="btn btn-small btn-danger remove-cta-stat-btn" onclick="removeCtaStat(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;

    ctaStatsList.appendChild(newCtaStat);

    // Add event listeners
    const inputs = newCtaStat.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });

    trackChanges();
}

// Remove CTA stat
function removeCtaStat(button) {
    if (confirm('Bu istatistiği silmek istediğinizden emin misiniz?')) {
        button.closest('.cta-stat-item').remove();
        trackChanges();
    }
}

// Reset section
function resetSection(target) {
    if (confirm('Bu bölümü varsayılan değerlere sıfırlamak istediğinizden emin misiniz?')) {
        // Reset to original values
        loadDefaultData(target);
        showAlert(`${target} bölümü sıfırlandı`, 'warning');
        trackChanges();
    }
}

// Load default data
function loadDefaultData(section = null) {
    const defaultData = {
        hero: {
            badge: '🚀 Dünyanın En Güvenilir Yorum Hizmeti',
            title: 'Yapay Zeka ile Tek Tıkla\nE-ticaret Başarısı',
            description: 'ReviewBoost\'u keşfettiğin için şanslısın! En başarılı satıcıların, en iyi mağazaların ve e-ticaret uzmanlarının tercihi olan ReviewBoost ile Etsy, eBay ve Fiverr\'da satışlarını artır!',
            btn1: 'Kayıt Ol',
            btn2: 'Giriş Yap'
        },
        features: {
            title: 'Yapay Zeka Destekli\nYorum Sistemi',
            description: 'Tüm platformları tek panelde yönet. Yapay zekanın gücüyle satışlarını artır.'
        },
        pricing: {
            title: 'Size Uygun Paketi\nSeçin',
            description: 'İhtiyacınıza göre tasarlanmış paketlerle başarıya ulaşın'
        },
        testimonials: {
            title: 'Müşteri\nHikayeleri'
        }
    };

    // Load saved data or use defaults
    const savedData = JSON.parse(localStorage.getItem('adminData') || '{}');
    const dataToLoad = { ...defaultData, ...savedData };

    if (!section || section === 'hero') {
        const heroBadge = document.getElementById('heroBadge');
        const heroTitle = document.getElementById('heroTitle');
        const heroDescription = document.getElementById('heroDescription');
        const heroBtn1 = document.getElementById('heroBtn1');
        const heroBtn2 = document.getElementById('heroBtn2');

        if (heroBadge) heroBadge.value = dataToLoad.hero?.badge || defaultData.hero.badge;
        if (heroTitle) heroTitle.value = dataToLoad.hero?.title || defaultData.hero.title;
        if (heroDescription) heroDescription.value = dataToLoad.hero?.description || defaultData.hero.description;
        if (heroBtn1) heroBtn1.value = dataToLoad.hero?.btn1 || defaultData.hero.btn1;
        if (heroBtn2) heroBtn2.value = dataToLoad.hero?.btn2 || defaultData.hero.btn2;
    }

    if (!section || section === 'features') {
        const featuresTitle = document.getElementById('featuresTitle');
        const featuresDescription = document.getElementById('featuresDescription');

        if (featuresTitle) featuresTitle.value = dataToLoad.features?.title || defaultData.features.title;
        if (featuresDescription) featuresDescription.value = dataToLoad.features?.description || defaultData.features.description;
    }

    if (!section || section === 'pricing') {
        const pricingTitle = document.getElementById('pricingTitle');
        const pricingDescription = document.getElementById('pricingDescription');

        if (pricingTitle) pricingTitle.value = dataToLoad.pricing?.title || defaultData.pricing.title;
        if (pricingDescription) pricingDescription.value = dataToLoad.pricing?.description || defaultData.pricing.description;
    }

    if (!section || section === 'testimonials') {
        const testimonialsTitle = document.getElementById('testimonialsTitle');

        if (testimonialsTitle) testimonialsTitle.value = dataToLoad.testimonials?.title || defaultData.testimonials.title;
    }
}

// Load section data
function loadSectionData(section) {
    switch (section) {
        case 'content-management':
            loadDefaultData();
            break;
        case 'user-management':
            loadUserData();
            break;
        case 'order-management':
            loadOrderData();
            break;
        default:
            break;
    }
}

// User management functions
function loadUserData() {
    // Simulate loading user data
    const users = [
        {
            id: 1,
            name: 'Ahmet Yılmaz',
            email: 'ahmet@email.com',
            plan: 'pro',
            status: 'active',
            registerDate: '15.01.2024'
        },
        {
            id: 2,
            name: 'Ayşe Demir',
            email: 'ayse@email.com',
            plan: 'basic',
            status: 'active',
            registerDate: '10.01.2024'
        },
        {
            id: 3,
            name: 'Mehmet Kaya',
            email: 'mehmet@email.com',
            plan: 'enterprise',
            status: 'inactive',
            registerDate: '05.01.2024'
        }
    ];

    const tableBody = document.getElementById('usersTableBody');
    if (tableBody) {
        tableBody.innerHTML = users.map(user => `
            <tr data-user-id="${user.id}">
                <td>
                    <div class="user-info">
                        <div class="user-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <span>${user.name}</span>
                    </div>
                </td>
                <td>${user.email}</td>
                <td><span class="plan-badge ${user.plan}">${user.plan.charAt(0).toUpperCase() + user.plan.slice(1)} Plan</span></td>
                <td><span class="status-badge ${user.status}">${user.status === 'active' ? 'Aktif' : 'Pasif'}</span></td>
                <td>${user.registerDate}</td>
                <td>
                    <button class="action-btn edit-user-btn" onclick="editUser(${user.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-user-btn" onclick="deleteUser(${user.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

function searchUsers(searchTerm) {
    const rows = document.querySelectorAll('#usersTableBody tr');
    const lowerSearchTerm = searchTerm.toLowerCase();

    rows.forEach(row => {
        const name = row.querySelector('.user-info span').textContent.toLowerCase();
        const email = row.cells[1].textContent.toLowerCase();

        if (name.includes(lowerSearchTerm) || email.includes(lowerSearchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function openUserModal(userId = null) {
    const modal = document.getElementById('userModal');
    const modalTitle = document.getElementById('userModalTitle');

    if (userId) {
        modalTitle.textContent = 'Kullanıcı Düzenle';
        // Load user data for editing
    } else {
        modalTitle.textContent = 'Yeni Kullanıcı Ekle';
        // Clear form
        document.getElementById('userName').value = '';
        document.getElementById('userEmail').value = '';
        document.getElementById('userPlan').value = 'basic';
        document.getElementById('userStatus').value = 'active';
    }

    modal.classList.add('active');
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
}

function saveUser() {
    const userName = document.getElementById('userName').value;
    const userEmail = document.getElementById('userEmail').value;
    const userPlan = document.getElementById('userPlan').value;
    const userStatus = document.getElementById('userStatus').value;

    if (!userName || !userEmail) {
        showAlert('Lütfen tüm alanları doldurun', 'error');
        return;
    }

    // Simulate saving user
    setTimeout(() => {
        showAlert('Kullanıcı başarıyla kaydedildi', 'success');
        closeModal('userModal');
        loadUserData(); // Refresh user list
    }, 1000);
}

function editUser(userId) {
    openUserModal(userId);
}

function deleteUser(userId) {
    if (confirm('Bu kullanıcıyı silmek istediğinizden emin misiniz?')) {
        const row = document.querySelector(`tr[data-user-id="${userId}"]`);
        if (row) {
            row.remove();
            showAlert('Kullanıcı başarıyla silindi', 'success');
        }
    }
}

// Order management functions
function loadOrderData() {
    // Simulate loading order data with detailed information
    const orders = [
        {
            id: '#ORD-2024-001',
            user: 'Ahmet Yılmaz',
            email: 'ahmet@email.com',
            platform: 'etsy',
            status: 'processing',
            amount: '₺450',
            date: '15.01.2024',
            productUrl: 'https://www.etsy.com/listing/1234567890',
            productTitle: 'El Yapımı Takı Seti - Premium Paket',
            commentCount: 25,
            completedComments: 15,
            customComment: 'Gerçekten çok kaliteli bir ürün! Hızlı teslimat ve mükemmel paketleme.',
            keywords: 'kaliteli, hızlı, mükemmel, tavsiye ederim',
            deliveryTime: '3-5 gün',
            totalRatings: 25,
            avgRating: 4.9,
            photos: 3
        },
        {
            id: '#ORD-2024-002',
            user: 'Ayşe Demir',
            email: 'ayse@email.com',
            platform: 'ebay',
            status: 'completed',
            amount: '₺299',
            date: '14.01.2024',
            productUrl: 'https://www.ebay.com/itm/123456789',
            productTitle: 'Laptop Aksesuar - Başlangıç Paketi',
            commentCount: 10,
            completedComments: 10,
            customComment: 'Mükemmel bir alışveriş deneyimi!',
            keywords: 'harika, kaliteli, hızlı kargo',
            deliveryTime: '7 gün',
            totalRatings: 10,
            avgRating: 4.8,
            photos: 2
        },
        {
            id: '#ORD-2024-003',
            user: 'Mehmet Kaya',
            email: 'mehmet@email.com',
            platform: 'fiverr',
            status: 'pending',
            amount: '₺750',
            date: '13.01.2024',
            productUrl: 'https://www.fiverr.com/username/service',
            productTitle: 'Grafik Tasarım Hizmeti - Premium Paket',
            commentCount: 35,
            completedComments: 0,
            customComment: 'Profesyonel tasarım hizmeti çok başarılı!',
            keywords: 'profesyonel, kreatif, başarılı',
            deliveryTime: '5 gün',
            totalRatings: 35,
            avgRating: 0,
            photos: 5
        }
    ];

    window.ordersList = orders; // Store globally for modal access

    const tableBody = document.getElementById('ordersTableBody');
    if (tableBody) {
        tableBody.innerHTML = orders.map(order => {
            const progress = order.status === 'completed' ? 100 : 
                           order.status === 'processing' ? (order.completedComments / order.commentCount) * 100 : 0;

            return `
                <tr data-order-id="${order.id}">
                    <td>${order.id}</td>
                    <td>${order.user}</td>
                    <td><span class="platform-badge ${order.platform}">${order.platform.charAt(0).toUpperCase() + order.platform.slice(1)}</span></td>
                    <td><span class="status-badge ${order.status}">${getStatusText(order.status)}</span></td>
                    <td>${order.amount}</td>
                    <td>${order.date}</td>
                    <td>
                        <button class="action-btn view-order-btn" onclick="viewOrderDetails('${order.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn edit-order-btn" onclick="editOrderStatus('${order.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-order-btn" onclick="deleteOrder('${order.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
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

function filterOrders() {
    const statusFilter = document.getElementById('orderStatusFilter').value;
    const platformFilter = document.getElementById('orderPlatformFilter').value;
    const dateFilter = document.getElementById('orderDateFilter').value;

    const rows = document.querySelectorAll('#ordersTableBody tr');

    rows.forEach(row => {
        let show = true;

        // Status filter
        if (statusFilter !== 'all') {
            const statusBadge = row.querySelector('.status-badge');
            if (!statusBadge.classList.contains(statusFilter)) {
                show = false;
            }
        }

        // Platform filter
        if (platformFilter !== 'all') {
            const platformBadge = row.querySelector('.platform-badge');
            if (!platformBadge.classList.contains(platformFilter)) {
                show = false;
            }
        }

        // Date filter would be implemented based on actual dates

        row.style.display = show ? '' : 'none';
    });
}

function viewOrderDetails(orderId) {
    const order = window.ordersList.find(o => o.id === orderId);
    if (!order) return;

    const modal = document.getElementById('orderDetailModal');
    const modalTitle = document.getElementById('orderDetailModalTitle');
    const modalBody = modal.querySelector('.modal-body');

    modalTitle.textContent = `Sipariş Detayları - ${orderId}`;

    const progress = order.status === 'completed' ? 100 : 
                    order.status === 'processing' ? (order.completedComments / order.commentCount) * 100 : 0;

    modalBody.innerHTML = `
        <div class="order-detail-content">
            <div class="detail-section">
                <h4>Müşteri Bilgileri</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <span class="detail-label">Ad Soyad</span>
                        <span class="detail-value">${order.user}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">E-posta</span>
                        <span class="detail-value">${order.email}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Sipariş Tarihi</span>
                        <span class="detail-value">${order.date}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Tutar</span>
                        <span class="detail-value">${order.amount}</span>
                    </div>
                </div>
            </div>

            <div class="detail-section">
                <h4>Ürün/Hizmet Bilgileri</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <span class="detail-label">Platform</span>
                        <span class="detail-value">
                            <span class="platform-badge ${order.platform}">${order.platform.charAt(0).toUpperCase() + order.platform.slice(1)}</span>
                        </span>
                    </div>
                    <div class="detail-item full-width">
                        <span class="detail-label">Ürün Başlığı</span>
                        <span class="detail-value">${order.productTitle}</span>
                    </div>
                    <div class="detail-item full-width">
                        <span class="detail-label">Ürün URL'si</span>
                        <span class="detail-value"><a href="${order.productUrl}" target="_blank">${order.productUrl}</a></span>
                    </div>
                </div>
            </div>

            <div class="detail-section">
                <h4>Sipariş Detayları</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <span class="detail-label">Yorum Sayısı</span>
                        <span class="detail-value">${order.commentCount}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Tamamlanan</span>
                        <span class="detail-value">${order.completedComments}/${order.commentCount}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Ortalama Rating</span>
                        <span class="detail-value">${order.avgRating > 0 ? order.avgRating + ' ⭐' : 'Henüz yok'}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Fotoğraf Sayısı</span>
                        <span class="detail-value">${order.photos}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Teslimat Süresi</span>
                        <span class="detail-value">${order.deliveryTime}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Durum</span>
                        <span class="detail-value">
                            <span class="status-badge ${order.status}">${getStatusText(order.status)}</span>
                        </span>
                    </div>
                </div>
            </div>

            <div class="detail-section">
                <h4>İçerik Bilgileri</h4>
                <div class="detail-grid">
                    <div class="detail-item full-width">
                        <span class="detail-label">Özel Yorum</span>
                        <span class="detail-value">${order.customComment}</span>
                    </div>
                    <div class="detail-item full-width">
                        <span class="detail-label">Anahtar Kelimeler</span>
                        <span class="detail-value">${order.keywords}</span>
                    </div>
                </div>
            </div>

            ${order.status === 'processing' ? `
                <div class="detail-section">
                    <h4>İlerleme Durumu</h4>
                    <div class="order-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                        <div class="progress-info">
                            <span>${order.completedComments}/${order.commentCount} Yorum Tamamlandı</span>
                            <span class="estimated-time">%${Math.round(progress)} tamamlandı</span>
                        </div>
                    </div>
                </div>
            ` : ''}
        </div>
    `;

    modal.classList.add('active');
}

function editOrderStatus(orderId) {
    const order = window.ordersList.find(o => o.id === orderId);
    if (!order) return;

    const modal = document.getElementById('orderEditModal');
    const modalTitle = document.getElementById('orderEditModalTitle');
    const modalBody = modal.querySelector('.modal-body');

    modalTitle.textContent = `Sipariş Düzenle - ${orderId}`;

    // Populate edit form
    document.getElementById('editOrderId').value = orderId;
    document.getElementById('editProductUrl').value = order.productUrl;
    document.getElementById('editProductTitle').value = order.productTitle;
    document.getElementById('editCommentCount').value = order.commentCount;
    document.getElementById('editCustomComment').value = order.customComment;
    document.getElementById('editKeywords').value = order.keywords;
    document.getElementById('editDeliveryTime').value = order.deliveryTime;
    document.getElementById('editOrderStatus').value = order.status;

    modal.classList.add('active');
}

function saveOrderEdit() {
    const orderId = document.getElementById('editOrderId').value;
    const newStatus = document.getElementById('editOrderStatus').value;
    const productUrl = document.getElementById('editProductUrl').value;
    const productTitle = document.getElementById('editProductTitle').value;
    const commentCount = document.getElementById('editCommentCount').value;
    const customComment = document.getElementById('editCustomComment').value;
    const keywords = document.getElementById('editKeywords').value;
    const deliveryTime = document.getElementById('editDeliveryTime').value;

    // Find and update order in the list
    const orderIndex = window.ordersList.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
        window.ordersList[orderIndex] = {
            ...window.ordersList[orderIndex],
            status: newStatus,
            productUrl,
            productTitle,
            commentCount: parseInt(commentCount),
            customComment,
            keywords,
            deliveryTime
        };

        // Update the table row
        const row = document.querySelector(`tr[data-order-id="${orderId}"]`);
        if (row) {
            const statusCell = row.querySelector('.status-badge');
            statusCell.className = `status-badge ${newStatus}`;
            statusCell.textContent = getStatusText(newStatus);
        }

        closeModal('orderEditModal');
        showAlert('Sipariş başarıyla güncellendi', 'success');
        trackChanges();
    }
}

function deleteOrder(orderId) {
    if (confirm('Bu siparişi silmek istediğinizden emin misiniz?')) {
        const row = document.querySelector(`tr[data-order-id="${orderId}"]`);
        if (row) {
            row.remove();
            showAlert('Sipariş başarıyla silindi', 'success');
        }
    }
}

// Show alert message
function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} fade-in`;
    alertDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
        ${message}
    `;

    // Insert at the top of the content
    const content = document.querySelector('.admin-content');
    content.insertBefore(alertDiv, content.firstChild);

    // Remove after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Initialize charts
function initializeCharts() {
    // Wait for Chart.js to load
    if (typeof Chart === 'undefined') {
        setTimeout(initializeCharts, 100);
        return;
    }

    // Initialize analytics charts when analytics section is loaded
    setTimeout(() => {
    }, 1000);
}

// Pages Management functions
function editPage(pageId) {
    const pageTitle = document.getElementById('pageTitle');
    const pageSlug = document.getElementById('pageSlug');
    const pageContent = document.getElementById('pageContent');
    const pageStatus = document.getElementById('pageStatus');
    const pageMetaDescription = document.getElementById('pageMetaDescription');

    // Load page data based on pageId
    switch(pageId) {
        case 'index':
            pageTitle.value = 'Ana Sayfa';
            pageSlug.value = '/';
            pageMetaDescription.value = 'ReviewBoost - E-ticaret başarısı için güvenilir yorum hizmetleri';
            pageContent.value = '<!-- Ana sayfa HTML içeriği -->\n<section class="hero">\n  <h1>Ana Sayfa Başlık</h1>\n  <p>Ana sayfa açıklaması</p>\n</section>';
            pageStatus.value = 'active';
            break;
        case 'dashboard':
            pageTitle.value = 'Dashboard';
            pageSlug.value = '/dashboard';
            pageMetaDescription.value = 'Kullanıcı dashboard paneli';
            pageContent.value = '<!-- Dashboard HTML içeriği -->\n<div class="dashboard">\n  <h1>Dashboard</h1>\n</div>';
            pageStatus.value = 'active';
            break;
        case 'admin':
            pageTitle.value = 'Admin Panel';
            pageSlug.value = '/admin';
            pageMetaDescription.value = 'Site yönetim paneli';
            pageContent.value = '<!-- Admin panel HTML içeriği -->\n<div class="admin-panel">\n  <h1>Admin Panel</h1>\n</div>';
            pageStatus.value = 'active';
            break;
    }

    showAlert(`${pageTitle.value} sayfası düzenleme için yüklendi`, 'success');
    trackChanges();
}

function viewPage(fileName) {
    // Open page in new tab
    window.open(fileName, '_blank');
    showAlert(`${fileName} sayfası yeni sekmede açıldı`, 'success');
}

function savePage() {
    const pageTitle = document.getElementById('pageTitle').value;
    const pageSlug = document.getElementById('pageSlug').value;
    const pageContent = document.getElementById('pageContent').value;

    if (!pageTitle || !pageSlug || !pageContent) {
        showAlert('Lütfen tüm alanları doldurun', 'error');
        return;
    }

    // Simulate saving page
    setTimeout(() => {
        showAlert('Sayfa başarıyla kaydedildi', 'success');
        unsavedChanges = false;
    }, 1000);
}

function previewPage() {
    const pageContent = document.getElementById('pageContent').value;

    if (!pageContent) {
        showAlert('Önizleme için sayfa içeriği gerekli', 'warning');
        return;
    }

    // Create preview window
    const previewWindow = window.open('', '_blank');
    previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Sayfa Önizlemesi</title>
            <link rel="stylesheet" href="style.css">
        </head>
        <body>
            ${pageContent}
        </body>
        </html>
    `);
    previewWindow.document.close();

    showAlert('Sayfa önizlemesi yeni sekmede açıldı', 'success');
}

function addNewPage() {
    // Clear form for new page
    document.getElementById('pageTitle').value = '';
    document.getElementById('pageSlug').value = '';
    document.getElementById('pageContent').value = '';
    document.getElementById('pageStatus').value = 'draft';
    document.getElementById('pageMetaDescription').value = '';
    document.getElementById('pageKeywords').value = '';
    document.getElementById('ogTitle').value = '';
    document.getElementById('ogDescription').value = '';
    document.getElementById('canonicalUrl').value = '';
    document.getElementById('robotsMeta').value = 'index,follow';

    showAlert('Yeni sayfa formu hazır', 'success');
}

// Initialize pages management
function initializePagesManagement() {
    // Add page button
    const addPageBtn = document.querySelector('.add-page-btn');
    addPageBtn?.addEventListener('click', addNewPage);

    // Save page button
    const savePageBtn = document.querySelector('.save-page-btn');
    savePageBtn?.addEventListener('click', savePage);

    // Preview page button
    const previewPageBtn = document.querySelector('.preview-page-btn');
    previewPageBtn?.addEventListener('click', previewPage);

    // Add event listeners for page form inputs
    const pageInputs = document.querySelectorAll('#pageTitle, #pageSlug, #pageContent, #pageStatus, #pageMetaDescription, #pageKeywords, #ogTitle, #ogDescription, #canonicalUrl, #robotsMeta');
    pageInputs.forEach(input => {
        input.addEventListener('input', trackChanges);
    });
}

// Load section data (update existing function)
function loadSectionData(section) {
    switch (section) {
        case 'content-management':
            loadDefaultData();
            break;
        case 'pages-management':
            initializePagesManagement();
            break;
        case 'user-management':
            loadUserData();
            break;
        case 'order-management':
            loadOrderData();
            break;
        default:
            break;
    }
}

// PWA Initialization
function initializePWA() {
    // Register service worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then((registration) => {
                    console.log('SW registered: ', registration);
                })
                .catch((registrationError) => {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }

    // Handle install prompt
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallButton();
    });

    function showInstallButton() {
        const installBtn = document.createElement('button');
        installBtn.className = 'btn btn-outline';
        installBtn.innerHTML = '<i class="fas fa-download"></i> <span data-tr="Uygulamayı Yükle" data-en="Install App">Uygulamayı Yükle</span>';
        installBtn.onclick = () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        showAlert('Uygulama yükleniyor...', 'success');
                    }
                    deferredPrompt = null;
                    installBtn.remove();
                });
            }
        };

        const headerActions = document.querySelector('.header-actions');
        if (headerActions) {
            headerActions.insertBefore(installBtn, headerActions.firstChild);
        }
    }
}

// Theme System
function initializeThemeSystem() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');

    // Load saved theme
    const savedTheme = localStorage.getItem('admin-theme') || 'dark';
    applyTheme(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(newTheme);
        localStorage.setItem('admin-theme', newTheme);
    });

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);

        if (theme === 'light') {
            themeIcon.className = 'fas fa-sun';
            updateTranslatedText(themeText, 'Açık Tema', 'Light Theme');
        } else {
            themeIcon.className = 'fas fa-moon';
            updateTranslatedText(themeText, 'Koyu Tema', 'Dark Theme');
        }
    }
}

// Language System
const translations = {
    tr: {
        'Site İçerik Yönetimi': 'Site İçerik Yönetimi',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz',
        'Tümünü Kaydet': 'Tümünü Kaydet',
        'Önizleme': 'Önizleme',
        'Koyu Tema': 'Koyu Tema',
        'Açık Tema': 'Açık Tema',
        'Profil Fotoğrafı': 'Profil Fotoğrafı',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)',
        'Uygulamayı Yükle': 'Uygulamayı Yükle'
    },
    en: {
        'Site İçerik Yönetimi': 'Site Content Management',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'You can edit all site texts and content from here',
        'Tümünü Kaydet': 'Save All',
        'Önizleme': 'Preview',
        'Koyu Tema': 'Dark Theme',
        'Açık Tema': 'Light Theme',
        'Profil Fotoğrafı': 'Profile Picture',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Click to upload your photo (Max 5MB)',
        'Uygulamayı Yükle': 'Install App'
    },
    es: {
        'Site İçerik Yönetimi': 'Gestión de Contenido del Sitio',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'Puedes editar todos los textos y contenido del sitio desde aquí',
        'Tümünü Kaydet': 'Guardar Todo',
        'Önizleme': 'Vista Previa',
        'Koyu Tema': 'Tema Oscuro',
        'Açık Tema': 'Tema Claro',
        'Profil Fotoğrafı': 'Foto de Perfil',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Haz clic para subir tu foto (Máx 5MB)',
        'Uygulamayı Yükle': 'Instalar Aplicación'
    },
    fr: {
        'Site İçerik Yönetimi': 'Gestion du Contenu du Site',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'Vous pouvez modifier tous les textes et contenus du site à partir d\'ici',
        'Tümünü Kaydet': 'Tout Enregistrer',
        'Önizleme': 'Aperçu',
        'Koyu Tema': 'Thème Sombre',
        'Açık Tema': 'Thème Clair',
        'Profil Fotoğrafı': 'Photo de Profil',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Cliquez pour télécharger votre photo (Max 5MB)',
        'Uygulamayı Yükle': 'Installer l\'Application'
    },
    de: {
        'Site İçerik Yönetimi': 'Site-Content-Management',
        'Tüm site metinlerini ve içeriklerini buradan düzenleyebilirsiniz': 'Sie können alle Website-Texte und -Inhalte von hier aus bearbeiten',
        'Tümünü Kaydet': 'Alles Speichern',
        'Önizleme': 'Vorschau',
        'Koyu Tema': 'Dunkles Thema',
        'Açık Tema': 'Helles Thema',
        'Profil Fotoğrafı': 'Profilbild',
        'Fotoğrafınızı yüklemek için tıklayın (Max 5MB)': 'Klicken Sie, um Ihr Foto hochzuladen (Max 5MB)',
        'Uygulamayı Yükle': 'App Installieren'
    }
};

function initializeLanguageSystem() {
    const languageSelector = document.getElementById('languageSelector');
    const savedLanguage = localStorage.getItem('admin-language') || 'tr';

    languageSelector.value = savedLanguage;
    applyLanguage(savedLanguage);

    languageSelector.addEventListener('change', (e) => {
        const selectedLanguage = e.target.value;
        applyLanguage(selectedLanguage);
        localStorage.setItem('admin-language', selectedLanguage);
    });
}

function applyLanguage(language) {
    const elements = document.querySelectorAll('[data-tr]');
    elements.forEach(element => {
        const key = element.getAttribute('data-tr');
        if (translations[language] && translations[language][key]) {
            element.textContent = translations[language][key];
        }
    });

    document.documentElement.lang = language;
}

function updateTranslatedText(element, trText, enText) {
    const currentLang = localStorage.getItem('admin-language') || 'tr';
    const key = trText;

    if (translations[currentLang] && translations[currentLang][key]) {
        element.textContent = translations[currentLang][key];
    } else {
        element.textContent = trText;
    }

    element.setAttribute('data-tr', trText);
    element.setAttribute('data-en', enText);
}

// Profile Picture Upload
function initializeProfileUpload() {
    // Load saved profile picture
    const savedImage = localStorage.getItem('admin-profile-image');
    if (savedImage) {
        const profilePicture = document.getElementById('profilePicture');
        profilePicture.innerHTML = `<img src="${savedImage}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
    }
}

function handleProfileImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
        showAlert('Dosya boyutu 5MB\'dan büyük olamaz', 'error');
        return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
        showAlert('Lütfen geçerli bir resim dosyası seçin', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        const profilePicture = document.getElementById('profilePicture');

        // Update profile picture
        profilePicture.innerHTML = `<img src="${imageData}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;

        // Save to localStorage
        localStorage.setItem('admin-profile-image', imageData);

        showAlert('Profil fotoğrafı başarıyla güncellendi', 'success');
        trackChanges();
    };

    reader.readAsDataURL(file);
}

// Apply code injections
function applyCodeInjections() {
    const adminData = JSON.parse(localStorage.getItem('adminData') || '{}');

    const headCodes = adminData.codeInjection?.headCodes || '';
    const footerCodes = adminData.codeInjection?.footerCodes || '';
    const customCSS = adminData.codeInjection?.customCSS || '';

    const enableHeadCodes = adminData.codeInjection?.enableHeadCodes || false;
    const enableFooterCodes = adminData.codeInjection?.enableFooterCodes || false;
    const enableCustomCSS = adminData.codeInjection?.enableCustomCSS || false;

    // Head codes
    if (enableHeadCodes && headCodes) {
        try {
            const headElement = document.head;
            headElement.insertAdjacentHTML('beforeend', headCodes);
        } catch (error) {
            console.error('Error applying head codes:', error);
        }
    }

    // Footer codes
    if (enableFooterCodes && footerCodes) {
        try {
            const bodyElement = document.body;
            bodyElement.insertAdjacentHTML('beforeend', footerCodes);
        } catch (error) {
            console.error('Error applying footer codes:', error);
        }
    }

    // Custom CSS
    if (enableCustomCSS && customCSS) {
        try {
            const style = document.createElement('style');
            style.textContent = customCSS;
            document.head.appendChild(style);
        } catch (error) {
            console.error('Error applying custom CSS:', error);
        }
    }

    // Trigger a custom event to notify index.html that admin data has been updated
    window.dispatchEvent(new CustomEvent('adminDataUpdated', { 
        detail: adminData 
    }));
}

// Live Chat Management Functions
function initializeLiveChatManagement() {
    loadLiveChats();
    updateLiveChatStats();
    initializeLiveChatFilters();
    
    // Live chat toggle
    const liveChatToggle = document.getElementById('liveChatEnabled');
    if (liveChatToggle) {
        liveChatToggle.addEventListener('change', function() {
            const status = this.checked ? 'etkinleştirildi' : 'devre dışı bırakıldı';
            showAlert(`Canlı destek sistemi ${status}`, this.checked ? 'success' : 'warning');
        });
    }
    
    showAlert('Canlı destek yönetimi bölümü yüklendi', 'success');
}

let liveChats = [
    {
        id: 'chat-001',
        customerName: 'Ahmet Yılmaz',
        customerEmail: 'ahmet@email.com',
        status: 'active',
        startTime: '15.01.2024 14:30',
        lastMessage: 'Merhaba, sipariş durumu hakkında bilgi alabilir miyim?',
        messageCount: 5,
        unread: true,
        messages: [
            {
                id: 1,
                author: 'Ahmet Yılmaz',
                type: 'customer',
                content: 'Merhaba, yardım alabilir miyim?',
                timestamp: '15.01.2024 14:30'
            },
            {
                id: 2,
                author: 'Admin',
                type: 'admin',
                content: 'Tabii ki! Size nasıl yardımcı olabilirim?',
                timestamp: '15.01.2024 14:31'
            },
            {
                id: 3,
                author: 'Ahmet Yılmaz',
                type: 'customer',
                content: 'Sipariş durumu hakkında bilgi alabilir miyim?',
                timestamp: '15.01.2024 14:32'
            }
        ]
    },
    {
        id: 'chat-002',
        customerName: 'Ayşe Demir',
        customerEmail: 'ayse@email.com',
        status: 'waiting',
        startTime: '15.01.2024 15:15',
        lastMessage: 'Platform entegrasyonu konusunda sorunum var',
        messageCount: 2,
        unread: true,
        messages: [
            {
                id: 1,
                author: 'Ayşe Demir',
                type: 'customer',
                content: 'Merhaba',
                timestamp: '15.01.2024 15:15'
            },
            {
                id: 2,
                author: 'Ayşe Demir',
                type: 'customer',
                content: 'Platform entegrasyonu konusunda sorunum var',
                timestamp: '15.01.2024 15:16'
            }
        ]
    },
    {
        id: 'chat-003',
        customerName: 'Mehmet Kaya',
        customerEmail: 'mehmet@email.com',
        status: 'active',
        startTime: '15.01.2024 13:45',
        lastMessage: 'Teşekkürler, sorunu çözdük',
        messageCount: 8,
        unread: false,
        messages: [
            {
                id: 1,
                author: 'Mehmet Kaya',
                type: 'customer',
                content: 'Paket fiyatlandırması hakkında bilgi almak istiyorum',
                timestamp: '15.01.2024 13:45'
            },
            {
                id: 2,
                author: 'Admin',
                type: 'admin',
                content: 'Merhaba Mehmet Bey, paketlerimiz hakkında detaylı bilgi verebilirim.',
                timestamp: '15.01.2024 13:46'
            },
            {
                id: 3,
                author: 'Mehmet Kaya',
                type: 'customer',
                content: 'Teşekkürler, sorunu çözdük',
                timestamp: '15.01.2024 13:50'
            }
        ]
    }
];

function loadLiveChats() {
    const chatsContainer = document.getElementById('liveChatsContainer');
    if (!chatsContainer) return;

    chatsContainer.innerHTML = liveChats.map(chat => {
        const duration = calculateChatDuration(chat.startTime);
        const statusClass = chat.status;
        const unreadClass = chat.unread ? 'unread' : '';

        return `
            <div class="live-chat-item ${statusClass} ${unreadClass}" onclick="openLiveChatDetail('${chat.id}')">
                <div class="chat-item-header">
                    <div class="chat-customer-summary">
                        <div class="chat-customer-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div>
                            <h4 class="chat-customer-name">${chat.customerName}</h4>
                            <p class="chat-customer-email">${chat.customerEmail}</p>
                        </div>
                    </div>
                    <div class="chat-item-meta">
                        <span class="chat-status-badge ${statusClass}">${getStatusText(chat.status)}</span>
                        <span class="chat-time">${duration}</span>
                        ${chat.unread ? '<div class="unread-indicator"></div>' : ''}
                    </div>
                </div>
                <div class="chat-preview">
                    <p class="chat-last-message">${chat.lastMessage}</p>
                </div>
            </div>
        `;
    }).join('');
}

function calculateChatDuration(startTime) {
    const start = new Date(startTime.replace(/(\d{2})\.(\d{2})\.(\d{4}) (\d{2}):(\d{2})/, '$3-$2-$1T$4:$5'));
    const now = new Date();
    const diffMs = now - start;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) {
        return `${diffMins} dk`;
    } else {
        const hours = Math.floor(diffMins / 60);
        return `${hours} sa`;
    }
}

function updateLiveChatStats() {
    const activeChats = liveChats.filter(chat => chat.status === 'active').length;
    const waitingChats = liveChats.filter(chat => chat.status === 'waiting').length;
    const todayChats = liveChats.length; // Simplified for demo
    
    document.getElementById('activeChatCount').textContent = activeChats;
    document.getElementById('waitingChatCount').textContent = waitingChats;
    document.getElementById('todayChatCount').textContent = todayChats;
    document.getElementById('avgResponseTime').textContent = '2.3dk';
}

function initializeLiveChatFilters() {
    const statusFilter = document.getElementById('chatStatusFilter');
    if (statusFilter) {
        statusFilter.addEventListener('change', function() {
            filterChatsByStatus(this.value);
        });
    }
}

function filterChatsByStatus(status) {
    const chatItems = document.querySelectorAll('.live-chat-item');
    
    chatItems.forEach(item => {
        if (status === 'all' || item.classList.contains(status)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function openLiveChatDetail(chatId) {
    const chat = liveChats.find(c => c.id === chatId);
    if (!chat) return;

    const modal = document.getElementById('liveChatDetailModal');
    
    // Fill chat information
    document.getElementById('chatCustomerName').textContent = chat.customerName;
    document.getElementById('chatCustomerEmail').textContent = chat.customerEmail;
    document.getElementById('chatStatusBadge').textContent = getStatusText(chat.status);
    document.getElementById('chatStatusBadge').className = `chat-status-badge ${chat.status}`;
    document.getElementById('chatStartTime').textContent = chat.startTime;
    document.getElementById('chatDuration').textContent = calculateChatDuration(chat.startTime);
    document.getElementById('chatMessageCount').textContent = chat.messageCount;

    // Load messages
    const messagesContainer = document.getElementById('adminChatMessages');
    messagesContainer.innerHTML = chat.messages.map(message => `
        <div class="admin-chat-message ${message.type}">
            <div class="message-content">${message.content}</div>
            <div class="message-time">${message.timestamp}</div>
        </div>
    `).join('');

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Mark as read
    chat.unread = false;
    
    // Store current chat ID for replies
    modal.dataset.currentChatId = chatId;

    modal.classList.add('active');
    
    // Refresh the chat list to remove unread indicator
    loadLiveChats();
    updateLiveChatStats();
}

function sendAdminReply() {
    const modal = document.getElementById('liveChatDetailModal');
    const chatId = modal.dataset.currentChatId;
    const message = document.getElementById('adminReplyMessage').value.trim();
    const endChat = document.getElementById('endChatAfterReply').checked;

    if (!message) {
        showAlert('Lütfen bir mesaj yazın', 'error');
        return;
    }

    // Find chat and add reply
    const chat = liveChats.find(c => c.id === chatId);
    if (chat) {
        const newMessage = {
            id: chat.messages.length + 1,
            author: 'Admin',
            type: 'admin',
            content: message,
            timestamp: new Date().toLocaleString('tr-TR')
        };

        chat.messages.push(newMessage);
        chat.messageCount++;
        chat.lastMessage = `Admin: ${message}`;
        
        if (endChat) {
            chat.status = 'closed';
        } else {
            chat.status = 'active';
        }

        // Refresh messages in modal
        const messagesContainer = document.getElementById('adminChatMessages');
        messagesContainer.innerHTML = chat.messages.map(msg => `
            <div class="admin-chat-message ${msg.type}">
                <div class="message-content">${msg.content}</div>
                <div class="message-time">${msg.timestamp}</div>
            </div>
        `).join('');

        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Clear input
        document.getElementById('adminReplyMessage').value = '';
        document.getElementById('endChatAfterReply').checked = false;

        // Update status badge
        document.getElementById('chatStatusBadge').textContent = getStatusText(chat.status);
        document.getElementById('chatStatusBadge').className = `chat-status-badge ${chat.status}`;

        // Refresh chat list and stats
        loadLiveChats();
        updateLiveChatStats();

        showAlert('Mesaj gönderildi', 'success');
        
        if (endChat) {
            showAlert('Sohbet sonlandırıldı', 'info');
        }
    }
}

function transferChat() {
    showAlert('Chat transfer özelliği yakında aktif olacak', 'info');
}

// Support Management Functions
function initializeSupportManagement() {
    loadSupportTickets();
    updateSupportStats();
    initializeSupportFilters();
    showAlert('Destek yönetimi bölümü yüklendi', 'success');
}

let supportTickets = [
    {
        id: 'TKT-2024-001',
        customer: 'Ahmet Yılmaz',
        email: 'ahmet@email.com',
        subject: 'Sipariş teslim süresi hakkında soru',
        category: 'general',
        priority: 'medium',
        status: 'pending',
        created: '15.01.2024 10:30',
        updated: '15.01.2024 14:20',
        assignedTo: null,
        messages: [
            {
                id: 1,
                author: 'Ahmet Yılmaz',
                type: 'customer',
                content: 'Merhaba, verdiğim siparişin teslim süresi ne kadar sürecek? Acil bir projede kullanacağım için bilgi almak istiyorum.',
                timestamp: '15.01.2024 10:30'
            }
        ]
    },
    {
        id: 'TKT-2024-002',
        customer: 'Ayşe Demir',
        email: 'ayse@email.com',
        subject: 'Platform entegrasyonu yardım',
        category: 'technical',
        priority: 'high',
        status: 'in-progress',
        created: '12.01.2024 16:45',
        updated: '14.01.2024 09:15',
        assignedTo: 'Admin',
        messages: [
            {
                id: 1,
                author: 'Ayşe Demir',
                type: 'customer',
                content: 'eBay hesabımı bağlamakta sorun yaşıyorum. Adımları takip ettim ama bağlantı gerçekleşmiyor.',
                timestamp: '12.01.2024 16:45'
            },
            {
                id: 2,
                author: 'Admin',
                type: 'admin',
                content: 'Merhaba Ayşe Hanım, sorununuzla ilgileniyoruz. eBay hesap ayarlarınızı kontrol edip size özel bir bağlantı linki göndereceğiz.',
                timestamp: '13.01.2024 09:30'
            }
        ]
    },
    {
        id: 'TKT-2024-003',
        customer: 'Mehmet Kaya',
        email: 'mehmet@email.com',
        subject: 'Fatura sorunu',
        category: 'billing',
        priority: 'urgent',
        status: 'open',
        created: '10.01.2024 14:20',
        updated: '11.01.2024 11:30',
        assignedTo: 'Admin',
        messages: [
            {
                id: 1,
                author: 'Mehmet Kaya',
                type: 'customer',
                content: 'Geçen ay aldığım paket için fatura kesilmedi. Muhasebe bölümümüz faturayı bekliyor, acil yardım gerekiyor.',
                timestamp: '10.01.2024 14:20'
            }
        ]
    },
    {
        id: 'TKT-2024-004',
        customer: 'Fatma Özkan',
        email: 'fatma@email.com',
        subject: 'Yeni özellik önerisi',
        category: 'feedback',
        priority: 'low',
        status: 'resolved',
        created: '08.01.2024 12:00',
        updated: '09.01.2024 16:45',
        assignedTo: 'Admin',
        messages: [
            {
                id: 1,
                author: 'Fatma Özkan',
                type: 'customer',
                content: 'Merhaba, platformda otomatik yorum programlama özelliği olsa çok güzel olur. Bu konuda çalışmanız var mı?',
                timestamp: '08.01.2024 12:00'
            },
            {
                id: 2,
                author: 'Admin',
                type: 'admin',
                content: 'Merhaba Fatma Hanım, öneriniz için teşekkürler. Bu özelliği geliştirme ekibimizle paylaştık ve önümüzdeki güncellemede yer alması için değerlendiriliyor.',
                timestamp: '09.01.2024 16:45'
            }
        ]
    }
];

let currentPage = 1;
const ticketsPerPage = 5;
let filteredTickets = [...supportTickets];

function loadSupportTickets() {
    applyFilters();
    renderTickets();
    updatePagination();
}

function renderTickets() {
    const ticketsList = document.getElementById('adminTicketsList');
    if (!ticketsList) return;

    const startIndex = (currentPage - 1) * ticketsPerPage;
    const endIndex = startIndex + ticketsPerPage;
    const pageTickets = filteredTickets.slice(startIndex, endIndex);

    ticketsList.innerHTML = pageTickets.map(ticket => {
        const priorityClass = ticket.priority;
        const statusClass = ticket.status;
        const lastMessage = ticket.messages[ticket.messages.length - 1];

        return `
            <div class="admin-ticket-card collapsed" data-ticket-id="${ticket.id}" data-status="${ticket.status}" data-priority="${ticket.priority}" data-category="${ticket.category}">
                <div class="admin-ticket-header" onclick="toggleTicketDetails('${ticket.id}')">
                    <div class="ticket-header-left">
                        <div class="ticket-customer-info">
                            <span class="ticket-customer-name">${ticket.customer}</span>
                            <span class="ticket-customer-email">${ticket.email}</span>
                        </div>
                        <span class="ticket-subject-admin">${ticket.subject}</span>
                    </div>
                    <div class="ticket-header-right">
                        <span class="status-badge ${statusClass}">${getStatusText(ticket.status)}</span>
                        <span class="priority-badge ${priorityClass}">${getPriorityText(ticket.priority)}</span>
                        <div class="ticket-actions-admin">
                            <button class="ticket-action-btn" onclick="event.stopPropagation(); openQuickReply('${ticket.id}')">
                                <i class="fas fa-reply"></i>
                                Hızlı Cevap
                            </button>
                            <button class="ticket-action-btn primary" onclick="event.stopPropagation(); openTicketDetail('${ticket.id}')">
                                <i class="fas fa-eye"></i>
                                Detay
                            </button>
                        </div>
                        <button class="ticket-toggle-btn">
                            <i class="fas fa-chevron-down"></i>
                        </button>
                    </div>
                </div>
                <div class="ticket-details">
                    <div class="ticket-meta-grid">
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Ticket ID</span>
                            <span class="ticket-meta-value">${ticket.id}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Kategori</span>
                            <span class="ticket-meta-value">${getCategoryText(ticket.category)}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Oluşturulma</span>
                            <span class="ticket-meta-value">${ticket.created}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Son Güncelleme</span>
                            <span class="ticket-meta-value">${ticket.updated}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Atanan</span>
                            <span class="ticket-meta-value">${ticket.assignedTo || 'Atanmamış'}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <span class="ticket-meta-label">Mesaj Sayısı</span>
                            <span class="ticket-meta-value">${ticket.messages.length}</span>
                        </div>
                    </div>
                    <div class="ticket-message-preview">
                        <h5>Son Mesaj:</h5>
                        <p><strong>${lastMessage.author}:</strong> ${lastMessage.content}</p>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function toggleTicketDetails(ticketId) {
    const ticketCard = document.querySelector(`[data-ticket-id="${ticketId}"]`);
    const toggleBtn = ticketCard.querySelector('.ticket-toggle-btn i');
    
    ticketCard.classList.toggle('collapsed');
    toggleBtn.classList.toggle('rotated');
}

function openTicketDetail(ticketId) {
    const ticket = supportTickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const modal = document.getElementById('ticketDetailModal');
    
    // Fill ticket information
    document.getElementById('ticketId').textContent = ticket.id;
    document.getElementById('ticketCustomer').textContent = ticket.customer;
    document.getElementById('ticketEmail').textContent = ticket.email;
    document.getElementById('ticketCategory').textContent = getCategoryText(ticket.category);
    document.getElementById('ticketPriority').textContent = getPriorityText(ticket.priority);
    document.getElementById('ticketStatus').textContent = getStatusText(ticket.status);
    document.getElementById('ticketCreated').textContent = ticket.created;
    document.getElementById('ticketUpdated').textContent = ticket.updated;

    // Set current values in dropdowns
    document.getElementById('ticketStatusUpdate').value = ticket.status;
    document.getElementById('ticketPriorityUpdate').value = ticket.priority;

    // Load messages
    const messagesContainer = document.getElementById('ticketMessages');
    messagesContainer.innerHTML = ticket.messages.map(message => `
        <div class="ticket-message ${message.type}">
            <div class="message-header">
                <span class="message-author">${message.author}</span>
                <span class="message-time">${message.timestamp}</span>
            </div>
            <div class="message-content">${message.content}</div>
        </div>
    `).join('');

    // Store current ticket ID for updates
    modal.dataset.currentTicketId = ticketId;

    modal.classList.add('active');
}

function openQuickReply(ticketId) {
    const modal = document.getElementById('quickReplyModal');
    modal.dataset.currentTicketId = ticketId;
    document.getElementById('quickReplyMessage').value = '';
    modal.classList.add('active');
}

function useTemplate(templateType) {
    const templates = {
        greeting: 'Merhaba,\n\nSorununuzla ilgilendiğimiz için teşekkür ederiz. Size en kısa sürede yardımcı olmaya çalışacağız.\n\nSaygılarımızla,\nReviewBoost Destek Ekibi',
        investigating: 'Merhaba,\n\nSorununuzu aldık ve ekibimiz konuyu inceliyor. 24 saat içerisinde size geri dönüş yapacağız.\n\nSaygılarımızla,\nReviewBoost Destek Ekibi',
        resolved: 'Merhaba,\n\nSorununuz başarıyla çözülmüştür. Herhangi bir başka sorunuz olursa lütfen bizimle iletişime geçmekten çekinmeyin.\n\nSaygılarımızla,\nReviewBoost Destek Ekibi',
        'need-info': 'Merhaba,\n\nSorununuzu çözebilmemiz için bazı ek bilgilere ihtiyacımız var. Lütfen aşağıdaki detayları paylaşır mısınız?\n\n- \n- \n\nSaygılarımızla,\nReviewBoost Destek Ekibi'
    };

    document.getElementById('quickReplyMessage').value = templates[templateType] || '';
}

function sendQuickReply() {
    const modal = document.getElementById('quickReplyModal');
    const ticketId = modal.dataset.currentTicketId;
    const message = document.getElementById('quickReplyMessage').value.trim();

    if (!message) {
        showAlert('Lütfen bir mesaj yazın', 'error');
        return;
    }

    // Find ticket and add reply
    const ticket = supportTickets.find(t => t.id === ticketId);
    if (ticket) {
        const newMessage = {
            id: ticket.messages.length + 1,
            author: 'Admin',
            type: 'admin',
            content: message,
            timestamp: new Date().toLocaleString('tr-TR')
        };

        ticket.messages.push(newMessage);
        ticket.updated = new Date().toLocaleString('tr-TR');
        ticket.status = 'in-progress';

        loadSupportTickets();
        updateSupportStats();
        showAlert('Cevap başarıyla gönderildi', 'success');
    }

    closeModal('quickReplyModal');
}

function sendReply() {
    const modal = document.getElementById('ticketDetailModal');
    const ticketId = modal.dataset.currentTicketId;
    const message = document.getElementById('replyMessage').value.trim();
    const closeAfterReply = document.getElementById('closeTicketAfterReply').checked;

    if (!message) {
        showAlert('Lütfen bir cevap yazın', 'error');
        return;
    }

    // Find ticket and add reply
    const ticket = supportTickets.find(t => t.id === ticketId);
    if (ticket) {
        const newMessage = {
            id: ticket.messages.length + 1,
            author: 'Admin',
            type: 'admin',
            content: message,
            timestamp: new Date().toLocaleString('tr-TR')
        };

        ticket.messages.push(newMessage);
        ticket.updated = new Date().toLocaleString('tr-TR');
        
        if (closeAfterReply) {
            ticket.status = 'resolved';
        } else {
            ticket.status = 'in-progress';
        }

        // Refresh messages in modal
        const messagesContainer = document.getElementById('ticketMessages');
        messagesContainer.innerHTML = ticket.messages.map(msg => `
            <div class="ticket-message ${msg.type}">
                <div class="message-header">
                    <span class="message-author">${msg.author}</span>
                    <span class="message-time">${msg.timestamp}</span>
                </div>
                <div class="message-content">${msg.content}</div>
            </div>
        `).join('');

        // Clear reply form
        document.getElementById('replyMessage').value = '';
        document.getElementById('closeTicketAfterReply').checked = false;

        loadSupportTickets();
        updateSupportStats();
        showAlert('Cevap başarıyla gönderildi', 'success');
    }
}

function saveReplyDraft() {
    const message = document.getElementById('replyMessage').value.trim();
    if (!message) {
        showAlert('Taslak kaydetmek için bir mesaj yazın', 'error');
        return;
    }

    // Save to localStorage or backend
    showAlert('Taslak kaydedildi', 'success');
}

function updateTicketStatus() {
    const modal = document.getElementById('ticketDetailModal');
    const ticketId = modal.dataset.currentTicketId;
    const newStatus = document.getElementById('ticketStatusUpdate').value;
    const newPriority = document.getElementById('ticketPriorityUpdate').value;

    const ticket = supportTickets.find(t => t.id === ticketId);
    if (ticket) {
        ticket.status = newStatus;
        ticket.priority = newPriority;
        ticket.updated = new Date().toLocaleString('tr-TR');

        // Update modal display
        document.getElementById('ticketStatus').textContent = getStatusText(newStatus);
        document.getElementById('ticketPriority').textContent = getPriorityText(newPriority);
        document.getElementById('ticketUpdated').textContent = ticket.updated;

        loadSupportTickets();
        updateSupportStats();
        showAlert('Ticket başarıyla güncellendi', 'success');
    }
}

function updateSupportStats() {
    const pendingCount = supportTickets.filter(t => t.status === 'pending').length;
    const activeCount = supportTickets.filter(t => t.status === 'in-progress' || t.status === 'open').length;
    const resolvedCount = supportTickets.filter(t => t.status === 'resolved').length;
    const urgentCount = supportTickets.filter(t => t.priority === 'urgent').length;

    const pendingEl = document.getElementById('pendingTicketsCount');
    const activeEl = document.getElementById('activeTicketsCount');
    const resolvedEl = document.getElementById('resolvedTicketsCount');
    const urgentEl = document.getElementById('urgentTicketsCount');

    if (pendingEl) pendingEl.textContent = pendingCount;
    if (activeEl) activeEl.textContent = activeCount;
    if (resolvedEl) resolvedEl.textContent = resolvedCount;
    if (urgentEl) urgentEl.textContent = urgentCount;
}

function initializeSupportFilters() {
    const statusFilter = document.getElementById('supportStatusFilter');
    const priorityFilter = document.getElementById('supportPriorityFilter');
    const categoryFilter = document.getElementById('supportCategoryFilter');
    const searchInput = document.getElementById('supportTicketSearch');

    statusFilter?.addEventListener('change', applyFilters);
    priorityFilter?.addEventListener('change', applyFilters);
    categoryFilter?.addEventListener('change', applyFilters);
    searchInput?.addEventListener('input', applyFilters);
}

function applyFilters() {
    const statusFilter = document.getElementById('supportStatusFilter')?.value || 'all';
    const priorityFilter = document.getElementById('supportPriorityFilter')?.value || 'all';
    const categoryFilter = document.getElementById('supportCategoryFilter')?.value || 'all';
    const searchTerm = document.getElementById('supportTicketSearch')?.value.toLowerCase() || '';

    filteredTickets = supportTickets.filter(ticket => {
        const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
        const matchesCategory = categoryFilter === 'all' || ticket.category === categoryFilter;
        const matchesSearch = !searchTerm || 
            ticket.customer.toLowerCase().includes(searchTerm) ||
            ticket.email.toLowerCase().includes(searchTerm) ||
            ticket.subject.toLowerCase().includes(searchTerm) ||
            ticket.id.toLowerCase().includes(searchTerm);

        return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
    });

    currentPage = 1;
    renderTickets();
    updatePagination();
}

function filterTicketsByStatus(status) {
    document.getElementById('supportStatusFilter').value = status;
    applyFilters();
}

function filterTicketsByPriority(priority) {
    document.getElementById('supportPriorityFilter').value = priority;
    applyFilters();
}

function showUnassignedTickets() {
    // Custom filter for unassigned tickets
    filteredTickets = supportTickets.filter(ticket => !ticket.assignedTo);
    currentPage = 1;
    renderTickets();
    updatePagination();
}

function showMyTickets() {
    // Custom filter for tickets assigned to current admin
    filteredTickets = supportTickets.filter(ticket => ticket.assignedTo === 'Admin');
    currentPage = 1;
    renderTickets();
    updatePagination();
}

function changePage(direction) {
    const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);
    const newPage = currentPage + direction;

    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        renderTickets();
        updatePagination();
    }
}

function updatePagination() {
    const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);
    const currentPageInfo = document.getElementById('currentPageInfo');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');

    if (currentPageInfo) {
        currentPageInfo.textContent = `Sayfa ${currentPage} / ${totalPages}`;
    }

    if (prevBtn) {
        prevBtn.disabled = currentPage <= 1;
    }

    if (nextBtn) {
        nextBtn.disabled = currentPage >= totalPages;
    }
}

function getStatusText(status) {
    const statusTexts = {
        'pending': 'Bekleyen',
        'open': 'Açık',
        'in-progress': 'İşlemde',
        'resolved': 'Çözülmüş',
        'closed': 'Kapalı'
    };
    return statusTexts[status] || status;
}

function getPriorityText(priority) {
    const priorityTexts = {
        'low': 'Düşük',
        'medium': 'Orta',
        'high': 'Yüksek',
        'urgent': 'Acil'
    };
    return priorityTexts[priority] || priority;
}

function getCategoryText(category) {
    const categoryTexts = {
        'technical': 'Teknik Destek',
        'billing': 'Faturalandırma',
        'general': 'Genel Sorular',
        'feedback': 'Geri Bildirim'
    };
    return categoryTexts[category] || category;
}

// Create missing section function
function createMissingSection(sectionId, sectionTitle) {
    const adminContent = document.querySelector('.admin-content');
    
    const newSection = document.createElement('section');
    newSection.id = sectionId;
    newSection.className = 'content-section active';
    
    newSection.innerHTML = `
        <div class="section-header">
            <h2>${sectionTitle}</h2>
            <p class="section-subtitle">Bu bölüm yakında aktif olacak</p>
        </div>
        <div class="content-grid">
            <div class="content-card">
                <div class="card-header">
                    <h3>${sectionTitle} İçeriği</h3>
                </div>
                <div class="alert alert-info">
                    <i class="fas fa-info-circle"></i>
                    Bu bölüm henüz geliştirilme aşamasında. Yakında kullanıma sunulacak.
                </div>
            </div>
        </div>
    `;
    
    adminContent.appendChild(newSection);
    
    // Hide other sections
    const allSections = document.querySelectorAll('.content-section');
    allSections.forEach(section => {
        if (section.id !== sectionId) {
            section.classList.remove('active');
        }
    });
    
    showAlert(`${sectionTitle} bölümü yüklendi`, 'info');
}

// Global functions for onclick handlers
window.removeFeature = removeFeature;
window.removeTestimonial = removeTestimonial;
window.removeNavItem = removeNavItem;
window.removeFooterSection = removeFooterSection;
window.removeDashboardNav = removeDashboardNav;
window.removeStat = removeStat;
window.removeLiveStat = removeLiveStat;
window.removeCtaStat = removeCtaStat;
window.removeFeatureFromPackage = removeFeatureFromPackage;
window.editPackage = editPackage;
window.deletePackage = deletePackage;
window.closeModal = closeModal;
window.saveUser = saveUser;
window.editUser = editUser;
window.deleteUser = deleteUser;
window.viewOrder = viewOrder;
window.editOrder = editOrder;
window.deleteOrder = deleteOrder;
window.viewOrderDetails = viewOrderDetails;
window.editOrderStatus = editOrderStatus;
window.saveOrderEdit = saveOrderEdit;
window.editPage = editPage;
window.viewPage = viewPage;
window.handleProfileImageUpload = handleProfileImageUpload;
window.toggleTicketDetails = toggleTicketDetails;
window.openTicketDetail = openTicketDetail;
window.openQuickReply = openQuickReply;
window.useTemplate = useTemplate;
window.sendQuickReply = sendQuickReply;
window.sendReply = sendReply;
window.saveReplyDraft = saveReplyDraft;
window.updateTicketStatus = updateTicketStatus;
window.filterTicketsByStatus = filterTicketsByStatus;
window.filterTicketsByPriority = filterTicketsByPriority;
window.showUnassignedTickets = showUnassignedTickets;
window.showMyTickets = showMyTickets;
window.changePage = changePage;