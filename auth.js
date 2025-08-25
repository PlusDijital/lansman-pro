// Auth Tab Switching
document.addEventListener('DOMContentLoaded', function() {
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');

    authTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');

            // Remove active class from all tabs and forms
            authTabs.forEach(t => t.classList.remove('active'));
            authForms.forEach(f => f.classList.remove('active'));

            // Add active class to clicked tab and corresponding form
            this.classList.add('active');
            document.getElementById(targetTab + '-form').classList.add('active');
        });
    });

    // Form submissions
    const loginForm = document.querySelector('.login-form');
    const registerForm = document.querySelector('.register-form');

    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);

    // Password strength checker
    const passwordInput = document.getElementById('register-password');
    if (passwordInput) {
        passwordInput.addEventListener('input', checkPasswordStrength);
    }

    // Password confirmation checker
    const confirmPasswordInput = document.getElementById('register-confirm-password');
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', checkPasswordMatch);
    }
});

// Toggle Password Visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const toggle = input.nextElementSibling;
    const icon = toggle.querySelector('i');

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Password Strength Checker
function checkPasswordStrength() {
    const password = document.getElementById('register-password').value;
    const strengthBar = document.querySelector('.strength-fill');
    const strengthText = document.querySelector('.strength-text');

    let strength = 0;
    let feedback = '';

    // Check password criteria
    if (password.length >= 8) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;

    // Update strength bar
    strengthBar.style.width = strength + '%';

    // Update feedback text
    if (strength === 0) {
        feedback = 'Güçlü şifre oluşturun';
        strengthBar.style.background = '#dc3545';
    } else if (strength <= 25) {
        feedback = 'Çok zayıf';
        strengthBar.style.background = '#dc3545';
    } else if (strength <= 50) {
        feedback = 'Zayıf';
        strengthBar.style.background = '#ffc107';
    } else if (strength <= 75) {
        feedback = 'Orta';
        strengthBar.style.background = '#fd7e14';
    } else {
        feedback = 'Güçlü';
        strengthBar.style.background = '#28a745';
    }

    strengthText.textContent = feedback;
}

// Password Match Checker
function checkPasswordMatch() {
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const confirmInput = document.getElementById('register-confirm-password');
    const wrapper = confirmInput.parentElement;

    if (confirmPassword && password !== confirmPassword) {
        wrapper.classList.add('error');
        showError(confirmInput, 'Şifreler eşleşmiyor');
    } else {
        wrapper.classList.remove('error');
        hideError(confirmInput);
    }
}

// Handle Login
function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;

    // Basic validation
    if (!validateEmail(email)) {
        showError(document.getElementById('login-email'), 'Geçerli bir e-posta adresi girin');
        return;
    }

    if (password.length < 6) {
        showError(document.getElementById('login-password'), 'Şifre en az 6 karakter olmalıdır');
        return;
    }

    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Giriş yapılıyor...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Check credentials - implement real authentication here
        // For now, reject all login attempts until proper auth is implemented
        showError(document.getElementById('login-password'), 'Kimlik doğrulama sistemi henüz aktif değil');
    }, 1500);
}

// Handle Register
function handleRegister(e) {
    e.preventDefault();

    const firstName = document.getElementById('register-firstname').value;
    const lastName = document.getElementById('register-lastname').value;
    const email = document.getElementById('register-email').value;
    const phone = document.getElementById('register-phone').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const acceptTerms = document.getElementById('accept-terms').checked;

    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Hesap oluşturuluyor...';
    submitBtn.disabled = true;

    // Basic validation
    if (!firstName.trim() || !lastName.trim()) {
        showError(document.getElementById('register-firstname'), 'Ad ve soyad boş olamaz');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        return;
    }

    if (!validateEmail(email)) {
        showError(document.getElementById('register-email'), 'Geçerli bir e-posta adresi girin');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        return;
    }

    if (password.length < 6) {
        showError(document.getElementById('register-password'), 'Şifre en az 6 karakter olmalıdır');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        return;
    }

    if (password !== confirmPassword) {
        showError(document.getElementById('register-confirm-password'), 'Şifreler eşleşmiyor');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        return;
    }

    if (!acceptTerms) {
        showError(document.getElementById('accept-terms'), 'Kullanım şartlarını kabul etmelisiniz');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        return;
    }

    // Save user data to localStorage for admin panel
    const userData = {
        id: Date.now().toString(),
        fullName: firstName.trim() + ' ' + lastName.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        plan: 'Basic',
        status: 'Aktif',
        registrationDate: new Date().toLocaleDateString('tr-TR'),
        createdAt: new Date().toISOString(),
        password: password // In real app, this should be hashed
    };

    // Get existing users and add new user
    const existingUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');

    // Check if user already exists
    const userExists = existingUsers.find(user => user.email && user.email.toLowerCase() === email.trim().toLowerCase());
    if (userExists) {
        showError(document.getElementById('register-email'), 'Bu e-posta adresi zaten kayıtlı');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        return;
    }

    existingUsers.push(userData);
    localStorage.setItem('trustreviewz-users', JSON.stringify(existingUsers));

    // Also save to registered-users for backward compatibility
    const registeredUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
    const userExistsInRegistered = registeredUsers.find(user => user.email && user.email.toLowerCase() === email.trim().toLowerCase());
    if (!userExistsInRegistered) {
        registeredUsers.push(userData);
        localStorage.setItem('registered-users', JSON.stringify(registeredUsers));
    }

    // Admin panel senkronizasyonu için sinyal gönder
    localStorage.setItem('admin-user-sync', JSON.stringify({
        action: 'user-registered',
        userData: userData,
        timestamp: new Date().toISOString()
    }));

    // Custom event dispatch for same-tab communication
    const userRegisteredEvent = new CustomEvent('userRegistered', {
        detail: userData
    });
    document.dispatchEvent(userRegisteredEvent);

    // Force a storage event for same-tab updates
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'trustreviewz-users',
        newValue: JSON.stringify(existingUsers),
        storageArea: localStorage
    }));

    console.log('✅ Yeni kullanıcı kaydedildi:', userData);
    console.log('📊 Toplam kullanıcı sayısı:', existingUsers.length);

    // Simulate API call
    setTimeout(() => {
        // Reset button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Kullanıcı giriş bilgilerini kaydet
        localStorage.setItem('user-logged-in', 'true');
        localStorage.setItem('current-user', JSON.stringify(userData));

        showSuccessMessage();
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
    }, 2000);
}

// Show Success Message
function showSuccessMessage() {
    const successOverlay = document.getElementById('success-message');
    successOverlay.classList.add('active');
}

// Validation Functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    return re.test(phone);
}

// Error Handling
function showError(input, message) {
    const wrapper = input.parentElement;
    wrapper.classList.add('error');

    // Remove existing error message
    const existingError = wrapper.parentElement.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message show';
    errorDiv.textContent = message;
    wrapper.parentElement.appendChild(errorDiv);
}

function hideError(input) {
    const wrapper = input.parentElement;
    wrapper.classList.remove('error');

    const errorMessage = wrapper.parentElement.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
}

// Social Login Functions
document.addEventListener('DOMContentLoaded', function() {
    const googleBtns = document.querySelectorAll('.btn-social.google');
    const facebookBtns = document.querySelectorAll('.btn-social.facebook');

    googleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            alert('Google ile giriş özelliği yakında aktif olacak!');
        });
    });

    facebookBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            alert('Facebook ile giriş özelliği yakında aktif olacak!');
        });
    });
});

// Password toggle function
function togglePassword(inputId) {
    const passwordInput = document.getElementById(inputId);
    const toggleBtn = passwordInput.parentElement.querySelector('.password-toggle i');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleBtn.className = 'fas fa-eye';
    }
}

// Removed demo credentials functionality

// Smooth transitions
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('input');

    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
    });
});