const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const adminOnly = require("../middleware/adminOnly");


const {
    createWithdrawRequest,
    getWithdrawRequests,
    approveWithdrawRequest,
    rejectWithdrawRequest,
    getUserWithdrawRequests
} = require("../controllers/withdrawController");


router.post(
    "/request",
    verifyToken,
    createWithdrawRequest
);

router.get(
    "/all",
    verifyToken,
    adminOnly,
    getWithdrawRequests
);

router.post(
    "/approve/:id",
    verifyToken,
    adminOnly,
    approveWithdrawRequest
);

router.post(
    "/reject/:id",
    verifyToken,
    adminOnly,
    rejectWithdrawRequest
);

router.get(
    "/user/:userId",
    verifyToken,
    getUserWithdrawRequests
);

module.exports = router;