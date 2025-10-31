const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { getCache, setCache } = require('../config/redis');

// Get all districts
router.get('/', async (req, res) => {
  try {
    const cacheKey = 'districts:all';
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    const result = await db.query(`
      SELECT id, name, state, district_code 
      FROM districts 
      ORDER BY state, name
    `);
    
    await setCache(cacheKey, result.rows, 86400); // Cache for 24 hours
    
    res.json({ success: true, data: result.rows, cached: false });
  } catch (error) {
    console.error('Error fetching districts:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch districts' });
  }
});

// Get districts by state
router.get('/state/:state', async (req, res) => {
  try {
    const { state } = req.params;
    const cacheKey = `districts:state:${state}`;
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    const result = await db.query(
      `SELECT id, name, state, district_code 
       FROM districts 
       WHERE LOWER(state) = LOWER($1)
       ORDER BY name`,
      [state]
    );
    
    await setCache(cacheKey, result.rows, 86400);
    
    res.json({ success: true, data: result.rows, cached: false });
  } catch (error) {
    console.error('Error fetching districts by state:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch districts' });
  }
});

// Get single district details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `district:${id}`;
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    const result = await db.query(
      `SELECT id, name, state, district_code, created_at, updated_at
       FROM districts 
       WHERE id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'District not found' });
    }
    
    await setCache(cacheKey, result.rows[0], 86400);
    
    res.json({ success: true, data: result.rows[0], cached: false });
  } catch (error) {
    console.error('Error fetching district:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch district' });
  }
});

// Get all states
router.get('/list/states', async (req, res) => {
  try {
    const cacheKey = 'states:all';
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    const result = await db.query(`
      SELECT DISTINCT state, COUNT(*) as district_count
      FROM districts 
      GROUP BY state
      ORDER BY state
    `);
    
    await setCache(cacheKey, result.rows, 86400);
    
    res.json({ success: true, data: result.rows, cached: false });
  } catch (error) {
    console.error('Error fetching states:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch states' });
  }
});

module.exports = router;
