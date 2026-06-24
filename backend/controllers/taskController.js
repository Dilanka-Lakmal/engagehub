const supabase = require("../config/supabase");

// CREATE TASK
const createTask = async (req, res) => {

    try {

        const {
            title,
            task_type,
            post_link,
            payment,
            required_workers
        } = req.body;

        if (
            !title ||
            !task_type ||
            !post_link ||
            !payment ||
            !required_workers
        ) {

            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });

        }

        const { data, error } =
            await supabase
                .from("tasks")
                .insert([
                    {
                        title,
                        task_type,
                        post_link,
                        payment,
                        required_workers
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
            message: "Task created successfully",
            data
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

// GET ALL TASKS
const getTasks = async (req, res) => {

    try {

        const { data: tasks, error } =
            await supabase
                .from("tasks")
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

        const { data: submissions } =
            await supabase
                .from("submissions")
                .select("task_id,status");

        const tasksWithReserved =
            tasks.map(task => {

                const reservedWorkers =
                    submissions.filter(sub =>
                        sub.task_id === task.id &&
                        (
                            sub.status === "Started" ||
                            sub.status === "Approved"
                        )
                    ).length;

                return {
                    ...task,
                    reserved_workers: reservedWorkers
                };

            });

        res.json({
            success: true,
            data: tasksWithReserved
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};
const deleteTask = async (req, res) => {

    try {

        const taskId =
            req.params.id;

        const { error } =
            await supabase
                .from("tasks")
                .delete()
                .eq("id", taskId);

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

module.exports = {
    createTask,
    getTasks,
    deleteTask
};