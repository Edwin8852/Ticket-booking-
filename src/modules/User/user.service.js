const bcrypt = require('bcrypt');
const { User } = require('../../models');

class UserService {
  async getProfile(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] } // Do not return the password hash
    });
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async updateProfile(userId, data) {
    const { name, mobile } = data;
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    // Only allow updating specific fields
    if (name) user.name = name;
    if (mobile) user.mobile = mobile;

    await user.save();
    
    // Return updated user without password
    const updatedUser = user.toJSON();
    delete updatedUser.password;
    
    return updatedUser;
  }

  async changePassword(userId, oldPassword, newPassword) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const validPassword = await bcrypt.compare(oldPassword, user.password);
    if (!validPassword) {
      throw new Error('Invalid current password');
    }

    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    user.password = newPasswordHash;
    await user.save();

    return true;
  }
  async getMyTrips(userId) {
    const { Booking } = require('../../models');
    
    const bookings = await Booking.findAll({
      where: { userId }
    });

    const now = new Date();
    
    let upcomingTrips = 0;
    let completedTrips = 0;
    let cancelledTrips = 0;

    bookings.forEach(booking => {
      if (booking.bookingStatus === 'Cancelled') {
        cancelledTrips++;
      } else {
        const departureTime = new Date(booking.transportDetails.departureTime);
        if (departureTime > now) {
          upcomingTrips++;
        } else {
          completedTrips++;
        }
      }
    });

    return {
      totalTrips: bookings.length,
      upcomingTrips,
      completedTrips,
      cancelledTrips
    };
  }
}

module.exports = new UserService();
