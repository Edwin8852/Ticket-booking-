const busService = require('./bus.service');

class BusController {
  async searchBuses(req, res) {
    try {
      const searchParams = { ...req.body, ...req.query };

      const buses = await busService.searchBuses(searchParams);
      
      res.status(200).json({ 
        status: 'success', 
        count: buses.length,
        data: buses 
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new BusController();
