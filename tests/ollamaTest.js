const axios = require('axios');

const OLLAMA_URL = "http://localhost:11434/api/generate";

async function testOllama() {
  console.log('========================================');
  console.log('🔍 Testing Ollama Connection...');
  console.log('========================================\n');

  // Test 1: Check if Ollama is running
  console.log('Test 1: Checking if Ollama is running on port 11434...');
  try {
    const healthCheck = await axios.get('http://localhost:11434/api/tags', { timeout: 5000 });
    console.log('✅ Ollama is running!');
    console.log('📦 Available models:', healthCheck.data.models.map(m => m.name).join(', '));
    
    const hasMistral = healthCheck.data.models.some(m => m.name.includes('mistral'));
    if (!hasMistral) {
      console.log('\n⚠️  WARNING: Mistral model not found!');
      console.log('   Download it with: ollama pull mistral\n');
      return;
    }
    console.log('✅ Mistral model is installed!\n');
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.log('❌ ERROR: Cannot connect to Ollama!');
      console.log('\n📝 Solutions:');
      console.log('   1. Start Ollama: ollama serve');
      console.log('   2. Keep the terminal window open');
      console.log('   3. Try again\n');
    } else {
      console.log('❌ ERROR:', error.message, '\n');
    }
    return;
  }

  // Test 2: Simple generation test
  console.log('Test 2: Testing Mistral model with simple prompt...');
  console.log('⏳ This may take 30-60 seconds on first run (loading model into memory)...\n');
  
  const startTime = Date.now();
  
  try {
    const response = await axios.post(
      OLLAMA_URL,
      {
        model: 'mistral',
        prompt: 'Say "Hello from Mistral!" in one short sentence.',
        stream: false,
        options: {
          temperature: 0.3,
          num_predict: 50
        }
      },
      {
        timeout: 60000 // 60 seconds
      }
    );

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log('✅ SUCCESS! Model responded in', duration, 'seconds');
    console.log('📝 Response:', response.data.response.trim());
    console.log('\n========================================');
    console.log('✅ Ollama is working correctly!');
    console.log('========================================\n');
    
    if (duration > 30) {
      console.log('💡 TIP: First request is slow. Subsequent requests will be faster (5-15s)');
      console.log('💡 TIP: Consider adding a warm-up call on server startup\n');
    }
    
  } catch (error) {
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log('❌ ERROR after', duration, 'seconds:', error.message);
    
    if (error.code === 'ETIMEDOUT') {
      console.log('\n⚠️  Request timed out!');
      console.log('📝 Possible causes:');
      console.log('   1. Computer is too slow (need more RAM/CPU)');
      console.log('   2. Model is still loading (try again in 1 minute)');
      console.log('   3. Model is too large for your hardware');
      console.log('\n💡 Solutions:');
      console.log('   1. Wait and try again (model might still be loading)');
      console.log('   2. Use a smaller model: ollama pull phi3');
      console.log('   3. Close other applications to free up RAM\n');
    } else {
      console.log('\n📝 Error details:', error.response?.data || 'No additional info');
    }
    
    console.log('\n========================================');
    console.log('❌ Ollama test failed!');
    console.log('========================================\n');
  }
}

// Test 3: Test with financial prompt
async function testFinancialPrompt() {
  console.log('\n========================================');
  console.log('🔍 Testing Financial Analysis Prompt...');
  console.log('========================================\n');

  const financialPrompt = `Analyze this financial data and respond with ONLY a JSON object:

Income: ₹50000
Expenses: ₹30000
Savings: ₹20000

Return ONLY this JSON:
{
  "summary": {
    "totalIncome": 50000,
    "totalExpense": 30000,
    "netSavings": 20000,
    "savingsRate": 40
  },
  "insights": [
    {
      "type": "success",
      "category": "Savings",
      "message": "Your savings analysis"
    }
  ],
  "recommendations": [
    {
      "priority": "high",
      "title": "Your recommendation",
      "description": "Details here"
    }
  ],
  "spendingPatterns": {
    "topExpenseCategory": "bills",
    "categoryBreakdown": {"bills": 50, "food": 30, "other": 20}
  }
}`;

  console.log('⏳ Sending financial analysis prompt...\n');
  const startTime = Date.now();

  try {
    const response = await axios.post(
      OLLAMA_URL,
      {
        model: 'mistral',
        prompt: financialPrompt,
        stream: false,
        options: {
          temperature: 0.3,
          num_predict: 1000
        }
      },
      {
        timeout: 90000
      }
    );

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log('✅ Received response in', duration, 'seconds');
    console.log('\n📝 Raw response:');
    console.log(response.data.response.substring(0, 500));
    
    // Try to parse JSON
    let cleanText = response.data.response.trim()
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();
    
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanText = jsonMatch[0];
    }
    
    try {
      const parsed = JSON.parse(cleanText);
      console.log('\n✅ Successfully parsed JSON!');
      console.log('✅ Has summary:', !!parsed.summary);
      console.log('✅ Has insights:', !!parsed.insights);
      console.log('✅ Has recommendations:', !!parsed.recommendations);
      console.log('\n========================================');
      console.log('✅ Financial prompt test PASSED!');
      console.log('========================================\n');
    } catch (parseError) {
      console.log('\n⚠️  JSON parsing failed!');
      console.log('   The model returned text but not valid JSON');
      console.log('   This is a prompt engineering issue, not an Ollama issue\n');
      console.log('========================================');
      console.log('⚠️  Financial prompt test PARTIAL SUCCESS');
      console.log('   (Ollama works, but response format needs work)');
      console.log('========================================\n');
    }
    
  } catch (error) {
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log('❌ ERROR after', duration, 'seconds:', error.message, '\n');
  }
}

// Run all tests
(async () => {
  await testOllama();
  
  // Only run financial test if basic test passed
  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  readline.question('Run financial prompt test? (y/n): ', async (answer) => {
    if (answer.toLowerCase() === 'y') {
      await testFinancialPrompt();
    }
    readline.close();
    process.exit(0);
  });
})();