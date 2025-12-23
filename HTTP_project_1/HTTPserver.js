const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// PostgreSQL config - connect to remote database
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'datahome1',
  password: '850850',
  port: 5432,
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// API: Get all messages
app.get('/api/messages', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const query = 'SELECT id, topic, payload_raw as message FROM datatesting LIMIT $1';
    const result = await pool.query(query, [limit]);
    console.log(`✓ Fetched ${result.rows.length} messages`);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching messages:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// API: Get distinct topics
app.get('/api/topics', async (req, res) => {
  try {
    const query = 'SELECT DISTINCT topic FROM datatesting ORDER BY topic';
    const result = await pool.query(query);
    const topics = result.rows.map(row => row.topic);
    console.log(`✓ Found ${topics.length} topics`);
    res.json(topics);
  } catch (err) {
    console.error('Error fetching topics:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// API: Get statistics
app.get('/api/stats', async (req, res) => {
  try {
    const countQuery = 'SELECT COUNT(*) as total FROM datatesting';
    const topicsQuery = 'SELECT COUNT(DISTINCT topic) as count FROM datatesting';
    
    const countResult = await pool.query(countQuery);

    const topicsResult = await pool.query(topicsQuery);
    
    res.json({
      totalMessages: parseInt(countResult.rows[0].total),
      totalTopics: parseInt(topicsResult.rows[0].count),
      lastUpdate: new Date()
    });
  } catch (err) {
    console.error('Error fetching stats:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// API: Search messages
app.get('/api/search', async (req, res) => {
  try {
    const { q, limit = 50 } = req.query;
    if (!q) return res.status(400).json({ error: 'search query required' });
    
    const query = 'SELECT id, topic, payload_raw as message FROM datatesting WHERE topic ILIKE $1 OR payload_raw ILIKE $1 LIMIT $2';
    const result = await pool.query(query, [`%${q}%`, limit]);
    res.json(result.rows);
  } catch (err) {
    console.error('Error searching:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Serve dashboard
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 HTTP Server running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api/*\n`);
});
