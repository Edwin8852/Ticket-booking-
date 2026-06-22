const authService = require('./auth.service');

class AuthController {
  async register(req, res) {
    try {
      const user = await authService.register(req.body);
      res.status(201).json({
        status: 'success',
        message: 'User registered successfully',
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
        }
      });
    } catch (error) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const { user, token } = await authService.login(email, password);
      res.status(200).json({
        status: 'success',
        message: 'Login successful',
        data: {
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          }
        }
      });
    } catch (error) {
      res.status(401).json({ status: 'error', message: error.message });
    }
  }

  async logout(req, res) {
    // JWT is stateless. To "logout", the client must discard the token.
    // For enhanced security, we could implement a blacklist or token revocation.
    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully. Please clear your token locally.'
    });
  }
}

module.exports = new AuthController();
