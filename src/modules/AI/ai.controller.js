const aiService = require('./ai.service');

class AIController {
  async processChat(req, res) {
    try {
      const { message } = req.body;
      
      if (!message) {
        return res.status(400).json({ status: 'error', message: 'Message is required' });
      }

      const response = await aiService.handleFullInteraction(message);
      
      res.status(200).json({
        status: 'success',
        data: response
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }

  async recommend(req, res) {
    try {
      const { searchResults, userPreferences } = req.body;
      const recommendation = await aiService.generateRecommendation(searchResults, userPreferences);
      
      res.status(200).json({
        status: 'success',
        data: { recommendation }
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
  async planner(req, res) {
    try {
      const { message } = req.body;
      if (!message) return res.status(400).json({ status: 'error', message: 'Message is required' });
      
      const recommendation = await aiService.processPlanner(message);
      res.status(200).json({ status: 'success', recommendation });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }

  async compare(req, res) {
    try {
      const { source, destination } = req.body;
      if (!source || !destination) {
        return res.status(400).json({ status: 'error', message: 'Source and destination are required' });
      }
      
      const comparison = await aiService.processCompare(source, destination);
      res.status(200).json({ status: 'success', ...comparison });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new AIController();
