const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const adminOnly = require("../middleware/adminOnly");

const { getWorkers, deleteWorker } = require("../controllers/workerController");

router.get(
    "/all",
    verifyToken,
    adminOnly,
    getWorkers
);

router.delete(
    "/:id",
    verifyToken,
    adminOnly,
    deleteWorker
);



module.exports = router;