import { Progress } from 'antd'
import '../styles/analytics.css';

const Analytics = ({ allTransactions }) => {

    const categories = ['salary', 'tip', 'project', 'food', 'movie', 'bills', 'medical', 'fee', 'tax'];

    const totalTransactions = allTransactions.length;

    if (totalTransactions === 0) {
        return (
            <div className='analytics-empty-state'>
                <div className='empty-state-icon'>📊</div>
                <h3 className='empty-state-title'>No Data Available</h3>
                <p className='empty-state-text'>Add some transactions to see your analytics and insights</p>
            </div>
        );
    }

    const totalIncomeTransactions = allTransactions.filter(transaction => transaction.type === 'income');
    const totalExpenseTransactions = allTransactions.filter(transaction => transaction.type === 'expense');
    const totalIncomePercent = (totalIncomeTransactions.length / totalTransactions * 100);
    const totalExpensePercent = (totalExpenseTransactions.length / totalTransactions * 100);

    const totalTurnover = allTransactions.reduce((acc, transaction) => acc += transaction.amount, 0);
    const totalIncomeTurnover = totalIncomeTransactions.reduce((acc, transaction) => acc + transaction.amount, 0);
    const totalExpenseTurnover = totalExpenseTransactions.reduce((acc, transaction) => acc + transaction.amount, 0);
    const totalIncomeTurnoverPercent = (totalIncomeTurnover / totalTurnover * 100);
    const totalExpenseTurnoverPercent = (totalExpenseTurnover / totalTurnover * 100);

    return (
        <div className='analytics-container'>
            {/* Summary Cards Section */}
            <div className='analytics-header'>
                <h2 className='analytics-title'>Financial Overview</h2>
                <p className='analytics-subtitle'>Your transaction summary and breakdown</p>
            </div>

            {/* Main Stats Grid */}
            <div className='stats-grid'>
                {/* Transaction Count Card */}
                <div className='stat-card'>
                    <div className='card-header-custom'>
                        <div className='card-icon transactions-icon'>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                <path d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5V7H9V5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M9 12H15M9 16H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                        </div>
                        <h3 className='card-title'>Total Transactions</h3>
                    </div>
                    <div className='card-body-custom'>
                        <div className='stat-number'>{totalTransactions}</div>
                        <div className='stat-breakdown'>
                            <div className='breakdown-item income-item'>
                                <span className='breakdown-label'>Income</span>
                                <span className='breakdown-value'>{totalIncomeTransactions.length}</span>
                            </div>
                            <div className='breakdown-item expense-item'>
                                <span className='breakdown-label'>Expense</span>
                                <span className='breakdown-value'>{totalExpenseTransactions.length}</span>
                            </div>
                        </div>
                        <div className='progress-circles'>
                            <div className='circle-wrapper'>
                                <Progress 
                                    type='circle' 
                                    strokeColor='#10b981' 
                                    percent={Math.round(totalIncomePercent)} 
                                    width={100}
                                />
                                <span className='circle-label'>Income</span>
                            </div>
                            <div className='circle-wrapper'>
                                <Progress 
                                    type='circle' 
                                    strokeColor='#ef4444' 
                                    percent={Math.round(totalExpensePercent)} 
                                    width={100}
                                />
                                <span className='circle-label'>Expense</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Turnover Card */}
                <div className='stat-card'>
                    <div className='card-header-custom'>
                        <div className='card-icon turnover-icon'>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 2V6M12 18V22M6 12H2M22 12H18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                <path d="M6.34315 6.34315L9.17157 9.17157M14.8284 14.8284L17.6569 17.6569M6.34315 17.6569L9.17157 14.8284M14.8284 9.17157L17.6569 6.34315" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                            </svg>
                        </div>
                        <h3 className='card-title'>Total Turnover</h3>
                    </div>
                    <div className='card-body-custom'>
                        <div className='stat-number'>₹{totalTurnover.toLocaleString()}</div>
                        <div className='stat-breakdown'>
                            <div className='breakdown-item income-item'>
                                <span className='breakdown-label'>Income</span>
                                <span className='breakdown-value'>₹{totalIncomeTurnover.toLocaleString()}</span>
                            </div>
                            <div className='breakdown-item expense-item'>
                                <span className='breakdown-label'>Expense</span>
                                <span className='breakdown-value'>₹{totalExpenseTurnover.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className='progress-circles'>
                            <div className='circle-wrapper'>
                                <Progress 
                                    type='circle' 
                                    strokeColor='#10b981' 
                                    percent={Math.round(totalIncomeTurnoverPercent)} 
                                    width={100}
                                />
                                <span className='circle-label'>Income</span>
                            </div>
                            <div className='circle-wrapper'>
                                <Progress 
                                    type='circle' 
                                    strokeColor='#ef4444' 
                                    percent={Math.round(totalExpenseTurnoverPercent)} 
                                    width={100}
                                />
                                <span className='circle-label'>Expense</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Breakdown Section */}
            <div className='category-section'>
                <h3 className='section-title'>Category Breakdown</h3>
                
                <div className='category-grid'>
                    {/* Category Wise Income */}
                    <div className='category-card income-card'>
                        <div className='category-header'>
                            <div className='category-icon income-icon'>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                            <h4 className='category-title'>Income by Category</h4>
                        </div>
                        <div className='category-body'>
                            {categories.map(category => {
                                const amount = allTransactions
                                    .filter((transaction) => transaction.type === 'income' && transaction.category === category)
                                    .reduce((acc, transaction) => acc + transaction.amount, 0);
                                const percentage = totalIncomeTurnover > 0 ? (amount / totalIncomeTurnover * 100) : 0;
                                return (
                                    amount > 0 && (
                                        <div key={`income-${category}`} className='category-item'>
                                            <div className='category-item-header'>
                                                <span className='category-name'>{category}</span>
                                                <span className='category-amount'>₹{amount.toLocaleString()}</span>
                                            </div>
                                            <Progress 
                                                strokeColor='#10b981' 
                                                percent={Math.round(percentage)}
                                                showInfo={true}
                                                format={percent => `${percent}%`}
                                            />
                                        </div>
                                    )
                                );
                            })}
                            {totalIncomeTurnover === 0 && (
                                <div className='no-data'>No income transactions</div>
                            )}
                        </div>
                    </div>

                    {/* Category Wise Expense */}
                    <div className='category-card expense-card'>
                        <div className='category-header'>
                            <div className='category-icon expense-icon'>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                            <h4 className='category-title'>Expense by Category</h4>
                        </div>
                        <div className='category-body'>
                            {categories.map(category => {
                                const amount = allTransactions
                                    .filter((transaction) => transaction.type === 'expense' && transaction.category === category)
                                    .reduce((acc, transaction) => acc + transaction.amount, 0);
                                const percentage = totalExpenseTurnover > 0 ? (amount / totalExpenseTurnover * 100) : 0;
                                return (
                                    amount > 0 && (
                                        <div key={`expense-${category}`} className='category-item'>
                                            <div className='category-item-header'>
                                                <span className='category-name'>{category}</span>
                                                <span className='category-amount'>₹{amount.toLocaleString()}</span>
                                            </div>
                                            <Progress 
                                                strokeColor='#ef4444' 
                                                percent={Math.round(percentage)}
                                                showInfo={true}
                                                format={percent => `${percent}%`}
                                            />
                                        </div>
                                    )
                                );
                            })}
                            {totalExpenseTurnover === 0 && (
                                <div className='no-data'>No expense transactions</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Analytics