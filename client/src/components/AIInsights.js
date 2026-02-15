import '../styles/aiInsights.css';
import { Progress } from 'antd';

const AIInsights = ({ insights, transactionList }) => {

  const allTransactions = transactionList || [];
  
  const categories = ['salary', 'tip', 'project', 'food', 'movie', 'bills', 'medical', 'fee', 'tax'];
  const totalTransactions = allTransactions.length;

  // Calculate analytics data
  const totalIncomeTransactions = allTransactions.filter(transaction => transaction.type === 'income');
  const totalExpenseTransactions = allTransactions.filter(transaction => transaction.type === 'expense');
  const totalIncomePercent = totalTransactions > 0 ? (totalIncomeTransactions.length / totalTransactions * 100) : 0;
  const totalExpensePercent = totalTransactions > 0 ? (totalExpenseTransactions.length / totalTransactions * 100) : 0;

  const totalTurnover = allTransactions.reduce((acc, transaction) => acc + transaction.amount, 0);
  const totalIncomeTurnover = totalIncomeTransactions.reduce((acc, transaction) => acc + transaction.amount, 0);
  const totalExpenseTurnover = totalExpenseTransactions.reduce((acc, transaction) => acc + transaction.amount, 0);
  const totalIncomeTurnoverPercent = totalTurnover > 0 ? (totalIncomeTurnover / totalTurnover * 100) : 0;
  const totalExpenseTurnoverPercent = totalTurnover > 0 ? (totalExpenseTurnover / totalTurnover * 100) : 0;

  // Check if we have insights data - handle both formats
  const insightsData = insights?.data || insights;
  const hasInsights = insightsData && insightsData.summary;
  const { 
    summary, 
    insights: keyInsights, 
    recommendations, 
    spendingPatterns 
  } = insightsData || {};

  const sortedCategories = spendingPatterns?.categoryBreakdown 
    ? Object.entries(spendingPatterns.categoryBreakdown).sort((a, b) => b[1] - a[1])
    : [];

  // Debug log
  if (sortedCategories.length > 0) {
    console.log('Spending Breakdown Data:', sortedCategories);
  }

  const getInsightIcon = (type) => {
    switch (type) {
      case 'success':
        return '✓';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '●';
    }
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      high: '🔥',
      medium: '⭐',
      low: '💡'
    };
    return badges[priority] || '●';
  };

  // Show message if no transactions
  if (totalTransactions === 0) {
    return (
      <div className="analytics-container">
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h2 className="empty-title">No transactions yet</h2>
          <p className="empty-description">Start adding transactions to see your financial insights and analytics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-container">
      {/* Hero Section with Summary */}
      {hasInsights && summary && (
        <div className="analytics-hero">
          <div className="hero-content">
            <h1 className="hero-title">AI Financial Analytics</h1>
            <p className="hero-subtitle">Your money story at a glance</p>
          </div>
          
          <div className="hero-stats">
            <div className="hero-stat savings-positive">
              <div className="stat-label">Savings Rate</div>
              <div className="stat-value">{summary.savingsRate}%</div>
              <div className="stat-bar">
                <div 
                  className="stat-fill" 
                  style={{ width: `${Math.min(summary.savingsRate, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {hasInsights && summary && (
        <div className="summary-grid">
          <div className="summary-card income-card">
            <div className="card-icon">↗</div>
            <div className="card-content">
              <div className="card-label">Total Income</div>
              <div className="card-value">₹{summary.totalIncome.toLocaleString()}</div>
            </div>
            <div className="card-decoration income-decoration"></div>
          </div>

          <div className="summary-card expense-card">
            <div className="card-icon">↘</div>
            <div className="card-content">
              <div className="card-label">Total Expense</div>
              <div className="card-value">₹{summary.totalExpense.toLocaleString()}</div>
            </div>
            <div className="card-decoration expense-decoration"></div>
          </div>

          <div className="summary-card savings-card">
            <div className="card-icon">💰</div>
            <div className="card-content">
              <div className="card-label">Net Savings</div>
              <div className="card-value">₹{summary.netSavings.toLocaleString()}</div>
            </div>
            <div className="card-decoration savings-decoration"></div>
          </div>
        </div>
      )}

      {/* Key Insights - AFTER SUMMARY */}
      {keyInsights && keyInsights.length > 0 && (
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Key Insights</h2>
          </div>

          <div className="insights-grid">
            {keyInsights.map((insight, index) => (
              <div 
                key={index} 
                className={`insight-card insight-${insight.type}`}
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className="insight-icon">{getInsightIcon(insight.type)}</div>
                <div className="insight-content">
                  <div className="insight-category">{insight.category}</div>
                  <div className="insight-message">{insight.message}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Smart Recommendations - AFTER KEY INSIGHTS */}
      {recommendations && recommendations.length > 0 && (
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Smart Recommendations</h2>
          </div>

          <div className="recommendations-list">
            {recommendations.map((rec, index) => (
              <div 
                key={index} 
                className={`recommendation-card priority-${rec.priority}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="rec-header">
                  <span className="rec-badge">{getPriorityBadge(rec.priority)}</span>
                  <span className="rec-priority">{rec.priority}</span>
                </div>
                <h3 className="rec-title">{rec.title}</h3>
                <p className="rec-description">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analytics Section - Transaction Count and Turnover */}
      <div className="analytics-section">
        <div className="section-header">
          <h2 className="section-title">Transaction Overview</h2>
        </div>

        <div className="analytics-grid">
          {/* Transaction Count Card */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h5 className="analytics-card-title">Transactions: {totalTransactions}</h5>
            </div>
            <div className="analytics-card-body">
              <h5 className="text-success">Income Transactions = {totalIncomeTransactions.length}</h5>
              <h5 className="text-danger">Expense Transactions = {totalExpenseTransactions.length}</h5>
              <div className="progress-circles">
                <div className="progress-item">
                  <Progress type="circle" strokeColor={'#10b981'} percent={Math.round(totalIncomePercent)} width={120} format={(percent) => <span style={{ color: '#ffffff' }}>{percent}%</span>} />
                  <span className="progress-label">Income</span>
                </div>
                <div className="progress-item">
                  <Progress type="circle" strokeColor={'#ef4444'} percent={Math.round(totalExpensePercent)} width={120} format={(percent) => <span style={{ color: '#ffffff' }}>{percent}%</span>}/>
                  <span className="progress-label">Expense</span>
                </div>
              </div>
            </div>
          </div>

          {/* Turnover Card */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h5 className="analytics-card-title">Turnover: ₹{totalTurnover.toLocaleString()}</h5>
            </div>
            <div className="analytics-card-body">
              <h5 className="text-success">Income Turnover = ₹{totalIncomeTurnover.toLocaleString()}</h5>
              <h5 className="text-danger">Expense Turnover = ₹{totalExpenseTurnover.toLocaleString()}</h5>
              <div className="progress-circles">
                <div className="progress-item">
                  <Progress type="circle" strokeColor={'#10b981'} percent={Math.round(totalIncomeTurnoverPercent)} width={120} format={(percent) => <span style={{ color: '#ffffff' }}>{percent}%</span>} />
                  <span className="progress-label">Income</span>
                </div>
                <div className="progress-item">
                  <Progress type="circle" strokeColor={'#ef4444'} percent={Math.round(totalExpenseTurnoverPercent)} width={120} format={(percent) => <span style={{ color: '#ffffff' }}>{percent}%</span>} />
                  <span className="progress-label">Expense</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Analysis */}
      <div className="analytics-section">
        <div className="section-header">
          <h2 className="section-title">Category Analysis</h2>
        </div>

        <div className="analytics-grid">
          {/* Category Wise Income */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h5 className="analytics-card-title">Category Wise Income</h5>
            </div>
            <div className="analytics-card-body">
              {categories.map(category => {
                const amount = allTransactions
                  .filter((transaction) => transaction.type === 'income' && transaction.category === category)
                  .reduce((acc, transaction) => acc + transaction.amount, 0);
                const percentage = totalIncomeTurnover > 0 ? (amount / totalIncomeTurnover * 100) : 0;
                return (
                  amount > 0 && (
                    <div key={`income-${category}`} className="category-progress">
                      <h5 className="category-progress-title">{category}</h5>
                      <Progress 
                        strokeColor="#10b981" 
                        percent={Math.round(percentage)} 
                        format={(percent) => <span style={{ color: '#ffffff' }}>{percent}% (₹{amount.toLocaleString()})</span>}
                      />
                    </div>
                  )
                );
              })}
            </div>
          </div>

          {/* Category Wise Expense */}
          <div className="analytics-card">
            <div className="analytics-card-header">
              <h5 className="analytics-card-title">Category Wise Expense</h5>
            </div>
            <div className="analytics-card-body">
              {categories.map(category => {
                const amount = allTransactions
                  .filter((transaction) => transaction.type === 'expense' && transaction.category === category)
                  .reduce((acc, transaction) => acc + transaction.amount, 0);
                const percentage = totalExpenseTurnover > 0 ? (amount / totalExpenseTurnover * 100) : 0;
                return (
                  amount > 0 && (
                    <div key={`expense-${category}`} className="category-progress">
                      <h5 className="category-progress-title">{category}</h5>
                      <Progress 
                        strokeColor="#ef4444" 
                        percent={Math.round(percentage)}
                        format={(percent) => <span style={{ color: '#ffffff' }}>{percent}% (₹{amount.toLocaleString()})</span>}
                      />
                    </div>
                  )
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Spending Breakdown (AI Insights) */}
      {sortedCategories.length > 0 && (
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">AI Spending Breakdown</h2>
            <div className="section-badge">Top: {spendingPatterns.topExpenseCategory}</div>
          </div>

          <div className="category-bars">
            {sortedCategories.map(([category, percentage], index) => (
              <div key={category} className="category-item" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="category-header">
                  <span className="category-name">{category}</span>
                  <span className="category-percentage">{percentage}%</span>
                </div>
                <div className="category-bar-container">
                  <div 
                    className="category-bar"
                    style={{ 
                      width: `${percentage}%`,
                      animationDelay: `${index * 0.1}s`
                    }}
                  >
                    <div className="bar-shimmer"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visual Footer */}
      <div className="analytics-footer">
        <div className="footer-pattern"></div>
      </div>
    </div>
  );
};

export default AIInsights;