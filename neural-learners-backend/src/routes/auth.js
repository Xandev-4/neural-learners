// src/routes/auth.js
import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Profile from "../models/Profile.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// ========================================
// REGISTER ROUTE
// ========================================
router.post("/register", async (req, res) => {
  try {
    // Step 1: Get data from the request body
    const { name, email, password } = req.body;

    // Step 2: Validate that all fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Please provide all fields" });
    }

    // Step 3: Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: "Email already registered" });
    }

    // Step 4: Hash the password (scramble it for security!)
    const passwordHash = await bcrypt.hash(password, 12);

    // Step 5: Create new user in database
    const newUser = await User.create({
      name,
      email,
      passwordHash, // Save the scrambled version, NOT the real password
    });

    // Step 5.5: Auto-create empty profile for new user
    await Profile.create({
      userId: newUser._id,
      // other fields will use defaults from Profile model.
    });

    // Step 6: Create a login token (JWT)
    const token = jwt.sign(
      { sub: newUser._id, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }, // Token expires in 7 days
    );

    // Step 7: Send token as a cookie
    res.cookie("nl_token", token, {
      httpOnly: true, // JavaScript can't access this cookie (security!)
      secure: false, // Set to true in production (HTTPS only)
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });

    // Step 8: Send success response
    res.status(201).json({
      message: "Registration successful",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Server error. Please try again." });
  }
});

// ========================================
// LOGIN ROUTE (we'll add this next!)
// ========================================
router.post("/login", async (req, res) => {
  try {
    // Step 1: Get email and password from request
    const { email, password } = req.body;

    // Step 2: Check if both fields are provided
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Please provide email and password" });
    }

    // Step 3: Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Step 4: Compare password with stored hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Step 5: Create login token
    const token = jwt.sign(
      { sub: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    // Step 6: Send token as cookie
    res.cookie("nl_token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Step 7: Send success response
    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Server error. Please try again." });
  }
});

// ========================================
// LOGOUT ROUTE
// ========================================
router.post("/logout", (req, res) => {
  res.clearCookie("nl_token");
  res.json({ message: "Logout successful" });
});

// ========================================
// GET CURRENT USER (Protected Route)
// ========================================
// Add this route BEFORE export default router;
router.get("/me", requireAuth, async (req, res) => {
  // Because of requireAuth middleware, req.user is guaranteed to exist here!
  res.json({
    user: req.user, // Send back the logged-in user's info
  });
});

// ========================================
// UPDATE USER INFO (name, email)
// ========================================
router.patch("/me", requireAuth, async (req, res) => {
  try {
    const { name, email } = req.body;

    // Find and update user
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true },
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "User updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ error: "Failed to update user" });
  }
});

export default router;
