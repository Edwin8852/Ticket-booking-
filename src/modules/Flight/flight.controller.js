const flightService = require('./flight.service');

class FlightController {
  async searchFlights(req, res) {
    try {
      const searchParams = { ...req.body, ...req.query };

      const flights = await flightService.searchFlights(searchParams);
      
      res.status(200).json({ 
        status: 'success', 
        count: flights.length,
        data: flights 
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new FlightController();
