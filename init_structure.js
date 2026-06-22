const fs = require('fs');
const path = require('path');

const dirs = [
  'src/config',
  'src/models',
  'src/modules/Auth',
  'src/modules/User',
  'src/modules/AI',
  'src/modules/Chat',
  'src/modules/Train',
  'src/modules/Bus',
  'src/modules/Flight',
  'src/modules/Booking',
  'src/modules/Passenger',
  'src/modules/Payment',
  'src/modules/Ticket',
  'src/modules/Notification',
  'src/shared/middleware',
  'src/shared/validators',
  'src/shared/constants',
  'src/shared/utils',
  'src/shared/helpers',
  'src/routes',
  'uploads/tickets',
  'uploads/documents',
  'logs',
  'tests'
];

dirs.forEach(dir => {
  fs.mkdirSync(path.join(__dirname, dir), { recursive: true });
});

console.log('Enterprise structure created successfully!');
