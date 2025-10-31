const db = require('../config/database');

// Sample data for Indian districts (subset for demonstration)
const sampleDistricts = [
  // Uttar Pradesh
  { name: 'Lucknow', state: 'Uttar Pradesh', district_code: 'UP09' },
  { name: 'Kanpur Nagar', state: 'Uttar Pradesh', district_code: 'UP10' },
  { name: 'Varanasi', state: 'Uttar Pradesh', district_code: 'UP71' },
  { name: 'Agra', state: 'Uttar Pradesh', district_code: 'UP02' },
  { name: 'Prayagraj', state: 'Uttar Pradesh', district_code: 'UP04' },
  
  // Maharashtra
  { name: 'Mumbai', state: 'Maharashtra', district_code: 'MH13' },
  { name: 'Pune', state: 'Maharashtra', district_code: 'MH14' },
  { name: 'Nagpur', state: 'Maharashtra', district_code: 'MH20' },
  { name: 'Thane', state: 'Maharashtra', district_code: 'MH21' },
  { name: 'Nashik', state: 'Maharashtra', district_code: 'MH22' },
  
  // Bihar
  { name: 'Patna', state: 'Bihar', district_code: 'BR11' },
  { name: 'Gaya', state: 'Bihar', district_code: 'BR05' },
  { name: 'Bhagalpur', state: 'Bihar', district_code: 'BR03' },
  { name: 'Muzaffarpur', state: 'Bihar', district_code: 'BR10' },
  { name: 'Darbhanga', state: 'Bihar', district_code: 'BR04' },
  
  // West Bengal
  { name: 'Kolkata', state: 'West Bengal', district_code: 'WB08' },
  { name: 'Howrah', state: 'West Bengal', district_code: 'WB07' },
  { name: 'North 24 Parganas', state: 'West Bengal', district_code: 'WB13' },
  { name: 'South 24 Parganas', state: 'West Bengal', district_code: 'WB15' },
  { name: 'Darjeeling', state: 'West Bengal', district_code: 'WB02' },
  
  // Tamil Nadu
  { name: 'Chennai', state: 'Tamil Nadu', district_code: 'TN07' },
  { name: 'Coimbatore', state: 'Tamil Nadu', district_code: 'TN09' },
  { name: 'Madurai', state: 'Tamil Nadu', district_code: 'TN19' },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu', district_code: 'TN30' },
  { name: 'Salem', state: 'Tamil Nadu', district_code: 'TN25' },
  
  // Rajasthan
  { name: 'Jaipur', state: 'Rajasthan', district_code: 'RJ10' },
  { name: 'Jodhpur', state: 'Rajasthan', district_code: 'RJ12' },
  { name: 'Udaipur', state: 'Rajasthan', district_code: 'RJ30' },
  { name: 'Kota', state: 'Rajasthan', district_code: 'RJ15' },
  { name: 'Bikaner', state: 'Rajasthan', district_code: 'RJ04' },
];

// Generate sample MGNREGA data for the last 12 months
const generateSampleSnapshots = (districtId, districtCode) => {
  const snapshots = [];
  const currentDate = new Date();
  
  for (let i = 0; i < 12; i++) {
    const date = new Date(currentDate);
    date.setMonth(date.getMonth() - i);
    date.setDate(1); // First day of month
    
    // Generate realistic random data
    const baseWorkers = Math.floor(Math.random() * 5000) + 1000;
    const avgWagePerDay = 250 + Math.random() * 100; // ₹250-350 per day
    const avgWorkdays = Math.floor(Math.random() * 30) + 40; // 40-70 days
    const workdays = baseWorkers * avgWorkdays;
    const wagesPaid = workdays * avgWagePerDay;
    
    snapshots.push({
      district_id: districtId,
      data_date: date.toISOString().split('T')[0],
      workers: baseWorkers,
      wages_paid: Math.round(wagesPaid * 100) / 100,
      workdays: workdays,
      raw_json: JSON.stringify({
        district_code: districtCode,
        month: date.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
        fetched_at: new Date().toISOString(),
      }),
    });
  }
  
  return snapshots;
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Seeding database...');
    
    // Check if data already exists
    const existingDistricts = await db.query('SELECT COUNT(*) FROM districts');
    if (parseInt(existingDistricts.rows[0].count) > 0) {
      console.log('⚠️  Database already contains data. Skipping seed...');
      return;
    }
    
    // Insert districts
    console.log('📍 Inserting districts...');
    const districtIds = [];
    
    for (const district of sampleDistricts) {
      const result = await db.query(
        `INSERT INTO districts (name, state, district_code) 
         VALUES ($1, $2, $3) 
         ON CONFLICT (district_code) DO NOTHING
         RETURNING id, district_code`,
        [district.name, district.state, district.district_code]
      );
      
      if (result.rows.length > 0) {
        districtIds.push({
          id: result.rows[0].id,
          code: result.rows[0].district_code,
        });
      }
    }
    
    console.log(`✅ Inserted ${districtIds.length} districts`);
    
    // Insert MGNREGA snapshots
    console.log('📊 Inserting MGNREGA snapshots...');
    let snapshotCount = 0;
    
    for (const district of districtIds) {
      const snapshots = generateSampleSnapshots(district.id, district.code);
      
      for (const snapshot of snapshots) {
        await db.query(
          `INSERT INTO mgnrega_snapshots 
           (district_id, data_date, workers, wages_paid, workdays, raw_json) 
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (district_id, data_date) DO NOTHING`,
          [
            snapshot.district_id,
            snapshot.data_date,
            snapshot.workers,
            snapshot.wages_paid,
            snapshot.workdays,
            snapshot.raw_json,
          ]
        );
        snapshotCount++;
      }
    }
    
    console.log(`✅ Inserted ${snapshotCount} MGNREGA snapshots`);
    
    // Refresh materialized view
    console.log('🔄 Refreshing state averages...');
    await db.query('REFRESH MATERIALIZED VIEW state_averages');
    console.log('✅ State averages refreshed');
    
    console.log('✅ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
