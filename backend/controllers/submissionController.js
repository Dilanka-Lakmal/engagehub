const supabase = require("../config/supabase");

// START TASK
const startTask = async (req, res) => {

    try {

        const { task_id } = req.body;

const worker_id = req.user.id;

const { data: user } = await supabase
    .from("users")
    .select("facebook_name")
    .eq("id", worker_id)
    .single();

       const { data: submissions } = await supabase
    .from("submissions")
    .select("*")
    .eq("task_id", task_id)
    .eq("worker_id", worker_id);

const hasActiveSubmission =
    submissions.some(sub =>
        sub.status === "Started" ||
        sub.status === "Completed" ||
        sub.status === "Approved"
    );

if (hasActiveSubmission) {

    return res.status(400).json({
        success: false,
        message: "You already completed or started this task"
    });

}

        const { data: task, error: taskError } =
            await supabase
                .from("tasks")
                .select("*")
                .eq("id", task_id)
                .single();

        if (taskError || !task) {

            return res.status(404).json({
                success: false,
                message: "Task not found"
            });

        }
        if (task.status !== "active") {

    return res.status(400).json({
        success: false,
        message: "Task is not active"
    });

}
const { data: reservedSubmissions } =
    await supabase
        .from("submissions")
        .select("*")
        .eq("task_id", task_id);

const reservedWorkers =
    reservedSubmissions.filter(sub =>
        sub.status === "Started" ||
        sub.status === "Approved"
    ).length;

if (
    reservedWorkers >=
    task.required_workers
) {

    return res.status(400).json({
        success: false,
        message: "No worker slots available"
    });

}

        const { data, error } = await supabase
            .from("submissions")
            .insert([
                {
                    task_id,
                    worker_id,
                    facebook_name: user.facebook_name,
                    payment: task.payment,
                    status: "Started"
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
            message: "Task started successfully",
            data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};


const completeTask = async (req, res) => {

    try {

        const {
            submission_id
        } = req.body;

        const { data: submission } =
    await supabase
        .from("submissions")
        .select("*")
        .eq("id", submission_id)
        .single();

if (!submission) {

    return res.status(404).json({
        success: false,
        message: "Submission not found"
    });

}

if (
    submission.worker_id != req.user.id
) {

    return res.status(403).json({
        success:false,
        message:"Access denied"
    });

}

if (submission.status !== "Started") {

    return res.status(400).json({
        success:false,
        message:"Invalid submission status"
    });

}

        const { data, error } = await supabase
            .from("submissions")
            .update({
                status: "Completed"
            })
            .eq("id", submission_id)
            .select();

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            message: "Task completed successfully",
            data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

const approveSubmission = async (req, res) => {

    try {

        const submissionId = req.params.id;

        // Find submission

        const { data: submission, error: findError } =
            await supabase
                .from("submissions")
                .select("*")
                .eq("id", submissionId)
                .single();

        if (findError || !submission) {

            return res.status(404).json({
                success: false,
                message: "Submission not found"
            });

        }

        // Update submission status

        const { error: updateError } =
            await supabase
                .from("submissions")
                .update({
                    status: "Approved"
                })
                .eq("id", submissionId);

        if (updateError) {

            return res.status(500).json({
                success: false,
                error: updateError.message
            });

        }

        // Get task

        const { data: task } =
            await supabase
                .from("tasks")
                .select("*")
                .eq("id", submission.task_id)
                .single();

        // Increase completed workers

const newCompletedWorkers =
    task.completed_workers + 1;

let newStatus = "active";

if (
    newCompletedWorkers >=
    task.required_workers
) {
    newStatus = "Completed";
}

await supabase
    .from("tasks")
    .update({
        completed_workers:
            newCompletedWorkers,
        status:
            newStatus
    })
    .eq("id", task.id);

        // Find wallet

        const { data: wallet } =
            await supabase
                .from("wallets")
                .select("*")
                .eq("user_id", submission.worker_id)
                .single();


        if (wallet) {

            await supabase
                .from("wallets")
                .update({
                    balance:
                        Number(wallet.balance) +
                        Number(submission.payment)
                })
                .eq("user_id", submission.worker_id);

        } else {

            await supabase
                .from("wallets")
                .insert([
                    {
                        user_id: submission.worker_id,
                        balance: submission.payment
                    }
                ]);

        }

        res.json({
            success: true,
            message: "Submission approved"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

// Reject submissions

const rejectSubmission = async (req, res) => {

    try {

        const submissionId = req.params.id;

        const { error } = await supabase
            .from("submissions")
            .update({
                status: "Rejected"
            })
            .eq("id", submissionId);

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            message: "Submission rejected"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

// GET ALL SUBMISSIONS
const getSubmissions = async (req, res) => {

    try {

        const { data, error } = await supabase
    .from("submissions")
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

const deleteWorkerTask = async (req, res) => {

    try {

        const submissionId =
            req.params.id;

        const {
            data: submission
        } = await supabase
            .from("submissions")
            .select("*")
            .eq("id", submissionId)
            .single();

        if (!submission) {

    return res.status(404).json({
        success: false,
        message: "Submission not found"
    });

}

if (
    submission.worker_id != req.user.id
) {

    return res.status(403).json({
        success: false,
        message: "Access denied"
    });

}

        if (submission.status === "Started") {

            await supabase
                .from("submissions")
                .delete()
                .eq("id", submissionId);

        } else {

            await supabase
                .from("submissions")
                .update({
                    worker_hidden: true
                })
                .eq("id", submissionId);

        }

        res.json({
            success: true,
            message: "Task removed"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

const getWalletHistory = async (req, res) => {

    try {

        const workerId = req.user.id;

        const { data, error } = await supabase
            .from("submissions")
            .select("*")
            .eq("worker_id", workerId)
            .eq("status", "Approved")
            .order("id", {
                ascending: false
            })
            .limit(50);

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

const deleteSubmission = async (req, res) => {

    try {

        const submissionId = req.params.id;

        const { error } = await supabase
            .from("submissions")
            .delete()
            .eq("id", submissionId);

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            message: "Submission deleted successfully"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

const getWorkerSubmissions = async (req, res) => {

    const workerId = req.params.workerId;

    const { data, error } =
        await supabase
            .from("submissions")
            .select("*")
            .eq("worker_id", workerId);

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

};

const getMySubmissions = async (req, res) => {

    try {

        const { data, error } =
            await supabase
                .from("submissions")
                .select("*")
                .eq("worker_id", req.user.id);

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
     
};