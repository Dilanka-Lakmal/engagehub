const express = require("express");

const router = express.Router();

const verifyToken =
    require("../middleware/verifyToken");

const adminOnly =
    require("../middleware/adminOnly");

const {
    createNotice,
    getNotices,
    deleteNotice
} = require("../controllers/noticeController");

// Workers + Admins
router.get(
    "/all",
    verifyToken,
    getNotices
);

// Admin only
router.post(
    "/create",
    verifyToken,
    adminOnly,
    createNotice
);

// Admin only
router.delete(
    "/delete/:id",
    verifyToken,
    adminOnly,
    deleteNotice
);

module.exports = router;