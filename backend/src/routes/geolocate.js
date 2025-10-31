const express = require('express');
const router = express.Router();
const axios = require('axios');
const db = require('../config/database');
const { getCache, setCache } = require('../config/redis');

// Reverse geocoding to find district from lat/lon
router.get('/', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        success: false, 
        error: 'Latitude and longitude are required' 
      });
    }
    
    // Check cache first
    const cacheKey = `geocode:${lat}:${lon}`;
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    // Check database cache
    const dbCache = await db.query(
      `SELECT gc.*, d.name as district_name, d.state, d.district_code
       FROM geocode_cache gc
       LEFT JOIN districts d ON gc.district_id = d.id
       WHERE gc.lat = $1 AND gc.lon = $2`,
      [lat, lon]
    );
    
    if (dbCache.rows.length > 0) {
      const result = {
        lat: parseFloat(dbCache.rows[0].lat),
        lon: parseFloat(dbCache.rows[0].lon),
        place_name: dbCache.rows[0].place_name,
        district: dbCache.rows[0].district_id ? {
          id: dbCache.rows[0].district_id,
          name: dbCache.rows[0].district_name,
          state: dbCache.rows[0].state,
          district_code: dbCache.rows[0].district_code,
        } : null,
      };
      
      await setCache(cacheKey, result, 86400); // Cache for 24 hours
      return res.json({ success: true, data: result, cached: false, source: 'database' });
    }
    
    // Call Nominatim API for reverse geocoding
    try {
      const nominatimUrl = `https://nominatim.openstreetmap.org/reverse`;
      const response = await axios.get(nominatimUrl, {
        params: {
          lat,
          lon,
          format: 'json',
          addressdetails: 1,
        },
        headers: {
          'User-Agent': process.env.NOMINATIM_EMAIL || 'mgnrega-dashboard',
        },
        timeout: 5000,
      });
      
      const address = response.data.address;
      let districtName = address.state_district || address.county || address.city || null;
      let stateName = address.state || null;
      let placeName = response.data.display_name;
      
      // Try to find matching district in database
      let districtMatch = null;
      if (districtName && stateName) {
        const districtQuery = await db.query(
          `SELECT id, name, state, district_code 
           FROM districts 
           WHERE LOWER(name) LIKE LOWER($1) AND LOWER(state) = LOWER($2)
           LIMIT 1`,
          [`%${districtName}%`, stateName]
        );
        
        if (districtQuery.rows.length > 0) {
          districtMatch = districtQuery.rows[0];
        }
      }
      
      // Store in database cache
      const insertResult = await db.query(
        `INSERT INTO geocode_cache (place_name, lat, lon, district_id)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (lat, lon) DO UPDATE SET 
           place_name = EXCLUDED.place_name,
           district_id = EXCLUDED.district_id
         RETURNING id`,
        [placeName, lat, lon, districtMatch ? districtMatch.id : null]
      );
      
      const result = {
        lat: parseFloat(lat),
        lon: parseFloat(lon),
        place_name: placeName,
        district: districtMatch,
        address: {
          state: stateName,
          district: districtName,
          subdistrict: address.suburb || address.town || null,
          village: address.village || null,
        },
      };
      
      await setCache(cacheKey, result, 86400);
      
      res.json({ success: true, data: result, cached: false, source: 'nominatim' });
      
    } catch (apiError) {
      console.error('Nominatim API error:', apiError.message);
      return res.status(503).json({ 
        success: false, 
        error: 'Unable to fetch location data. Please try again later.' 
      });
    }
    
  } catch (error) {
    console.error('Error in geolocate:', error);
    res.status(500).json({ success: false, error: 'Failed to geolocate' });
  }
});

// Search districts by name (for autocomplete)
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.status(400).json({ 
        success: false, 
        error: 'Search query must be at least 2 characters' 
      });
    }
    
    const cacheKey = `search:${q.toLowerCase()}`;
    const cached = await getCache(cacheKey);
    
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }
    
    const result = await db.query(
      `SELECT id, name, state, district_code
       FROM districts
       WHERE LOWER(name) LIKE LOWER($1) OR LOWER(state) LIKE LOWER($1)
       ORDER BY 
         CASE 
           WHEN LOWER(name) LIKE LOWER($2) THEN 1
           WHEN LOWER(name) LIKE LOWER($1) THEN 2
           ELSE 3
         END,
         name
       LIMIT 10`,
      [`%${q}%`, `${q}%`]
    );
    
    await setCache(cacheKey, result.rows, 3600);
    
    res.json({ success: true, data: result.rows, cached: false });
  } catch (error) {
    console.error('Error searching districts:', error);
    res.status(500).json({ success: false, error: 'Failed to search districts' });
  }
});

module.exports = router;
