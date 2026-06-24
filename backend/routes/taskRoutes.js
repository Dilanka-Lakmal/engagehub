const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/verifyToken");
const adminOnly = require("../middleware/adminOnly");


const {
    createTask,
    getTasks,
    deleteTask
} = require("../controllers/taskController");

router.post(
    "/create",
    verifyToken,
    adminOnly,
    createTask
);

router.get(
    "/all",
    verifyToken,
    getTasks
);

router.delete(
    "/delete/:id",
    verifyToken,
    adminOnly,
    deleteTask
);

module.exports = router;