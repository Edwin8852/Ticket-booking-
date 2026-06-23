const { sequelize } = require('../config/db');

async function migrate() {
  const queryInterface = sequelize.getQueryInterface();
  try {
    console.log('Starting explicit schema migrations...');

    // 1. Update User Table
    await queryInterface.changeColumn('users', 'mobile', {
      type: sequelize.Sequelize.STRING,
      allowNull: false,
      unique: true
    });
    await queryInterface.addIndex('users', ['email'], { unique: true });
    await queryInterface.addIndex('users', ['mobile'], { unique: true });

    // 2. Update Train Table
    await queryInterface.changeColumn('trains', 'trainNumber', {
      type: sequelize.Sequelize.STRING,
      allowNull: false,
      unique: true
    });
    await queryInterface.changeColumn('trains', 'availableSeats', {
      type: sequelize.Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 100
    });
    await queryInterface.addIndex('trains', ['trainNumber'], { unique: true });

    // 3. Update Bus Table
    await queryInterface.changeColumn('buses', 'availableSeats', {
      type: sequelize.Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 40
    });

    // 4. Update Flight Table
    await queryInterface.changeColumn('flights', 'flightNumber', {
      type: sequelize.Sequelize.STRING,
      allowNull: false,
      unique: true
    });
    await queryInterface.changeColumn('flights', 'availableSeats', {
      type: sequelize.Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 150
    });
    await queryInterface.addIndex('flights', ['flightNumber'], { unique: true });

    // 5. Update Booking Table
    await queryInterface.addConstraint('bookings', {
      fields: ['userId'],
      type: 'foreign key',
      name: 'bookings_userId_fkey',
      references: {
        table: 'users',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
    await queryInterface.addIndex('bookings', ['pnr'], { unique: true });

    // 6. Update Payment Table
    await queryInterface.addConstraint('payments', {
      fields: ['bookingId'],
      type: 'foreign key',
      name: 'payments_bookingId_fkey',
      references: {
        table: 'bookings',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    // 7. Update Ticket Table
    await queryInterface.addConstraint('tickets', {
      fields: ['bookingId'],
      type: 'foreign key',
      name: 'tickets_bookingId_fkey',
      references: {
        table: 'bookings',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
    await queryInterface.addIndex('tickets', ['ticketNumber'], { unique: true });

    console.log('✅ Migration applied successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.log('Note: If constraints/indexes already exist, this is expected.');
    process.exit(1);
  }
}

migrate();
