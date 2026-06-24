const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const supabase = require("../config/supabase");

// REGISTER
const registerUser = async (req, res) => {

    try {

       const {
    full_name,
    email,
    password,
    
    facebook_name,
    bank_name,
    branch_name,
    account_holder,
    account_number
} = req.body;

        if (!full_name || !email || !password) {

            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });

        }

        const { data: existingUser } = await supabase
            .from("users")
            .select("*")
            .eq("email", email)
            .single();

        if (existingUser) {

            return res.status(400).json({
                success: false,
                message: "Email already exists"
            });

        }

        // Hash password
        const hashedPassword =
            await bcrypt.hash(password, 10);

        const { data, error } = await supabase
            .from("users")
            .insert([
{
    full_name,
    email,
    password: hashedPassword,
    role: "worker",

    facebook_name,
    bank_name,
    branch_name,
    account_holder,
    account_number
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
            message: "User registered successfully",
           
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

// LOGIN
const loginUser = async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        const { data: user, error } = await supabase
            .from("users")
            .select("*")
            .eq("email", email)
            .single();

        if (error || !user) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });

        }

        const passwordMatch =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!passwordMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });

        }

      const token = jwt.sign(
    {
        id: user.id,
        role: user.role
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "7d"
    }
);

res.json({
    success: true,
    message: "Login successful",
    token,
    user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
    }
});

    } catch (err) {

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

};

const getUserById = async (req, res) => {

    if (
        req.user.id != req.params.id &&
        req.user.role !== "admin"
    ) {

        return res.status(403).json({
            success: false,
            message: "Access denied"
        });

    }

    try {

        const userId = req.params.id;

        const { data, error } = await supabase
            .from("users")
            .select(`
                id,
                full_name,
                email,
                role,
                facebook_name,
                bank_name,
                branch_name,
                account_holder,
                account_number,
                created_at
            `)
            .eq("id", userId)
            .single();

        if (error) {

            return res.status(404).json({
                success: false,
                message: "User not found"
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


const updateUser = async (req, res) => {

    if (
    req.user.id != req.params.id &&
    req.user.role !== "admin"
) {

    return res.status(403).json({
        success: false,
        message: "Access denied"
    });

}
   
    try {

        const userId = req.params.id;

        const {
            full_name,
            facebook_name,
            bank_name,
            branch_name,
            account_holder,
            account_number
        } = req.body;

        const { data, error } = await supabase
            .from("users")
            .update({
                full_name,
                facebook_name,
                bank_name,
                branch_name,
                account_holder,
                account_number
            })
            .eq("id", userId)
            .select();

        if (error) {

            return res.status(500).json({
                success: false,
                error: error.message
            });

        }

        res.json({
            success: true,
            message: "Profile updated successfully",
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
    registerUser,
    loginUser,
    getUserById,
    updateUser
};