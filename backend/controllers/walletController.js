const supabase = require("../config/supabase");

const getWallet = async (req, res) => {

    try {

        const userId = req.user.id;

        const { data, error } = await supabase
            .from("wallets")
            .select("*")
            .eq("user_id", userId)
            .single();

        if (error && error.code !== "PGRST116") {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            balance: data ? data.balance : 0
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

module.exports = {
    getWallet
};