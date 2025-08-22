// Test script to verify API connection
const API_CONFIG = {
  BASE_URL: 'http://localhost:3001/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};

const API_ENDPOINTS = {
  ENGINEERING_DESIGNS: {
    BASE: '/engineering-designs',
    GET_ALL: '/engineering-designs',
    GET_BY_ID: (id) => `/engineering-designs/${id}`,
    CREATE: '/engineering-designs',
    UPDATE: (id) => `/engineering-designs/${id}`,
    DELETE: (id) => `/engineering-designs/${id}`,
  },
};

async function testAPIConnection() {
  console.log('🧪 Testing API Connection...\n');
  
  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health check...');
    const healthResponse = await fetch('http://localhost:3001/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health check response:', healthData);
    
    // Test 2: Root endpoint
    console.log('\n2️⃣ Testing root endpoint...');
    const rootResponse = await fetch('http://localhost:3001/');
    const rootData = await rootResponse.json();
    console.log('✅ Root endpoint response:', rootData);
    
    // Test 3: Test engineering designs endpoint
    console.log('\n3️⃣ Testing engineering designs endpoint...');
    const testData = {
      discipline: "507f1f77bcf86cd799439011",
      subCategory: "507f1f77bcf86cd799439012",
      calculation: "507f1f77bcf86cd799439013",
      location: "507f1f77bcf86cd799439014",
      buildingCategory: "507f1f77bcf86cd799439015",
      buildingType: "507f1f77bcf86cd799439016",
      calculationData: { test: "data" },
      factorRoomData: { test: "data" },
      panelData: { test: "data" },
      pipeData: { test: "data" },
      productData: { test: "data" },
      condenserData: { test: "data" },
      chillerData: { test: "data" },
      waterDemandData: { test: "data" },
      waterSupplyData: { test: "data" },
      drainageData: { test: "data" },
      headLossData: { test: "data" },
      systemType: "test",
      projectName: "Test Project",
      description: "Test Description"
    };
    
    const apiUrl = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ENGINEERING_DESIGNS.CREATE}`;
    console.log('Submitting to:', apiUrl);
    console.log('Test data:', JSON.stringify(testData, null, 2));
    
    const createResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });
    
    console.log('Response status:', createResponse.status);
    console.log('Response headers:', createResponse.headers);
    
    const createData = await createResponse.json();
    console.log('✅ Create response:', createData);
    
    if (createData.success) {
      console.log('🎉 Successfully created engineering design!');
      console.log('Design ID:', createData.data._id);
      
      // Test 4: Get the created design
      console.log('\n4️⃣ Testing GET endpoint...');
      const getUrl = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ENGINEERING_DESIGNS.GET_BY_ID(createData.data._id)}`;
      const getResponse = await fetch(getUrl);
      const getData = await getResponse.json();
      console.log('✅ GET response:', getData);
      
      // Test 5: Clean up - delete the test design
      console.log('\n5️⃣ Cleaning up test data...');
      const deleteUrl = `${API_CONFIG.BASE_URL}${API_ENDPOINTS.ENGINEERING_DESIGNS.DELETE(createData.data._id)}`;
      const deleteResponse = await fetch(deleteUrl, { method: 'DELETE' });
      const deleteData = await deleteResponse.json();
      console.log('✅ DELETE response:', deleteData);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.message.includes('fetch')) {
      console.error('Network error - make sure the backend server is running on port 3001');
      console.error('Run: cd Admin-Be-Latest/admin-be-New-Admin-BE-CRSR && npm start');
    }
  }
}

// Run the test
testAPIConnection();
