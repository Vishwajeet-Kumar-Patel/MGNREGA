module.exports = {
  apps: [
    {
      name: 'mgnrega-backend',
      script: './backend/src/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
    {
      name: 'mgnrega-frontend',
      script: 'npm',
      args: 'start',
      cwd: './frontend',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: './logs/frontend-error.log',
      out_file: './logs/frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
    {
      name: 'mgnrega-etl',
      script: './backend/src/jobs/fetchMGNREGAData.js',
      cron_restart: '0 */6 * * *', // Run every 6 hours
      instances: 1,
      exec_mode: 'fork',
      autorestart: false,
      env: {
        NODE_ENV: 'production',
      },
      error_file: './logs/etl-error.log',
      out_file: './logs/etl-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
