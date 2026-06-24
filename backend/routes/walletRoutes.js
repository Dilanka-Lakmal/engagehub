const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");


const {
    getWallet
} = require("../controllers/walletController");


router.get(
    "/me",
    verifyToken,
    getWallet
);

module.exports = router;