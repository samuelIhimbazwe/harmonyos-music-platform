// Quick test script to verify backend API endpoints
// Run from frontend directory: node test-api.js

async function testApi() {
  console.log('🧪 Testing HarmonyOS Backend API\n');

  // Test 1: Health check
  console.log('Test 1: Health Check');
  try {
    const res = await fetch('http://localhost:4000/health');
    const data = await res.json();
    console.log('✅ Health:', data);
  } catch (err) {
    console.log('❌ Error:', err.message);
  }

  // Test 2: Login with demo account
  console.log('\nTest 2: Login (demo artist)');
  try {
    const res = await fetch('http://localhost:4000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'luna@harmonyos.com', password: 'password123' })
    });
    const data = await res.json();
    if (res.ok) {
      console.log('✅ Login successful');
      console.log('   User:', data.user.email, '-', data.user.role);
      console.log('   Token:', data.token.substring(0, 20) + '...');
    } else {
      console.log('❌ Login failed:', data.error);
    }
  } catch (err) {
    console.log('❌ Error:', err.message);
  }

  // Test 3: Forgot password
  console.log('\nTest 3: Forgot Password');
  try {
    const res = await fetch('http://localhost:4000/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'luna@harmonyos.com' })
    });
    const data = await res.json();
    if (res.ok) {
      console.log('✅ Forgot password request successful');
      if (data.resetToken) {
        console.log('   Reset token (dev mode):', data.resetToken.substring(0, 20) + '...');
      } else {
        console.log('   Token sent via email (prod mode)');
      }
    } else {
      console.log('❌ Forgot password failed:', data.error);
    }
  } catch (err) {
    console.log('❌ Error:', err.message);
  }

  // Test 4: Signup
  console.log('\nTest 4: Signup');
  try {
    const res = await fetch('http://localhost:4000/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `testuser${Date.now()}@test.com`,
        password: 'testpass123',
        name: 'Test User',
        role: 'ARTIST'
      })
    });
    const data = await res.json();
    if (res.ok) {
      console.log('✅ Signup successful');
      console.log('   User:', data.user.email);
    } else {
      console.log('❌ Signup failed:', data.error);
    }
  } catch (err) {
    console.log('❌ Error:', err.message);
  }

  console.log('\n✨ API tests complete!');
}

testApi();
