const { connectDB, sequelize } = require('./config/db');
const { Train, Bus, Flight, syncDatabase } = require('./models');

// Helper to generate a random integer within a range
const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Route coverage - 8 mandatory routes
const routes = [
  { source: 'Chennai', destination: 'Bangalore' },
  { source: 'Bangalore', destination: 'Chennai' },
  { source: 'Chennai', destination: 'Hyderabad' },
  { source: 'Hyderabad', destination: 'Chennai' },
  { source: 'Chennai', destination: 'Mumbai' },
  { source: 'Mumbai', destination: 'Chennai' },
  { source: 'Bangalore', destination: 'Hyderabad' },
  { source: 'Hyderabad', destination: 'Bangalore' }
];

// Reference Data
const airlines = ['IndiGo', 'Air India', 'Akasa Air', 'SpiceJet', 'Vistara'];
const busOperators = ['Kallada Travels', 'SRS Travels', 'National Travels', 'VRL Travels', 'Orange Tours', 'Parveen Travels', 'YBM Travels', 'KPN Travels'];
const trainNames = ['Shatabdi Express', 'Lalbagh Express', 'Brindavan Express', 'Double Decker Express', 'Chennai Mail'];
const busTypes = ['AC Sleeper', 'Non AC Sleeper', 'Volvo AC', 'Semi Sleeper'];

// Schedules (Hours of departure)
const flightHours = [6, 8, 10, 12, 14, 16, 18, 20];
const busHours = [5, 7, 9, 11, 13, 15, 17, 21];
const trainHours = [4, 6, 8, 10, 12, 14, 18, 22];

// Generate a random date spanning Today to Next 30 Days with a specific hour
const getRandomDateWithHour = (allowedHours) => {
  const date = new Date();
  const daysToAdd = getRandomInt(0, 30); // 0 = today, up to 30 days
  date.setDate(date.getDate() + daysToAdd);
  
  const hour = allowedHours[getRandomInt(0, allowedHours.length - 1)];
  // Random minute to make it realistic (00, 15, 30, 45)
  const minutes = [0, 15, 30, 45];
  const minute = minutes[getRandomInt(0, minutes.length - 1)];
  
  date.setHours(hour, minute, 0, 0);
  return date;
};

const seedData = async () => {
  try {
    // 1. Connect and Sync Database
    await sequelize.authenticate();
    console.log('Database connected.');
    await syncDatabase();

    // 2. Delete existing data
    console.log('Deleting existing records...');
    await Train.destroy({ where: {} });
    await Bus.destroy({ where: {} });
    await Flight.destroy({ where: {} });
    console.log('Cleared existing Train, Bus, and Flight data.');

    const trains = [];
    const buses = [];
    const flights = [];

    let trainCounter = 1;
    let flightCounter = 1;

    // 3. Generate Data (13 records per route -> 104 total per transport type)
    for (const route of routes) {
      for (let i = 0; i < 13; i++) {
        
        // --- TRAIN ---
        const trainDepDate = getRandomDateWithHour(trainHours);
        const trainDuration = getRandomInt(300, 840); // 5 to 14 hours
        const trainArrDate = new Date(trainDepDate.getTime() + trainDuration * 60000);
        trains.push({
          trainNumber: `12${1000 + trainCounter}`,
          trainName: `${route.source}-${route.destination} ${trainNames[getRandomInt(0, trainNames.length - 1)]}`,
          source: route.source,
          destination: route.destination,
          departureTime: trainDepDate,
          arrivalTime: trainArrDate,
          duration: trainDuration,
          price: getRandomInt(400, 2500),
          availableSeats: getRandomInt(50, 300)
        });
        trainCounter++;

        // --- BUS ---
        const busDepDate = getRandomDateWithHour(busHours);
        const busDuration = getRandomInt(360, 900); // 6 to 15 hours
        const busArrDate = new Date(busDepDate.getTime() + busDuration * 60000);
        buses.push({
          operatorName: busOperators[getRandomInt(0, busOperators.length - 1)],
          busType: busTypes[getRandomInt(0, busTypes.length - 1)],
          source: route.source,
          destination: route.destination,
          departureTime: busDepDate,
          arrivalTime: busArrDate,
          duration: busDuration,
          price: getRandomInt(500, 3500),
          availableSeats: getRandomInt(50, 300)
        });

        // --- FLIGHT ---
        const flightDepDate = getRandomDateWithHour(flightHours);
        const flightDuration = getRandomInt(60, 180); // 1 to 3 hours
        const flightArrDate = new Date(flightDepDate.getTime() + flightDuration * 60000);
        const airline = airlines[getRandomInt(0, airlines.length - 1)];
        flights.push({
          airlineName: airline,
          flightNumber: `${airline.substring(0, 2).toUpperCase()}-${1000 + flightCounter}`,
          source: route.source,
          destination: route.destination,
          departureTime: flightDepDate,
          arrivalTime: flightArrDate,
          duration: flightDuration,
          price: getRandomInt(2500, 15000),
          availableSeats: getRandomInt(50, 300)
        });
        flightCounter++;
      }
    }

    // 4. Bulk Insert
    console.log('Inserting new records...');
    await Train.bulkCreate(trains);
    await Bus.bulkCreate(buses);
    await Flight.bulkCreate(flights);

    console.log('====================================');
    console.log('Seed data inserted successfully!');
    console.log(`✅ Train Records Inserted: ${trains.length}`);
    console.log(`✅ Bus Records Inserted: ${buses.length}`);
    console.log(`✅ Flight Records Inserted: ${flights.length}`);
    console.log('====================================');
    
    process.exit(0);
  } catch (error) {
    console.error('Error executing seed script:', error);
    process.exit(1);
  }
};

seedData();
