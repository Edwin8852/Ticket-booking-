const { sequelize } = require('./src/config/db');

async function checkData() {
  try {
    await sequelize.authenticate();
    
    const [trainCount] = await sequelize.query('SELECT COUNT(*) FROM trains');
    const [busCount] = await sequelize.query('SELECT COUNT(*) FROM buses');
    const [flightCount] = await sequelize.query('SELECT COUNT(*) FROM flights');

    console.log(`Trains Count: ${trainCount[0].count}`);
    console.log(`Buses Count: ${busCount[0].count}`);
    console.log(`Flights Count: ${flightCount[0].count}`);

    const [routes] = await sequelize.query(`
      SELECT source, destination, COUNT(*)
      FROM flights
      GROUP BY source, destination
    `);
    
    console.log('Flight Routes:');
    console.table(routes);

    const [availableFlights] = await sequelize.query('SELECT COUNT(*) FROM flights WHERE "availableSeats" > 0');
    console.log(`Available Flights (Seats > 0): ${availableFlights[0].count}`);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkData();
