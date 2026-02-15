const express = require('express');
const colors = require('colors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDb = require('./config/connectDb');
const { warmUpModel } = require('./services/aiInsightsService');

dotenv.config();
connectDb();

const app = express();

// middlewares
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());

// routes
app.use('/api/v1/users', require('./routes/userRoutes'));
app.use('/api/v1/transactions', require('./routes/transactionRoutes'));

const PORT = 8080 || process.env.PORT;

app.listen(PORT, ()=>{
    console.log(`server running`);

    warmUpModel()
        .then(() => console.log('✅ AI ready!'))
        .catch(() => console.log('⚠️ Will use fallback mode'));
});