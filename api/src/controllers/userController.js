export class UserController {
  static getMe(req, res) {
    res.json({ user: req.user });
  }
  
  static healthCheck(req, res) {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString() 
    });
  }
}