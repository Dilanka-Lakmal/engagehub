const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes =
    require("./routes/authRoutes");
const taskRoutes =
    require("./routes/taskRoutes");

const submissionRoutes =
    require("./routes/submissionRoutes");

const walletRoutes =
    require("./routes/walletRoutes");

const withdrawRoutes =
    require("./routes/withdrawRoutes");

const adminRoutes =
    require("./routes/adminRoutes");

const workerRoutes =
    require("./routes/workerRoutes");

const noticeRoutes =
    require("./routes/noticeRoutes");




const app = express();

app.use(cors());
app.use(express.json());

app.use(
    "/api/auth",
    authRoutes
);
app.use(
    "/api/tasks",
    taskRoutes
);

app.use(
    "/api/submissions",
    submissionRoutes
);

app.use(
    "/api/wallet",
    walletRoutes
);

app.use(
    "/api/withdraw",
    withdrawRoutes
);

app.use(
    "/api/admin",
    adminRoutes
);

app.use(
    "/api/workers",
    workerRoutes
);

app.use(
    "/api/notices",
    noticeRoutes
);

app.get("/", (req, res) => {

    res.json({
        message: "EngageHub API Running"
    });

});

const PORT =
    process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `Server running on port ${PORT}`
    );

});