const axios = require('axios');

async function testCompanies() {
  try {
    // Login first
    const loginResponse = await axios.post('http://localhost:4000/api/auth/login', {
      email: 'admin@example.com',
      password: 'admin123'
    });
    
    const token = loginResponse.data.accessToken;
    console.log('✓ Login successful');
    
    // Get companies
    const companiesResponse = await axios.get('http://localhost:4000/api/companies', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✓ Companies retrieved:', companiesResponse.data.length);
    console.log('\nCompanies:');
    companiesResponse.data.forEach(c => {
      console.log(`  - ${c.name} (${c.sector})`);
    });
    
  } catch (error) {
    console.error('✗ Error:', error.response?.data || error.message);
  }
}

testCompanies();
