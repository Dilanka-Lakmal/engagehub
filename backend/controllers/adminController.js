const supabase = require("../config/supabase");

const getDashboardStats = async (req, res) => {

    try {

        const { count: workers } =
            await supabase
                .from("users")
                .select("*", { count: "exact", head: true })
                .eq("role", "worker");

        const { count: tasks } =
         await supabase
        .from("tasks")
        .select("*", {
            count: "exact",
            head: true
        })
        .eq("status", "active");

        const { count: submissions } =
        await supabase
        .from("submissions")
        .select("*", {
            count: "exact",
            head: true
        })
        .eq("status", "Started");

        const { count: withdrawals } =
            await supabase
                .from("withdraw_requests")
                .select("*", { count: "exact", head: true })
                .eq("status", "Pending");

        res.json({
            success: true,
            data: {
                workers,
                tasks,
                submissions,
                withdrawals
            }
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

module.exports = {
    getDashboardStats
};