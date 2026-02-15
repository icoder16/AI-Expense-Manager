const express = require('express');
const { addTransaction, getAllTransactions, editTransaction, deleteTransaction, getAIInsights } = require('../controllers/transactionController');
const {protect} = require('../middlewares/auth');

const router = express.Router();

// ADD TRANSACTION - POST
router.post('/add-transaction', protect, addTransaction);

// GET TRANSACTIONS - GET
router.get('/get-transaction', protect, getAllTransactions);

// Get AI Insights - GET
router.get('/get-ai-insights', protect, getAIInsights);

// EDIT TRANSACTION - POST
router.put('/edit-transaction', protect, editTransaction);

// DELETE TRANSACTION - DELETE
router.delete('/delete-transaction', protect, deleteTransaction);

module.exports = router;