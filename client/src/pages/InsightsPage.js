import { Layout } from 'antd'
import AIInsights from '../components/AIInsights'
import api from '../api/api';
import { useState, useEffect } from 'react';
import '../styles/insightsPage.css';

const InsightsPage = () => {

    const [loading, setLoading] = useState(false);
    const [transactionsList, setTransactionsList] = useState([]);
    const [insights, setInsights] = useState();

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                setLoading(true);
                const user = JSON.parse(localStorage.getItem('user'));
                
                // Fire both requests at once and wait for both
                const [transRes, insightRes] = await Promise.all([
                    api.get('/transactions/get-transaction', { params: {userId: user._id, frequency: '365', type: 'all', selectedDate: undefined }}),
                    api.get('/transactions/get-ai-insights', { params: { userId: user._id,_t: Date.now() }})
                ]);

                setTransactionsList(transRes.data);
                setInsights(insightRes.data);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
    }, []);

  return (
    <>
        <Layout>
            {loading ? (
                <div className="insights-loading-container">
                    <div className="insights-loader">
                        <div className="loader-circle"></div>
                        <div className="loader-circle"></div>
                        <div className="loader-circle"></div>
                    </div>
                    <h2 className="loading-title">Analyzing Your Data</h2>
                    <p className="loading-subtitle">Generating personalized insights...</p>
                </div>
            ) : transactionsList.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">💰</div>
                    <h2 className="empty-title">No Transactions Found</h2>
                    <p className="empty-message">Start adding transactions to see AI-powered insights</p>
                </div>
            ) : (
                <>
                    <AIInsights insights={insights} transactionList={transactionsList}/>
                </>
            )}
        </Layout>
    </>
  )
}

export default InsightsPage