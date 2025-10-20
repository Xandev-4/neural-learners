// src/models/User.js
import mongoose from "mongoose";

// Step 1: Define the blueprint (schema)
const userSchema = new mongoose.Schema(
  {
    // Name field
    name: {
      type: String, // Must be text
      required: true, // Can't be empty
      trim: true, // Remove extra spaces
    },

    // Email field
    email: {
      type: String,
      required: true,
      unique: true, // No duplicate emails allowed
      lowercase: true, // Store as lowercase (john@email.com = JOHN@email.com)
      trim: true,
    },

    // Password field (we'll store the hashed version, not the real password!)
    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    // Step 2: Add automatic timestamps
    timestamps: true, // Automatically adds "createdAt" and "updatedAt" fields
  },
);

// Step 3: Create the model from the schema
const User = mongoose.model("User", userSchema);

// Step 4: Export it so other files can use it
export default User;
