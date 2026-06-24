const supabase = require("../config/supabase");

// GET ALL WORKERS

const getWorkers = async (req, res) => {

    try {

        const { data, error } = await supabase
            .from("users")
            .select(`
                id,
                full_name,
                email,
                facebook_name
            `)
            .eq("role", "worker")
            .order("id", { ascending: false });

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

const deleteWorker = async (req, res) => {

    try {

        const workerId = req.params.id;

        const { error } = await supabase
            .from("users")
            .delete()
            .eq("id", workerId)
            .eq("role", "worker");

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            message: "Worker deleted successfully"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};



module.exports = {
    getWorkers,
    deleteWorker
};