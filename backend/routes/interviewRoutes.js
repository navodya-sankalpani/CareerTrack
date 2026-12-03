const express = require("express");
const router = express.Router();

const {
    getInterviews,
    addInterview,
    updateInterview,
    deleteInterview
} = require("../controllers/interviewController");

const protect = require("../middleware/authMiddleware");

// Get all interviews
router.get("/", protect, getInterviews);

// Update an interview
router.put("/:id", protect, updateInterview);

// Schedule an interview
router.post("/", protect, addInterview);

// Delete an interview
router.delete("/:id", protect, deleteInterview);

module.exports = router;