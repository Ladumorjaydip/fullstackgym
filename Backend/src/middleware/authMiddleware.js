const jwt = require("jsonwebtoken");
const User = require("../Model/User");

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      if (!process.env.SECRET_KEY) {
        throw new Error("Server configuration error: SECRET_KEY not set");
      }
      const decoded = jwt.verify(token, process.env.SECRET_KEY);
      req.user = await User.findById(decoded.id || decoded._id).select("-password");
      if (!req.user) {
        res.status(401);
        return next(new Error("User no longer exists"));
      }
      return next();
    } catch (error) {
      res.status(401);
      return next(new Error("Not authorized, token failed"));
    }
  }

  if (!token) {
    res.status(401);
    return next(new Error("Not authorized, no token"));
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(401);
    return next(new Error("Not authorized as an admin"));
  }
};

const ownerOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === "admin" || req.user.role === "owner")) {
    next();
  } else {
    res.status(401);
    return next(new Error("Access denied. Owner or Admin role required."));
  }
};

module.exports = { protect, admin, ownerOrAdmin };
