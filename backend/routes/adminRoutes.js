const express = require("express");
const router = express.Router(); // ✅ Added this line

// Middleware imports
const verifyToken = require("../middleware/verifyToken");
const adminOnly = require("../middleware/adminOnly");

// Controller import (Make sure to adjust the path to your actual controller file!)
const { getDashboardStats } = require("../controllers/adminController"); 

router.get(
    "/stats",
    verifyToken,
    adminOnly,
    getDashboardStats
);

module.exports = router;