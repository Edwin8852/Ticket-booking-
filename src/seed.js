const { connectDB } = require('./config/db');
const { Train, Bus, Flight, syncDatabase } = require('./models');

const generateDate = (offsetHours) => {
  const date = new Date('2026-06-30T00:00:00Z');
  date.setHours(date.getHours() + offsetHours);
  return date;
};

const seedData = async () => {
  try {
    await connectDB();
    await syncDatabase();

    // Clear existing data
    await Train.destroy({ where: {} });
    await Bus.destroy({ where: {} });
    await Flight.destroy({ where: {} });
    console.log('Cleared existing transport data.');

    // 1. TRAIN RECORDS (20+)
    const trains = [];
    const trainRoutes = [
      { src: 'Chennai', dest: 'Bangalore', type: 'Shatabdi', dur: 300, price: 1200 },
      { src: 'Chennai', dest: 'Coimbatore', type: 'Vande Bharat', dur: 360, price: 1400 },
      { src: 'Chennai', dest: 'Madurai', type: 'Express', dur: 480, price: 900 },
      { src: 'Bangalore', dest: 'Chennai', type: 'Shatabdi', dur: 300, price: 1200 },
      { src: 'Bangalore', dest: 'Hyderabad', type: 'Rajdhani', dur: 720, price: 2100 },
      { src: 'Hyderabad', dest: 'Chennai', type: 'Express', dur: 840, price: 1500 },
    ];
    let counter = 1;
    for (const route of trainRoutes) {
      for (let i = 0; i < 4; i++) {
        const tNumber = `${12000 + counter}`;
        const seats = i % 4 === 0 ? 0 : Math.floor(Math.random() * 200) + 50; // Every 4th train is sold out
        trains.push({
          trainNumber: tNumber,
          trainName: `${route.src}-${route.dest} ${route.type}`,
          trainType: route.type,
          source: route.src,
          destination: route.dest,
          departureTime: generateDate(6 + i * 4),
          arrivalTime: generateDate(6 + i * 4 + (route.dur / 60)),
          duration: route.dur,
          price: route.price + (i * 150),
          availableSeats: seats
        });
        counter++;
      }
    }
    await Train.bulkCreate(trains);

    // 2. BUS RECORDS (20+)
    const buses = [];
    const busRoutes = [
      { src: 'Chennai', dest: 'Bangalore', type: 'Volvo AC Sleeper', dur: 420, price: 1500 },
      { src: 'Chennai', dest: 'Coimbatore', type: 'Non-AC Seater', dur: 540, price: 600 },
      { src: 'Chennai', dest: 'Madurai', type: 'AC Semi-Sleeper', dur: 480, price: 1100 },
      { src: 'Bangalore', dest: 'Chennai', type: 'Volvo AC Sleeper', dur: 420, price: 1500 },
      { src: 'Bangalore', dest: 'Hyderabad', type: 'Non-AC Sleeper', dur: 600, price: 900 },
      { src: 'Hyderabad', dest: 'Chennai', type: 'Volvo AC Seater', dur: 660, price: 1300 },
    ];
    const operators = ['Kallada Travels', 'SRS Travels', 'National Travels', 'VRL Travels'];
    counter = 1;
    for (const route of busRoutes) {
      for (let i = 0; i < 4; i++) {
        const seats = i % 3 === 0 ? 0 : Math.floor(Math.random() * 40) + 10; // Every 3rd bus is sold out
        buses.push({
          operatorName: operators[i % operators.length],
          busType: route.type,
          source: route.src,
          destination: route.dest,
          departureTime: generateDate(18 + i * 2), // Evening/Night departures
          arrivalTime: generateDate(18 + i * 2 + (route.dur / 60)),
          duration: route.dur,
          price: route.price - (i * 100),
          availableSeats: seats
        });
        counter++;
      }
    }
    await Bus.bulkCreate(buses);

    // 3. FLIGHT RECORDS (20+)
    const flights = [];
    const flightRoutes = [
      { src: 'Chennai', dest: 'Bangalore', dur: 60, price: 3500 },
      { src: 'Chennai', dest: 'Coimbatore', dur: 55, price: 2800 },
      { src: 'Chennai', dest: 'Madurai', dur: 50, price: 3000 },
      { src: 'Bangalore', dest: 'Chennai', dur: 60, price: 3400 },
      { src: 'Bangalore', dest: 'Hyderabad', dur: 75, price: 4100 },
      { src: 'Hyderabad', dest: 'Chennai', dur: 80, price: 4200 },
    ];
    const airlines = ['IndiGo', 'Air India', 'Vistara', 'SpiceJet', 'Akasa Air'];
    counter = 1;
    for (const route of flightRoutes) {
      for (let i = 0; i < 4; i++) {
        const seats = i === 1 ? 0 : Math.floor(Math.random() * 100) + 20; // 1 flight per route sold out
        const airline = airlines[i % airlines.length];
        flights.push({
          airlineName: airline,
          flightNumber: `${airline.substring(0,2).toUpperCase()}-${100 + counter}`,
          source: route.src,
          destination: route.dest,
          departureTime: generateDate(5 + i * 3), // Morning to Evening departures
          arrivalTime: generateDate(5 + i * 3 + (route.dur / 60)),
          duration: route.dur,
          price: route.price + (Math.random() * 1000),
          availableSeats: seats
        });
        counter++;
      }
    }
    await Flight.bulkCreate(flights);

    console.log(`Seed data inserted successfully!`);
    console.log(`Trains inserted: ${trains.length}`);
    console.log(`Buses inserted: ${buses.length}`);
    console.log(`Flights inserted: ${flights.length}`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
