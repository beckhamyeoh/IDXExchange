require('dotenv').config();

const logger = require('./middleware/logger');
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const propertiesRouter = require('./routes/properties');

const app = express();
app.use(cors());
app.use(express.json());
app.use(logger);
app.use('/api/properties', propertiesRouter);

const PORT = process.env.PORT || 5000;

app.get('/api/health', async(req, res) => {
    try{
        await pool.query('SELECT 1');
        res.json({status: 'ok', database: 'connected'});
    } catch (err){
        res.status(500).json({status: 'error', database: 'disconnected'});
    }
});

// Only start the server when run directly (node index.js),
// not when imported by tests (Supertest imports the app without a live server).
if (require.main === module) {
    app.listen(PORT, () => {
        console.log('Server is running on http://localhost:' + PORT);
    });
}

module.exports = app;