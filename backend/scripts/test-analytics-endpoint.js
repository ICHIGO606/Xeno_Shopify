const axios = require('axios');
require('dotenv').config();

async function testAnalyticsEndpoint() {
  try {
    console.log('🔍 Testing analytics endpoint...');
    
    // Get auth token first
    const authResponse = await axios.post('http://localhost:8080/api/auth/login', {
      email: 'admin@example.com',
      password: 'admin123'
    });
    
    const token = authResponse.data.token;
    console.log('✅ Authentication successful');
    console.log('Token:', token.substring(0, 20) + '...');
    
    // Test analytics summary endpoint
    const analyticsResponse = await axios.get('http://localhost:8080/api/analytics/summary', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-auth-token': token
      }
    });
    
    console.log('\n📊 Analytics Summary Response:');
    console.log(JSON.stringify(analyticsResponse.data, null, 2));
    
    // Check if we get user info from the token
    const userInfoResponse = await axios.get('http://localhost:8080/api/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'x-auth-token': token
      }
    });
    
    console.log('\n👤 User Info:');
    console.log(JSON.stringify(userInfoResponse.data, null, 2));
    
  } catch (error) {
    console.error('❌ Error testing analytics endpoint:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testAnalyticsEndpoint();