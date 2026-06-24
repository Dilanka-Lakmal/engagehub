const supabase = require("../config/supabase");

// Create Notice
const createNotice = async (req, res) => {

    try {

        const { title, message } = req.body;

        const { data, error } =
            await supabase
                .from("notices")
                .insert([
                    {
                        title,
                        message
                    }
                ])
                .select();

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            message: "Notice created",
            data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

// Get Notices
const getNotices = async (req, res) => {

    try {

        const { data, error } =
            await supabase
                .from("notices")
                .select("*")
                .order("id", {
                    ascending: false
                });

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

// Delete Notice
const deleteNotice = async (req, res) => {

    try {

        const noticeId = req.params.id;

        await supabase
            .from("notices")
            .delete()
            .eq("id", noticeId);

        res.json({
            success: true,
            message: "Notice deleted"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

module.exports = {
    createNotice,
    getNotices,
    deleteNotice
};