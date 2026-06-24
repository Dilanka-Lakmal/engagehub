const supabase = require("../config/supabase");

// CREATE WITHDRAW REQUEST

const createWithdrawRequest = async (req, res) => {

    try {

const { amount } = req.body;

const user_id =
    req.user.id;

        if (Number(amount) <= 0) {

    return res.status(400).json({
        success: false,
        message: "Invalid withdrawal amount"
    });

}

        if (!user_id) {

    return res.status(400).json({
        success: false,
        message: "User ID is required"
    });

}

        // Get user details

        const { data: user, error: userError } =
            await supabase
                .from("users")
                .select("*")
                .eq("id", user_id)
                .single();

        
        if (userError || !user) {

            return res.status(404).json({
                success: false,
                message: "User not found"
            });

        }

        if (
    !user.bank_name ||
    !user.branch_name ||
    !user.account_holder ||
    !user.account_number
) {

    return res.status(400).json({
        success: false,
        message: "Please complete your bank details first"
    });

}



        const { data: wallet } =
    await supabase
        .from("wallets")
        .select("*")
        .eq("user_id", user_id)
        .single();

if (!wallet) {

    return res.status(404).json({
        success: false,
        message: "Wallet not found"
    });

}

if (Number(wallet.balance) < Number(amount)) {

    return res.status(400).json({
        success: false,
        message: "Insufficient balance"
    });

}

const { data: pendingRequests } =
    await supabase
        .from("withdraw_requests")
        .select("*")
        .eq("user_id", user_id)
        .eq("status", "Pending");

if (pendingRequests.length > 0) {

    return res.status(400).json({
        success: false,
        message: "You already have a pending withdrawal request"
    });

}

        // Create withdrawal request

        const { data, error } = await supabase
            .from("withdraw_requests")
            .insert([
                {
                    user_id,
                    amount,
                    status: "Pending",

                    bank_name:
                        user.bank_name,

                    branch_name:
                        user.branch_name,

                    account_holder:
                        user.account_holder,

                    account_number:
                        user.account_number
                }
            ])
            .select();

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.status(201).json({
            success: true,
            message: "Withdrawal request created",
            data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};
// GET ALL REQUESTS

const getWithdrawRequests = async (req, res) => {

    try {

       const { data, error } = await supabase
    .from("withdraw_requests")
    .select("*")
    .eq("status", "Pending")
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

const approveWithdrawRequest = async (req, res) => {

    try {

        const requestId = req.params.id;

        // Find request

        const { data: request, error: requestError } =
            await supabase
                .from("withdraw_requests")
                .select("*")
                .eq("id", requestId)
                .single();

        if (requestError || !request) {

            return res.status(404).json({
                success: false,
                message: "Request not found"
            });

        }

        if (request.status !== "Pending") {

    return res.status(400).json({
        success: false,
        message: "Request already processed"
    });

}

        // Find wallet

        const { data: wallet } =
            await supabase
                .from("wallets")
                .select("*")
                .eq("user_id", request.user_id)
                .single();

        if (!wallet) {

            return res.status(400).json({
                success: false,
                message: "Wallet not found"
            });

        }

        if (Number(wallet.balance) < Number(request.amount)) {

            return res.status(400).json({
                success: false,
                message: "Insufficient balance"
            });

        }

        // Deduct balance

        await supabase
            .from("wallets")
            .update({
                balance:
                    Number(wallet.balance) -
                    Number(request.amount)
            })
            .eq("user_id", request.user_id);

        // Update request status

        await supabase
            .from("withdraw_requests")
            .update({
                status: "Approved"
            })
            .eq("id", requestId);

        res.json({
            success: true,
            message: "Withdrawal approved"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

const rejectWithdrawRequest = async (req, res) => {

    try {

        const requestId = req.params.id;

        await supabase
            .from("withdraw_requests")
            .update({
                status: "Rejected"
            })
            .eq("id", requestId);

        res.json({
            success: true,
            message: "Withdrawal rejected"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

// const getUserWithdrawRequests = async (req, res) => {

//     try {

//         const userId = req.params.userId;

//         const { data, error } =
//             await supabase
//                 .from("withdraw_requests")
//                 .select("*")
//                 .eq("user_id", userId)
//                 .order("id", {
//                     ascending: false
//                 });

//         if (error) {

//             return res.status(500).json({
//                 success: false,
//                 error: error.message
//             });

//         }

//         res.json({
//             success: true,
//             data
//         });

//     } catch (err) {

//         res.status(500).json({
//             success: false,
//             error: err.message
//         });

//     }

// };

const getUserWithdrawRequests = async (req, res) => {

    try {

        const userId = req.params.userId;

        const { data, error } = await supabase
            .from("withdraw_requests")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", {
                ascending: false
            })
            .limit(10);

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

module.exports = {
    createWithdrawRequest,
    getWithdrawRequests,
    getUserWithdrawRequests,
    approveWithdrawRequest,
    rejectWithdrawRequest
};