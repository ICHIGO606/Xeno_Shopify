require('dotenv').config();
const { sequelize } = require('../models');
const https = require('https');

async function checkProductImages() {
  try {
    console.log('🔍 Checking product images in database...');
    
    // Connect to database
    await sequelize.authenticate();
    console.log('✅ Database connected');
    
    // Query products with image URLs
    const [results] = await sequelize.query(`
      SELECT id, title, imageUrl 
      FROM Products 
      WHERE imageUrl IS NOT NULL 
      LIMIT 10
    `);
    
    console.log('\n📦 Products with image URLs:');
    console.log('='.repeat(80));
    
    if (results.length === 0) {
      console.log('❌ No products with image URLs found in database');
      return;
    }
    
    results.forEach((product, index) => {
      console.log(`${index + 1}. ${product.title}`);
      console.log(`   ID: ${product.id}`);
      console.log(`   Image URL: ${product.imageUrl}`);
      console.log('   '.repeat(20));
    });
    
    console.log('\n🔗 Testing image URL accessibility:');
    console.log('='.repeat(80));
    
    // Test a few image URLs using HTTPS
    for (const product of results.slice(0, 3)) {
      console.log(`\nTesting: ${product.title}`);
      console.log(`URL: ${product.imageUrl}`);
      
      try {
        const url = new URL(product.imageUrl);
        const options = {
          hostname: url.hostname,
          path: url.pathname + url.search,
          method: 'HEAD'
        };
        
        const response = await new Promise((resolve, reject) => {
          const req = https.request(options, (res) => {
            resolve(res);
          });
          req.on('error', reject);
          req.end();
        });
        
        console.log(`Status: ${response.statusCode} ${response.statusMessage}`);
        if (response.statusCode === 200) {
          console.log('✅ Image is accessible');
        } else {
          console.log('❌ Image is not accessible');
        }
      } catch (error) {
        console.log(`❌ Error accessing image: ${error.message}`);
      }
    }
    
  } catch (error) {
    console.error('Error checking product images:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkProductImages();