const trainService = require('./train.service');

class TrainController {
  async searchTrains(req, res) {
    try {
      const searchParams = { ...req.body, ...req.query };

      const trains = await trainService.searchTrains(searchParams);
      
      res.status(200).json({ 
        status: 'success', 
        count: trains.length,
        data: trains 
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new TrainController();
