
// Test Authentication System
console.log('🧪 Auth Test System Loading...');

// Test configurations
const TEST_CONFIG = {
    API_BASE_URL: '/api',
    TEST_USERS: [
        {
            firstName: 'Test',
            lastName: 'User',
            email: 'test@revumesh.com',
            phone: '+90 555 123 4567',
            password: 'test123'
        },
        {
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@revumesh.com',
            phone: '+90 555 987 6543',
            password: 'admin123'
        }
    ]
};

// Test functions
class AuthTester {
    constructor() {
        this.results = [];
    }

    async runAllTests() {
        console.log('🚀 Starting auth tests...');
        
        await this.testRegistration();
        await this.testLogin();
        await this.testTokenValidation();
        await this.testLogout();
        
        this.displayResults();
    }

    async testRegistration() {
        try {
            console.log('📝 Testing registration...');
            const testUser = TEST_CONFIG.TEST_USERS[0];
            
            const response = await fetch(`${TEST_CONFIG.API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(testUser)
            });

            const data = await response.json();
            
            if (response.ok && data.token) {
                this.results.push({ test: 'Registration', status: 'PASS', message: 'User registered successfully' });
                localStorage.setItem('test_token', data.token);
            } else {
                this.results.push({ test: 'Registration', status: 'FAIL', message: data.error || 'Registration failed' });
            }
        } catch (error) {
            this.results.push({ test: 'Registration', status: 'ERROR', message: error.message });
        }
    }

    async testLogin() {
        try {
            console.log('🔐 Testing login...');
            const testUser = TEST_CONFIG.TEST_USERS[0];
            
            const response = await fetch(`${TEST_CONFIG.API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: testUser.email,
                    password: testUser.password
                })
            });

            const data = await response.json();
            
            if (response.ok && data.token) {
                this.results.push({ test: 'Login', status: 'PASS', message: 'User logged in successfully' });
                localStorage.setItem('test_token', data.token);
            } else {
                this.results.push({ test: 'Login', status: 'FAIL', message: data.error || 'Login failed' });
            }
        } catch (error) {
            this.results.push({ test: 'Login', status: 'ERROR', message: error.message });
        }
    }

    async testTokenValidation() {
        try {
            console.log('🔍 Testing token validation...');
            const token = localStorage.getItem('test_token');
            
            if (!token) {
                this.results.push({ test: 'Token Validation', status: 'SKIP', message: 'No token available' });
                return;
            }

            const response = await fetch(`${TEST_CONFIG.API_BASE_URL}/users/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();
            
            if (response.ok && data.user) {
                this.results.push({ test: 'Token Validation', status: 'PASS', message: 'Token validated successfully' });
            } else {
                this.results.push({ test: 'Token Validation', status: 'FAIL', message: data.error || 'Token validation failed' });
            }
        } catch (error) {
            this.results.push({ test: 'Token Validation', status: 'ERROR', message: error.message });
        }
    }

    async testLogout() {
        try {
            console.log('🚪 Testing logout...');
            localStorage.removeItem('test_token');
            localStorage.removeItem('trustreviewz_token');
            localStorage.removeItem('trustreviewz_user');
            
            this.results.push({ test: 'Logout', status: 'PASS', message: 'Logout completed successfully' });
        } catch (error) {
            this.results.push({ test: 'Logout', status: 'ERROR', message: error.message });
        }
    }

    displayResults() {
        console.log('📊 Test Results:');
        console.table(this.results);
        
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const total = this.results.length;
        
        console.log(`✅ Tests completed: ${passed}/${total} passed`);
    }
}

// Auto-run tests if in test mode
if (window.location.search.includes('test=auth')) {
    const tester = new AuthTester();
    tester.runAllTests();
}

// Export for manual testing
window.AuthTester = AuthTester;
