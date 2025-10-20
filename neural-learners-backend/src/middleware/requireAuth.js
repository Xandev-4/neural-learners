// src/middleware/requireAuth.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// This is the "security guard" function
export const requireAuth = async (req, res, next) => {
  try {
    // Step 1: Get the token from the cookie
    const token = req.cookies?.nl_token;

    // Step 2: If no token exists, user is not logged in
    if (!token) {
      return res.status(401).json({
        error: "Unauthorized - Please login first",
      });
    }

    // Step 3: Verify the token is valid and not expired
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Step 4: Get the user from the database
    const user = await User.findById(payload.sub);

    // Step 5: If user doesn't exist, token is invalid
    if (!user) {
      return res.status(401).json({
        error: "Unauthorized - User not found",
      });
    }

    // Step 6: Attach user info to the request
    // Now any route can access req.user to know who's logged in!
    req.user = {
      id: user._id,
      email: user.email,
      name: user.name,
    };

    // Step 7: Allow the request to continue to the route
    next();
  } catch (error) {
    // If JWT verification fails or any other error
    console.error("Auth middleware error:", error);
    return res.status(401).json({
      error: "Unauthorized - Invalid token",
    });
  }
};
