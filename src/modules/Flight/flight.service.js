const { Flight } = require('../../models');
const { Op } = require('sequelize');

class FlightService {
  async searchFlights(searchParams) {
    const { source, destination, travelDate, minPrice, maxPrice, sortBy } = searchParams;

    // Base filters
    const whereClause = {
      source: { [Op.iLike]: `%${source}%` },
      destination: { [Op.iLike]: `%${destination}%` },
      availableSeats: { [Op.gt]: 0 }
    };

    // Date Filter: from start of travelDate to end of travelDate
    if (travelDate) {
      const startDate = new Date(travelDate);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(travelDate);
      endDate.setHours(23, 59, 59, 999);
      whereClause.departureTime = { [Op.between]: [startDate, endDate] };
    }

    // Price Filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      whereClause.price = {};
      if (minPrice !== undefined) whereClause.price[Op.gte] = minPrice;
      if (maxPrice !== undefined) whereClause.price[Op.lte] = maxPrice;
    }

    // Sorting logic
    let orderClause = [['price', 'ASC']]; // Default: Lowest Price
    if (sortBy === 'Highest Price') orderClause = [['price', 'DESC']];
    if (sortBy === 'Earliest Departure') orderClause = [['departureTime', 'ASC']];
    if (sortBy === 'Fastest Route') orderClause = [['duration', 'ASC']];

    const flights = await Flight.findAll({
      where: whereClause,
      order: orderClause
    });

    return flights;
  }
}

module.exports = new FlightService();
