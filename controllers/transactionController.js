const transactionModel = require('../models/transactionModel');
const moment = require('moment');
const { generateFinancialInsights } = require('../services/aiInsightsService');

const getAllTransactions = async(req,res) => {
    try {
        const { frequency, type, userId } = req.query;
        const selectedDate = req.query.selectedDate ? JSON.parse(req.query.selectedDate) : [];

        const query = {
            ...(frequency!=='custom' ? {
                date: {
                    $gt: moment().subtract(Number(frequency), 'd').toDate(),
                },
            } : {
                date: {
                    $gte: selectedDate[0],
                    $lte: selectedDate[1],
                },
            }),
            ...(type!=='all' && {type}),
            userId: userId,
        };

        const transactions = await transactionModel.find(query).sort({ date: -1 });
        res.status(200).json(transactions);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            error
        });
    }
};

const addTransaction = async(req,res) => {
    try {
        const newTransaction = new transactionModel(req.body);
        await newTransaction.save();
        res.status(201).json({
            success: true,
            message: "transaction added successfully"
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            error
        });
    }
};

const editTransaction = async(req,res) => {
    try {
        await transactionModel.findOneAndUpdate(
            {_id: req.body.transactionId},
            req.body.payload
        );
        res.status(200).send('Transaction Updated Successfully');
    } catch (error) {
        console.log(error);
        res.status(500).json(error);
    }
};

const deleteTransaction = async(req,res) => {
    try {
        await transactionModel.findOneAndDelete({_id: req.body.transactionId});
        res.status(200).send('Transaction Deleted Successfully');
    } catch (error) {
        console.log(error);
        res.status(500).json(error);
    }
};

const getAIInsights = async(req,res) => {
  try {

    const { userId } = req.query;
    const transactions = await transactionModel.find({ userId: userId }).sort({ date: 1 });
    
    if (transactions.length === 0) {
      return res.status(200).json({
        success: false,
        message: 'No transactions found to analyze',
        data: null
      });
    }
    
    // Generate AI insights
    const insights = await generateFinancialInsights(transactions);
    
    res.status(200).json({
      success: true,
      data: insights
    });
    
  } catch (error) {
    console.error('Insights API Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate insights',
      error: error.message
    });
  }
}

module.exports = {getAllTransactions, addTransaction, editTransaction, deleteTransaction, getAIInsights };