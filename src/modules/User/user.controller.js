const userService = require('./user.service');

class UserController {
  async getProfile(req, res) {
    try {
      const userId = req.user.id; // Extracted from JWT middleware
      const profile = await userService.getProfile(userId);
      res.status(200).json({ status: 'success', data: profile });
    } catch (error) {
      res.status(404).json({ status: 'error', message: error.message });
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const updatedProfile = await userService.updateProfile(userId, req.body);
      res.status(200).json({ 
        status: 'success', 
        message: 'Profile updated successfully', 
        data: updatedProfile 
      });
    } catch (error) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async changePassword(req, res) {
    try {
      const userId = req.user.id;
      const { oldPassword, newPassword } = req.body;
      
      if (!oldPassword || !newPassword) {
        return res.status(400).json({ status: 'error', message: 'Old and new passwords are required' });
      }

      await userService.changePassword(userId, oldPassword, newPassword);
      
      res.status(200).json({ 
        status: 'success', 
        message: 'Password changed successfully' 
      });
    } catch (error) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }
  async getMyTrips(req, res) {
    try {
      const userId = req.user.id;
      const trips = await userService.getMyTrips(userId);
      res.status(200).json(trips);
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new UserController();
