const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { getCache, setCache } = require('../config/redis');

// Get performance data for a specific district
router.get('/:id/performance', async (req, res) => {
  try {
    const { id } = req.params;
    const { from, to, limit = 12 } = req.query;
    
    // Build cache key
    const cacheKey = `performance:${id}:${from || 'all'}:${to || 'all'}:${limit}`;
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    let query = `
      SELECT 
        ms.id,
        ms.data_date,
        ms.workers,
        ms.wages_paid,
        ms.workdays,
        d.name as district_name,
        d.state,
        d.district_code
      FROM mgnrega_snapshots ms
      JOIN districts d ON ms.district_id = d.id
      WHERE ms.district_id = $1
    `;
    
    const params = [id];
    let paramIndex = 2;
    
    if (from) {
      query += ` AND ms.data_date >= $${paramIndex}`;
      params.push(from);
      paramIndex++;
    }
    
    if (to) {
      query += ` AND ms.data_date <= $${paramIndex}`;
      params.push(to);
      paramIndex++;
    }
    
    query += ` ORDER BY ms.data_date DESC LIMIT $${paramIndex}`;
    params.push(limit);
    
    const result = await db.query(query, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'No performance data found for this district' 
      });
    }
    
    // Calculate totals and averages
    const totals = result.rows.reduce((acc, row) => ({
      total_workers: acc.total_workers + parseInt(row.workers),
      total_wages: acc.total_wages + parseFloat(row.wages_paid),
      total_workdays: acc.total_workdays + parseInt(row.workdays),
    }), { total_workers: 0, total_wages: 0, total_workdays: 0 });
    
    const response = {
      district: {
        id: parseInt(id),
        name: result.rows[0].district_name,
        state: result.rows[0].state,
        district_code: result.rows[0].district_code,
      },
      latest: result.rows[0],
      history: result.rows,
      summary: {
        ...totals,
        avg_workers: Math.round(totals.total_workers / result.rows.length),
        avg_wages: Math.round(totals.total_wages / result.rows.length),
        avg_workdays: Math.round(totals.total_workdays / result.rows.length),
        period_months: result.rows.length,
      },
    };
    
    await setCache(cacheKey, response, 3600); // Cache for 1 hour
    
    res.json({ success: true, data: response, cached: false });
  } catch (error) {
    console.error('Error fetching performance data:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch performance data' });
  }
});

// Compare district with state average
router.get('/:id/compare', async (req, res) => {
  try {
    const { id } = req.params;
    const { from, to, limit = 6 } = req.query;
    
    const cacheKey = `compare:${id}:${from || 'all'}:${to || 'all'}:${limit}`;
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    // Get district data
    let districtQuery = `
      SELECT 
        ms.data_date,
        ms.workers,
        ms.wages_paid,
        ms.workdays,
        d.name as district_name,
        d.state
      FROM mgnrega_snapshots ms
      JOIN districts d ON ms.district_id = d.id
      WHERE ms.district_id = $1
    `;
    
    const params = [id];
    let paramIndex = 2;
    
    if (from) {
      districtQuery += ` AND ms.data_date >= $${paramIndex}`;
      params.push(from);
      paramIndex++;
    }
    
    if (to) {
      districtQuery += ` AND ms.data_date <= $${paramIndex}`;
      params.push(to);
      paramIndex++;
    }
    
    districtQuery += ` ORDER BY ms.data_date DESC LIMIT $${paramIndex}`;
    params.push(limit);
    
    const districtResult = await db.query(districtQuery, params);
    
    if (districtResult.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'No data found for this district' 
      });
    }
    
    const state = districtResult.rows[0].state;
    
    // Get state average data
    let stateQuery = `
      SELECT 
        data_date,
        avg_workers,
        avg_wages_paid,
        avg_workdays,
        district_count
      FROM state_averages
      WHERE state = $1
    `;
    
    const stateParams = [state];
    let stateParamIndex = 2;
    
    if (from) {
      stateQuery += ` AND data_date >= $${stateParamIndex}`;
      stateParams.push(from);
      stateParamIndex++;
    }
    
    if (to) {
      stateQuery += ` AND data_date <= $${stateParamIndex}`;
      stateParams.push(to);
      stateParamIndex++;
    }
    
    stateQuery += ` ORDER BY data_date DESC LIMIT $${stateParamIndex}`;
    stateParams.push(limit);
    
    const stateResult = await db.query(stateQuery, stateParams);
    
    // Merge data by date
    const comparison = districtResult.rows.map(district => {
      const stateAvg = stateResult.rows.find(s => s.data_date.toISOString() === district.data_date.toISOString());
      
      return {
        date: district.data_date,
        district: {
          workers: parseInt(district.workers),
          wages_paid: parseFloat(district.wages_paid),
          workdays: parseInt(district.workdays),
        },
        state_average: stateAvg ? {
          workers: Math.round(parseFloat(stateAvg.avg_workers)),
          wages_paid: Math.round(parseFloat(stateAvg.avg_wages_paid)),
          workdays: Math.round(parseFloat(stateAvg.avg_workdays)),
        } : null,
        comparison: stateAvg ? {
          workers_diff_percent: ((district.workers - stateAvg.avg_workers) / stateAvg.avg_workers * 100).toFixed(2),
          wages_diff_percent: ((district.wages_paid - stateAvg.avg_wages_paid) / stateAvg.avg_wages_paid * 100).toFixed(2),
          workdays_diff_percent: ((district.workdays - stateAvg.avg_workdays) / stateAvg.avg_workdays * 100).toFixed(2),
        } : null,
      };
    });
    
    const response = {
      district_name: districtResult.rows[0].district_name,
      state: state,
      comparison: comparison,
    };
    
    await setCache(cacheKey, response, 3600);
    
    res.json({ success: true, data: response, cached: false });
  } catch (error) {
    console.error('Error comparing performance:', error);
    res.status(500).json({ success: false, error: 'Failed to compare performance data' });
  }
});

module.exports = router;
