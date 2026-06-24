const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const adminOnly = require("../middleware/adminOnly");


const {
    startTask,
    completeTask,
    getSubmissions,
    getWorkerSubmissions,
    approveSubmission,
    rejectSubmission,
    deleteWorkerTask,
    getWalletHistory,
     deleteSubmission,
     getMySubmissions
} = require("../controllers/submissionController");



router.post(
    "/approve/:id",
    verifyToken,
    adminOnly,
    approveSubmission
);

router.post(
    "/reject/:id",
    verifyToken,
    adminOnly,
    rejectSubmission
);

router.delete(
    "/admin/:id",
    verifyToken,
    adminOnly,
    deleteSubmission
);

router.get(
    "/all",
    verifyToken,
    adminOnly,
    getSubmissions
);

router.post(
    "/start",
    verifyToken,
    startTask
);

router.put(
    "/complete",
    verifyToken,
    completeTask
);

router.delete(
    "/worker/:id",
    verifyToken,
    deleteWorkerTask
);

router.get(
    "/wallet/:workerId",
    verifyToken,
    getWalletHistory
);

router.get(
    "/worker/:workerId",
    verifyToken,
    getWorkerSubmissions
);

router.get(
    "/mine",
    verifyToken,
    getMySubmissions
);

module.exports = router;