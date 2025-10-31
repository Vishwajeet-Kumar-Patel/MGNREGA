const cron = require('node-cron');
const axios = require('axios');
const db = require('../config/database');

/**
 * ETL Job to fetch MGNREGA data from data.gov.in API
 * Runs every 6 hours to update the database with latest data
 */

// Mock function - Replace with actual API integration
async function fetchMGNREGADataFromAPI() {
  // In production, replace this with actual data.gov.in API call
  // Example: https://api.data.gov.in/resource/[resource-id]
  
  console.log('📡 Fetching MGNREGA data from API...');
  
  try {
    // This is a placeholder. In production, you would:
    // 1. Get your API key from data.gov.in
    // 2. Make API calls for each district
    // 3. Parse and transform the data
    
    // For now, generate sample data
    const districts = await db.query('SELECT id, district_code FROM districts');
    const currentDate = new Date();
    currentDate.setDate(1); // First day of current month
    const dataDate = currentDate.toISOString().split('T')[0];
    
    const updates = [];
    
    for (const district of districts.rows) {
      // Generate realistic sample data
      const workers = Math.floor(Math.random() * 5000) + 1000;
      const avgWagePerDay = 250 + Math.random() * 100;
      const avgWorkdays = Math.floor(Math.random() * 30) + 40;
      const workdays = workers * avgWorkdays;
      const wagesPaid = Math.round(workdays * avgWagePerDay * 100) / 100;
      
      updates.push({
        district_id: district.id,
        data_date: dataDate,
        workers,
        wages_paid: wagesPaid,
        workdays,
        raw_json: JSON.stringify({
          district_code: district.district_code,
          fetched_at: new Date().toISOString(),
          source: 'data.gov.in',
        }),
      });
    }
    
    return updates;
    
  } catch (error) {
    console.error('Error fetching MGNREGA data:', error);
    throw error;
  }
}

async function updateDatabase(data) {
  console.log(`💾 Updating database with ${data.length} records...`);
  
  let inserted = 0;
  let updated = 0;
  
  for (const record of data) {
    try {
      const result = await db.query(
        `INSERT INTO mgnrega_snapshots 
         (district_id, data_date, workers, wages_paid, workdays, raw_json)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (district_id, data_date) 
         DO UPDATE SET
           workers = EXCLUDED.workers,
           wages_paid = EXCLUDED.wages_paid,
           workdays = EXCLUDED.workdays,
           raw_json = EXCLUDED.raw_json
         RETURNING (xmax = 0) AS inserted`,
        [
          record.district_id,
          record.data_date,
          record.workers,
          record.wages_paid,
          record.workdays,
          record.raw_json,
        ]
      );
      
      if (result.rows[0].inserted) {
        inserted++;
      } else {
        updated++;
      }
      
    } catch (error) {
      console.error(`Error updating record for district ${record.district_id}:`, error.message);
    }
  }
  
  console.log(`✅ Database updated: ${inserted} inserted, ${updated} updated`);
  
  // Refresh materialized view
  console.log('🔄 Refreshing state averages...');
  await db.query('REFRESH MATERIALIZED VIEW state_averages');
  console.log('✅ State averages refreshed');
}

async function runETLJob() {
  const startTime = Date.now();
  console.log(`\n🔄 Starting ETL job at ${new Date().toISOString()}`);
  
  try {
    const data = await fetchMGNREGADataFromAPI();
    await updateDatabase(data);
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ ETL job completed in ${duration}s\n`);
    
  } catch (error) {
    console.error('❌ ETL job failed:', error);
  }
}

// Schedule ETL job to run every 6 hours
function scheduleETLJob() {
  // Run every 6 hours: 0 0,6,12,18 * * *
  cron.schedule('0 */6 * * *', () => {
    runETLJob();
  }, {
    scheduled: true,
    timezone: "Asia/Kolkata"
  });
  
  console.log('⏰ ETL job scheduled: Every 6 hours');
}

// Run immediately if executed directly
if (require.main === module) {
  runETLJob().then(() => {
    console.log('ETL job execution completed');
    process.exit(0);
  }).catch((error) => {
    console.error('ETL job execution failed:', error);
    process.exit(1);
  });
}

module.exports = {
  runETLJob,
  scheduleETLJob,
};
