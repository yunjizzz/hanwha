require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API routes
const { handleQuery } = require('./api/query');
const { handleQueryStream } = require('./api/query-stream');
app.post('/api/query', handleQuery);
app.post('/api/query-stream', handleQueryStream);

// Only listen when run directly (not on Vercel)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
