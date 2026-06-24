const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getUserById,
    updateUser
} = require("../controllers/authController");

const verifyToken =
    require("../middleware/verifyToken");

router.post(
    "/register",
    registerUser
);

router.post(
    "/login",
    loginUser
);

router.get(
    "/user/:id",
    verifyToken,
    getUserById
);

router.put(
    "/user/:id",
    verifyToken,
    updateUser
);

module.exports = router;