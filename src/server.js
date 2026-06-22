const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { syncDatabase } = require('./models');

const startServer = async () => {
  try {
    // 1. Connect to PostgreSQL
    await connectDB();
    
    // 2. Sync database schemas
    await syncDatabase();

    // 3. Start Express server
    app.listen(env.PORT, () => {
      console.log(`Server is running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
