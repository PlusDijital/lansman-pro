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

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = {
                email: document.getElementById('login-email').value,
                password: document.getElementById('login-password').value
            };
            handleLogin(formData);
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = {
                firstName: document.getElementById('register-firstname').value.trim(),
                lastName: document.getElementById('register-lastname').value.trim(),
                email: document.getElementById('register-email').value.trim(),
                phone: document.getElementById('register-phone').value.trim(),
                password: document.getElementById('register-password').value,
                confirmPassword: document.getElementById('register-confirm-password').value,
                acceptTerms: document.getElementById('accept-terms').checked
            };

            // Form validasyonu
            if (!validateRegisterForm(formData)) {
                return;
            }

            handleRegister(formData);
        });
    }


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

// API Base URL - Backend server ile uyumlu URL
const API_BASE_URL = 'http://0.0.0.0:5000/api';
const API_BASE_URL = window.location.protocol + '//' + window.location.hostname + ':5000/api';

// Auth state management
let isLoggedIn = false;
let currentUser = null;
let authToken = null;

// Initialize auth state
function initializeAuth() {
    const userData = localStorage.getItem('trustreviewz-user');
    const token = localStorage.getItem('trustreviewz-token');
    const adminData = localStorage.getItem('admin-logged-in');

    if (userData && token) {
        currentUser = JSON.parse(userData);
        authToken = token;
        isLoggedIn = true;
    }

    if (adminData === 'true') {
        window.location.href = 'admin.html';
    }
}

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
async function handleLogin(formData) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: formData.email,
                password: formData.password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Giriş başarısız');
        }

        // Save user data and token
        currentUser = data.user;
        authToken = data.token;
        isLoggedIn = true;

        localStorage.setItem('trustreviewz-user', JSON.stringify(data.user));
        localStorage.setItem('trustreviewz-token', data.token);

        showMessage('Giriş başarılı! Yönlendiriliyorsunuz...', 'success');

        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);

    } catch (error) {
        console.error('Login error:', error);
        showMessage(error.message || 'Giriş sırasında bir hata oluştu!', 'error');
    }
}

// Form Validation
function validateRegisterForm(formData) {
    let isValid = true;

    // Clear previous errors
    document.querySelectorAll('.error-message').forEach(err => err.remove());
    document.querySelectorAll('.input-wrapper').forEach(wrapper => wrapper.classList.remove('error'));

    // Validate first name
    if (!formData.firstName) {
        showError(document.getElementById('register-firstname'), 'Ad alanı zorunludur');
        isValid = false;
    }

    // Validate last name
    if (!formData.lastName) {
        showError(document.getElementById('register-lastname'), 'Soyad alanı zorunludur');
        isValid = false;
    }

    // Validate email
    if (!formData.email) {
        showError(document.getElementById('register-email'), 'E-posta alanı zorunludur');
        isValid = false;
    } else if (!validateEmail(formData.email)) {
        showError(document.getElementById('register-email'), 'Geçerli bir e-posta adresi girin');
        isValid = false;
    }

    // Validate phone
    if (!formData.phone) {
        showError(document.getElementById('register-phone'), 'Telefon numarası zorunludur');
        isValid = false;
    } else if (!validatePhone(formData.phone)) {
        showError(document.getElementById('register-phone'), 'Geçerli bir telefon numarası girin');
        isValid = false;
    }

    // Validate password
    if (!formData.password) {
        showError(document.getElementById('register-password'), 'Şifre alanı zorunludur');
        isValid = false;
    } else if (formData.password.length < 8) {
        showError(document.getElementById('register-password'), 'Şifre en az 8 karakter olmalıdır');
        isValid = false;
    }

    // Validate password confirmation
    if (!formData.confirmPassword) {
        showError(document.getElementById('register-confirm-password'), 'Şifre tekrarı zorunludur');
        isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
        showError(document.getElementById('register-confirm-password'), 'Şifreler eşleşmiyor');
        isValid = false;
    }

    // Validate terms acceptance
    if (!formData.acceptTerms) {
        showMessage('Kullanım şartlarını kabul etmeniz gerekiyor!', 'error');
        isValid = false;
    }

    return isValid;
}

// Handle Register
async function handleRegister(formData) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                password: formData.password
            })
        });

        let data;
        try {
            data = await response.json();
        } catch (e) {
            throw new Error(`Server yanıt vermiyor (${response.status})`);
        }

        if (!response.ok) {
            throw new Error(data.error || `Kayıt başarısız (${response.status})`);
        }

        // Save user data and token
        localStorage.setItem('trustreviewz-token', data.token);
        localStorage.setItem('user-data', JSON.stringify(data.user));

        // Show success message
        showMessage('Hesabınız başarıyla oluşturuldu! 🎉', 'success');

        console.log('✅ Kayıt başarılı:', data.user);

        // Store in registered users for admin sync
        const registeredUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
        const newUser = {
            ...data.user,
            fullName: `${data.user.first_name} ${data.user.last_name}`,
            firstName: data.user.first_name,
            lastName: data.user.last_name,
            registrationDate: new Date().toLocaleDateString('tr-TR'),
            createdAt: new Date().toISOString(),
            plan: 'Basic',
            status: 'Aktif'
        };
        registeredUsers.push(newUser);
        localStorage.setItem('registered-users', JSON.stringify(registeredUsers));

        // Admin panel senkronizasyonu için sinyal gönder
        localStorage.setItem('admin-user-sync', JSON.stringify({
            action: 'user-registered',
            timestamp: new Date().toISOString(),
            user: newUser
        }));

        // Custom event fire et
        document.dispatchEvent(new CustomEvent('userRegistered', {
            detail: newUser
        }));

        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);

    } catch (error) {
        console.error('Register error:', error);
        showMessage(error.message || 'Kayıt sırasında bir hata oluştu!', 'error');
    }
}

// Show Success Message
function showMessage(message, type = 'info') {
    let messageContainer = document.getElementById('auth-message-container');

    // Create message container if it doesn't exist
    if (!messageContainer) {
        messageContainer = document.createElement('div');
        messageContainer.id = 'auth-message-container';
        messageContainer.style.position = 'fixed';
        messageContainer.style.top = '20px';
        messageContainer.style.right = '20px';
        messageContainer.style.zIndex = '10000';
        document.body.appendChild(messageContainer);
    }

    const messageElement = document.createElement('div');
    messageElement.className = `auth-message ${type}`;
    messageElement.textContent = message;

    // Clear previous messages
    messageContainer.innerHTML = '';
    messageContainer.appendChild(messageElement);

    // Auto-hide message after a few seconds
    setTimeout(() => {
        messageElement.remove();
    }, 5000);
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

// Initialize authentication on page load
document.addEventListener('DOMContentLoaded', initializeAuth);