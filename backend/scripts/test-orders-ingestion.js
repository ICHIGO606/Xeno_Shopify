require('dotenv').config();
const axios = require('axios');

async function testOrdersIngestion() {
  try {
    // First, login to get auth token
    const loginResponse = await axios.post('http://localhost:8080/api/auth/login', {
      email: 'admin@example.com',
      password: 'admin123'
    });
    
    const authToken = loginResponse.data.token;
    
    console.log('🔍 Testing orders ingestion endpoint...');
    
    // Test orders ingestion
    const response = await axios.post('http://localhost:8080/api/ingestion/orders', 
      {}, // empty body
      {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('✅ Orders ingestion result:', response.data);
    
    if (response.data.total === 0) {
      console.log('\n⚠️  No orders found in Shopify store.');
      console.log('This explains why your dashboard shows 0 orders and 0 revenue.');
      console.log('\n💡 To fix your dashboard:');
      console.log('1. Create some test orders in your Shopify store');
      console.log('2. Run the data sync manually or wait for automatic sync');
      console.log('3. Your dashboard will then show actual order data');
    }
    
  } catch (error) {
    console.error('❌ Error testing orders ingestion:', error.response?.data || error.message);
  }
}

testOrdersIngestion();