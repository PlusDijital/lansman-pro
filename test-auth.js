
const axios = require('axios');

async function testAuth() {
    const API_BASE = 'http://0.0.0.0:5000/api';
    
    console.log('🔍 Auth sistemi test ediliyor...');
    
    try {
        // Health check
        console.log('\n1. Health check...');
        const health = await axios.get(`${API_BASE}/health`);
        console.log('✅ Health:', health.data);
        
        // Test register
        console.log('\n2. Test kayıt...');
        const testUser = {
            firstName: 'Test',
            lastName: 'User',
            email: `test${Date.now()}@example.com`,
            phone: '+90 555 123 45 67',
            password: 'test123456'
        };
        
        const registerResponse = await axios.post(`${API_BASE}/auth/register`, testUser);
        console.log('✅ Kayıt başarılı:', registerResponse.data);
        
        // Test login
        console.log('\n3. Test giriş...');
        const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
            email: testUser.email,
            password: testUser.password
        });
        console.log('✅ Giriş başarılı:', loginResponse.data);
        
        console.log('\n🎉 Tüm testler başarılı!');
        
    } catch (error) {
        console.error('❌ Test hatası:', error.response?.data || error.message);
    }
}

testAuth();
