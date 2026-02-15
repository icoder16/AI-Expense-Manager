const axios = require("axios");

const OLLAMA_URL = "http://localhost:11434/api/generate";

let isModelWarmedUp = false;

// Warm up the model on first use
const warmUpModel = async () => {
  if (isModelWarmedUp) {
    console.log('ℹ️  Model already warmed up, skipping...');
    return;
  }

  try {
    console.log('🔥 Warming up AI model (this takes 30-60 seconds on first load)...');
    const startTime = Date.now();
    
    await axios.post(
      OLLAMA_URL,
      {
        model: "mistral",
        prompt: "Hello",
        stream: false,
        options: {
          num_predict: 10
        }
      },
      {
        timeout: 120000 // 2 minutes for first load
      }
    );
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ AI model warmed up successfully in ${duration} seconds`);
    isModelWarmedUp = true;
  } catch (error) {
    console.error('⚠️  Model warm-up failed:', error.message);
    // Mark as warmed up anyway to prevent repeated attempts
    isModelWarmedUp = true;
  }
};

const generateFinancialInsights = async (transactions) => {
  try {
    // Validate input
    if (!transactions || transactions.length === 0) {
      throw new Error("No transactions provided");
    }

    console.log(`📊 Processing ${transactions.length} transactions for AI analysis...`);

    // Prepare data first (so fallback can use it if needed)
    const transactionSummary = prepareTransactionData(transactions);

    // Warm up model if this is the first request
    if (!isModelWarmedUp) {
      console.log('🔥 First AI request detected, warming up model...');
      try {
        await warmUpModel();
      } catch (warmupError) {
        console.log('⚠️  Warm-up failed, will try main request anyway');
      }
    }

    const savingsRate = transactionSummary.totalIncome > 0 
      ? ((transactionSummary.netSavings / transactionSummary.totalIncome) * 100).toFixed(1) 
      : 0;

    const categoryBreakdown = Object.fromEntries(
      Object.entries(transactionSummary.categoryExpenses).map(([cat, amt]) => [
        cat,
        transactionSummary.totalExpense > 0 
          ? parseFloat(((amt / transactionSummary.totalExpense) * 100).toFixed(1))
          : 0
      ])
    );

    const topExpenseCategory = Object.keys(transactionSummary.categoryExpenses).sort((a, b) => 
      transactionSummary.categoryExpenses[b] - transactionSummary.categoryExpenses[a])[0] || 'N/A';

    const prompt = `You are an expert personal financial advisor with deep knowledge of behavioral finance, budgeting strategies, and wealth management. Analyze the following financial data and provide actionable, personalized insights.

FINANCIAL DATA:
Total Monthly Income: ₹${transactionSummary.totalIncome}
Total Monthly Expenses: ₹${transactionSummary.totalExpense}
Net Savings: ₹${transactionSummary.netSavings}
Savings Rate: ${savingsRate}%
Number of Income Transactions: ${transactionSummary.transactionCount.income}
Number of Expense Transactions: ${transactionSummary.transactionCount.expense}

EXPENSE BREAKDOWN BY CATEGORY:
${Object.entries(transactionSummary.categoryExpenses)
  .sort((a, b) => b[1] - a[1])
  .map(([cat, amt]) => `- ${cat}: ₹${amt} (${categoryBreakdown[cat]}%)`)
  .join('\n')}

INCOME BREAKDOWN BY CATEGORY:
${Object.entries(transactionSummary.categoryIncome)
  .map(([cat, amt]) => `- ${cat}: ₹${amt}`)
  .join('\n')}

RECENT TRANSACTIONS (Last 5):
${transactionSummary.recentTransactions.map(t => 
  `- ${t.date}: ${t.type} | ${t.category} | ₹${t.amount} | ${t.description}`
).join('\n')}

ANALYSIS REQUIREMENTS:
1. Provide 3-5 SPECIFIC insights about spending patterns, habits, or concerning trends
2. Identify hidden patterns (e.g., frequent small expenses, weekend spending, category imbalances)
3. Compare against standard financial benchmarks (50/30/20 rule, category-wise ideal percentages)
4. Give 2-4 actionable recommendations with concrete steps and expected outcomes
5. Consider the Indian context (₹ currency, typical expense categories)

RESPONSE FORMAT - Return ONLY valid JSON, no markdown, no explanations:
{
  "summary": {
    "totalIncome": ${transactionSummary.totalIncome},
    "totalExpense": ${transactionSummary.totalExpense},
    "netSavings": ${transactionSummary.netSavings},
    "savingsRate": ${savingsRate}
  },
  "insights": [
    {
      "type": "success|warning|info",
      "category": "Savings|Spending|Income|Habits",
      "message": "Specific, actionable insight with numbers"
    }
  ],
  "recommendations": [
    {
      "priority": "high|medium|low",
      "title": "Clear action-oriented title",
      "description": "Detailed 2-3 sentence recommendation with specific steps and expected impact"
    }
  ],
  "spendingPatterns": {
    "topExpenseCategory": "${topExpenseCategory}",
    "categoryBreakdown": ${JSON.stringify(categoryBreakdown)}
  }
}

CRITICAL: Return ONLY the JSON object. No introductory text, no markdown formatting, no explanations.`;

    console.log("📤 Sending financial analysis request to AI model...");
    const startTime = Date.now();

    let response;
    try {
      response = await axios.post(
        OLLAMA_URL,
        {
          model: "mistral",
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 2000
          }
        },
        {
          timeout: 120000
        }
      );

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`✅ Received AI response in ${duration} seconds`);

    } catch (aiError) {
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      
      if (aiError.code === 'ETIMEDOUT') {
        console.log(`⏱️  AI request timed out after ${duration} seconds`);
        console.log('📊 Using intelligent fallback insights instead...');
        return getFallbackInsights(transactionSummary);
      }
      
      if (aiError.code === 'ECONNREFUSED') {
        console.log('❌ Cannot connect to Ollama');
        console.log('📊 Using fallback insights...');
        return getFallbackInsights(transactionSummary);
      }
      
      // Any other error, use fallback
      console.log(`⚠️  AI error: ${aiError.message}`);
      console.log('📊 Using fallback insights...');
      return getFallbackInsights(transactionSummary);
    }

    if (!response.data || !response.data.response) {
      console.error("Invalid response structure from AI");
      return getFallbackInsights(transactionSummary);
    }

    const text = response.data.response.trim();

    // Clean markdown and extra text
    let cleanText = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    // Try to extract JSON object
    const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleanText = jsonMatch[0];
    }

    // Parse JSON
    let insights;
    try {
      insights = JSON.parse(cleanText);
      console.log("✅ Successfully parsed AI insights");
    } catch (parseError) {
      console.error("⚠️  JSON Parse Error:", parseError.message);
      console.log("📊 Using fallback insights...");
      return getFallbackInsights(transactionSummary);
    }

    // Validate structure
    if (!insights.summary || !insights.insights || !insights.recommendations || !insights.spendingPatterns) {
      console.warn("⚠️  Incomplete AI response structure");
      return getFallbackInsights(transactionSummary);
    }

    console.log("✅ AI insights generated successfully");
    return insights;

  } catch (error) {
    console.error("💥 Unexpected error in generateFinancialInsights:", error.message);
    
    // ALWAYS return fallback, never throw
    try {
      const transactionSummary = prepareTransactionData(transactions);
      return getFallbackInsights(transactionSummary);
    } catch (fallbackError) {
      throw new Error("Failed to generate insights: " + error.message);
    }
  }
};

// Enhanced fallback function with detailed insights
const getFallbackInsights = (data) => {
  console.log('🤖 Generating fallback insights (rule-based analysis)...');
  
  const savingsRate = data.totalIncome > 0 
    ? ((data.netSavings / data.totalIncome) * 100).toFixed(1)
    : 0;

  const topCategory = Object.keys(data.categoryExpenses).sort((a, b) => 
    data.categoryExpenses[b] - data.categoryExpenses[a])[0] || 'N/A';

  const categoryBreakdown = Object.fromEntries(
    Object.entries(data.categoryExpenses).map(([cat, amt]) => [
      cat,
      data.totalExpense > 0 
        ? parseFloat(((amt / data.totalExpense) * 100).toFixed(1))
        : 0
    ])
  );

  const insights = [];
  
  // Savings Rate Analysis
  if (savingsRate > 30) {
    insights.push({
      type: "success",
      category: "Savings",
      message: `Outstanding! You're saving ${savingsRate}% of your income, well above the recommended 20%. You're on track for strong financial health and wealth building.`
    });
  } else if (savingsRate > 20) {
    insights.push({
      type: "success",
      category: "Savings",
      message: `Good job! Your ${savingsRate}% savings rate meets the standard 20% benchmark. Consider increasing it gradually to accelerate wealth building.`
    });
  } else if (savingsRate > 10) {
    insights.push({
      type: "warning",
      category: "Savings",
      message: `Your savings rate of ${savingsRate}% is below the recommended 20%. Try to identify areas where you can cut back on discretionary spending.`
    });
  } else if (savingsRate > 0) {
    insights.push({
      type: "warning",
      category: "Savings",
      message: `Critical: Your savings rate is only ${savingsRate}%. You're at risk of financial instability. Immediate action needed to reduce expenses.`
    });
  } else {
    insights.push({
      type: "warning",
      category: "Savings",
      message: "Alert: Your expenses exceed your income. This is unsustainable and requires immediate attention to avoid debt accumulation."
    });
  }

  // Category Concentration Analysis
  if (topCategory !== 'N/A') {
    const topCategoryPercent = categoryBreakdown[topCategory];
    
    if (topCategoryPercent > 50) {
      insights.push({
        type: "warning",
        category: "Spending",
        message: `${topCategory} dominates your budget at ${topCategoryPercent}% of expenses (₹${data.categoryExpenses[topCategory].toLocaleString()}). This concentration creates financial vulnerability if circumstances change.`
      });
    } else if (topCategoryPercent > 30) {
      insights.push({
        type: "info",
        category: "Spending",
        message: `${topCategory} is your largest expense at ${topCategoryPercent}% (₹${data.categoryExpenses[topCategory].toLocaleString()}). Review if this aligns with your priorities and if there's optimization potential.`
      });
    } else {
      insights.push({
        type: "success",
        category: "Spending",
        message: `Your expenses are well-diversified with ${topCategory} at ${topCategoryPercent}%. This balanced approach provides financial flexibility.`
      });
    }
  }

  // Transaction Frequency Analysis
  if (data.transactionCount.expense > 50) {
    const avgExpenseAmount = data.totalExpense / data.transactionCount.expense;
    insights.push({
      type: "info",
      category: "Habits",
      message: `You made ${data.transactionCount.expense} expense transactions with an average of ₹${avgExpenseAmount.toFixed(0)} each. High transaction frequency may indicate impulsive spending patterns worth monitoring.`
    });
  }

  // Specific Category Insights
  if (data.categoryExpenses['food'] && categoryBreakdown['food'] > 15) {
    insights.push({
      type: "info",
      category: "Spending",
      message: `Food expenses at ${categoryBreakdown['food']}% (₹${data.categoryExpenses['food'].toLocaleString()}) suggest frequent dining out or premium shopping. Meal planning could reduce this by 20-30%.`
    });
  }

  if (data.categoryExpenses['bills'] && categoryBreakdown['bills'] > 40) {
    insights.push({
      type: "warning",
      category: "Spending",
      message: `Bills at ${categoryBreakdown['bills']}% are unusually high. Review subscriptions, utilities, and recurring payments for optimization opportunities.`
    });
  }

  const recommendations = [];
  
  // Savings-focused recommendations
  if (savingsRate < 20) {
    const targetSavings = data.totalIncome * 0.20;
    const additionalSavingsNeeded = targetSavings - data.netSavings;
    
    recommendations.push({
      priority: "high",
      title: "Achieve 20% Savings Rate",
      description: `You need to save an additional ₹${additionalSavingsNeeded.toFixed(0)} per month to reach the recommended 20% savings rate. Start by automating transfers of ₹${(additionalSavingsNeeded/4).toFixed(0)} weekly to a separate savings account. Review your top 3 expense categories for potential cuts.`
    });
  }

  // Category-specific recommendations
  if (topCategory !== 'N/A' && categoryBreakdown[topCategory] > 40) {
    recommendations.push({
      priority: "high",
      title: `Optimize ${topCategory} Spending`,
      description: `${topCategory} consumes ${categoryBreakdown[topCategory]}% of your budget (₹${data.categoryExpenses[topCategory].toLocaleString()}). Set a 10% reduction target (₹${(data.categoryExpenses[topCategory] * 0.1).toFixed(0)}) for next month. Track daily expenses in this category to identify waste.`
    });
  }

  // Emergency fund recommendation
  const monthlyExpenses = data.totalExpense;
  const emergencyFundTarget = monthlyExpenses * 6;
  recommendations.push({
    priority: savingsRate < 10 ? "medium" : "low",
    title: "Build Emergency Fund",
    description: `Target an emergency fund of ₹${emergencyFundTarget.toLocaleString()} (6 months of expenses). Start with a ₹${(emergencyFundTarget * 0.1).toFixed(0)} initial goal and contribute ${savingsRate > 20 ? '30%' : '50%'} of any windfalls or bonuses.`
  });

  // Budgeting recommendation
  recommendations.push({
    priority: "medium",
    title: "Implement 50/30/20 Budgeting Rule",
    description: "Allocate 50% of income to needs, 30% to wants, and 20% to savings. Your current split may differ. Use category labels to distinguish needs vs wants and adjust spending to match this framework over 3 months."
  });

  // Small wins recommendation
  if (data.transactionCount.expense > 30) {
    recommendations.push({
      priority: "low",
      title: "Reduce Transaction Frequency",
      description: `With ${data.transactionCount.expense} expense transactions this period, small purchases add up. Challenge yourself to have 3 'no-spend' days per week. This could reduce expenses by 15-20% through increased mindfulness.`
    });
  }

  console.log('✅ Fallback insights generated successfully');

  return {
    summary: {
      totalIncome: data.totalIncome,
      totalExpense: data.totalExpense,
      netSavings: data.netSavings,
      savingsRate: parseFloat(savingsRate)
    },
    insights: insights.slice(0, 5),
    recommendations: recommendations.slice(0, 4),
    spendingPatterns: {
      topExpenseCategory: topCategory,
      categoryBreakdown
    }
  };
};

const prepareTransactionData = (transactions) => {
  const income = transactions.filter(t => t.type === 'income');
  const expenses = transactions.filter(t => t.type === 'expense');

  const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

  const categoryExpenses = {};
  expenses.forEach(t => {
    categoryExpenses[t.category] =
      (categoryExpenses[t.category] || 0) + t.amount;
  });

  const categoryIncome = {};
  income.forEach(t => {
    categoryIncome[t.category] =
      (categoryIncome[t.category] || 0) + t.amount;
  });

  return {
    period: {
      from: transactions[0]?.date,
      to: transactions[transactions.length - 1]?.date
    },
    totalIncome,
    totalExpense,
    netSavings: totalIncome - totalExpense,
    transactionCount: {
      income: income.length,
      expense: expenses.length
    },
    categoryExpenses,
    categoryIncome,
    recentTransactions: transactions.slice(-5).map(t => ({
      type: t.type,
      category: t.category,
      amount: t.amount,
      description: t.description,
      date: t.date
    }))
  };
};

module.exports = { generateFinancialInsights, warmUpModel };