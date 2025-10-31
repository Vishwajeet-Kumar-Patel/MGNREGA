const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { getCache, setCache } = require('../config/redis');

// Get state average data
router.get('/:state/average', async (req, res) => {
  try {
    const { state } = req.params;
    const { from, to, limit = 12 } = req.query;
    
    const cacheKey = `state:${state}:${from || 'all'}:${to || 'all'}:${limit}`;
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    let query = `
      SELECT 
        state,
        data_date,
        ROUND(avg_workers) as avg_workers,
        ROUND(avg_wages_paid) as avg_wages_paid,
        ROUND(avg_workdays) as avg_workdays,
        district_count
      FROM state_averages
      WHERE LOWER(state) = LOWER($1)
    `;
    
    const params = [state];
    let paramIndex = 2;
    
    if (from) {
      query += ` AND data_date >= $${paramIndex}`;
      params.push(from);
      paramIndex++;
    }
    
    if (to) {
      query += ` AND data_date <= $${paramIndex}`;
      params.push(to);
      paramIndex++;
    }
    
    query += ` ORDER BY data_date DESC LIMIT $${paramIndex}`;
    params.push(limit);
    
    const result = await db.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'No data found for this state' 
      });
    }
    
    const response = {
      state: state,
      latest: result.rows[0],
      history: result.rows,
      summary: {
        period_months: result.rows.length,
        avg_district_count: Math.round(
          result.rows.reduce((sum, r) => sum + parseInt(r.district_count), 0) / result.rows.length
        ),
      },
    };
    
    await setCache(cacheKey, response, 3600);
    
    res.json({ success: true, data: response, cached: false });
  } catch (error) {
    console.error('Error fetching state averages:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch state averages' });
  }
});

// Get all states with summary
router.get('/list/summary', async (req, res) => {
  try {
    const cacheKey = 'states:summary';
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    const result = await db.query(`
      SELECT 
        d.state,
        COUNT(DISTINCT d.id) as district_count,
        COUNT(ms.id) as total_records,
        MAX(ms.data_date) as latest_data_date,
        ROUND(AVG(ms.workers)) as avg_workers,
        ROUND(AVG(ms.wages_paid)) as avg_wages,
        ROUND(AVG(ms.workdays)) as avg_workdays
      FROM districts d
      LEFT JOIN mgnrega_snapshots ms ON d.id = ms.district_id
      GROUP BY d.state
      ORDER BY d.state
    `);
    
    await setCache(cacheKey, result.rows, 3600);
    
    res.json({ success: true, data: result.rows, cached: false });
  } catch (error) {
    console.error('Error fetching state summary:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch state summary' });
  }
});

module.exports = router;
