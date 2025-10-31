const db = require('../config/database');

const createTables = async () => {
  try {
    console.log('🔨 Creating database tables...');

    // Create districts table
    await db.query(`
      CREATE TABLE IF NOT EXISTS districts (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        state VARCHAR(255) NOT NULL,
        district_code VARCHAR(50) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create index on district_code
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_district_code ON districts(district_code);
    `);

    // Create index on state
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_district_state ON districts(state);
    `);

    // Create mgnrega_snapshots table
    await db.query(`
      CREATE TABLE IF NOT EXISTS mgnrega_snapshots (
        id SERIAL PRIMARY KEY,
        district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
        data_date DATE NOT NULL,
        workers INTEGER DEFAULT 0,
        wages_paid NUMERIC(15, 2) DEFAULT 0,
        workdays INTEGER DEFAULT 0,
        raw_json JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(district_id, data_date)
      );
    `);

    // Create indexes on mgnrega_snapshots
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_snapshot_district ON mgnrega_snapshots(district_id);
    `);

    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_snapshot_date ON mgnrega_snapshots(data_date);
    `);

    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_snapshot_district_date ON mgnrega_snapshots(district_id, data_date);
    `);

    // Create geocode_cache table
    await db.query(`
      CREATE TABLE IF NOT EXISTS geocode_cache (
        id SERIAL PRIMARY KEY,
        place_name VARCHAR(255),
        lat NUMERIC(10, 7) NOT NULL,
        lon NUMERIC(10, 7) NOT NULL,
        district_id INTEGER REFERENCES districts(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(lat, lon)
      );
    `);

    // Create index on lat/lon
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_geocode_latlon ON geocode_cache(lat, lon);
    `);

    // Create state_averages materialized view
    await db.query(`
      CREATE MATERIALIZED VIEW IF NOT EXISTS state_averages AS
      SELECT 
        d.state,
        ms.data_date,
        AVG(ms.workers) as avg_workers,
        AVG(ms.wages_paid) as avg_wages_paid,
        AVG(ms.workdays) as avg_workdays,
        COUNT(DISTINCT d.id) as district_count
      FROM mgnrega_snapshots ms
      JOIN districts d ON ms.district_id = d.id
      GROUP BY d.state, ms.data_date;
    `);

    // Create index on materialized view
    await db.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_state_avg ON state_averages(state, data_date);
    `);

    console.log('✅ Database tables created successfully');
  } catch (error) {
    console.error('❌ Error creating tables:', error);
    throw error;
  }
};

const runMigrations = async () => {
  try {
    await createTables();
    console.log('✅ All migrations completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations();
}

module.exports = { createTables, runMigrations };
