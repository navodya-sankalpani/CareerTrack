const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

// USER REGISTRATION
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword],
            (err, result) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            message: "Email already registered"
                        });
                    }

                    return res.status(500).json({
                        message: "Registration failed"
                    });
                }

                res.status(201).json({
                    message: "Registration successful",
                    userId: result.insertId
                });
            }
        );

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
};

// USER LOGIN
exports.login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        });
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Login failed"
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const user = results[0];

            const validPassword = await bcrypt.compare(
                password,
                user.password
            );

            if (!validPassword) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
                { userId: user.user_id },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            res.json({
                message: "Login successful",
                token,
                user: {
                    id: user.user_id,
                    name: user.name,
                    email: user.email
                }
            });
        }
    );
};
// FORGOT PASSWORD
exports.forgotPassword = (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({
            message: "Email address is required"
        });
    }

    db.query(
        "SELECT user_id, name, email FROM users WHERE email = ?",
        [email],
        async (err, results) => {
            if (err) {
                console.error("Forgot password error:", err);
                return res.status(500).json({
                    message: "Something went wrong"
                });
            }

            // Always return a generic response for unknown emails
            if (results.length === 0) {
                return res.json({
                    message: "If an account exists with this email, a reset link will be sent."
                });
            }

            const user = results[0];

            // Generate a secure random token
            const resetToken = crypto.randomBytes(32).toString("hex");

            // Store only the hashed token
            const tokenHash = crypto
                .createHash("sha256")
                .update(resetToken)
                .digest("hex");

            // Token expires after 15 minutes
            const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

            db.query(
                "DELETE FROM password_resets WHERE user_id = ?",
                [user.user_id],
                (deleteErr) => {
                    if (deleteErr) {
                        console.error(deleteErr);
                        return res.status(500).json({
                            message: "Could not create reset link"
                        });
                    }

                    db.query(
                        `INSERT INTO password_resets
                        (user_id, token_hash, expires_at)
                        VALUES (?, ?, ?)`,
                        [user.user_id, tokenHash, expiresAt],
                        async (insertErr) => {
                            if (insertErr) {
                                console.error(insertErr);
                                return res.status(500).json({
                                    message: "Could not create reset link"
                                });
                            }

                            const resetLink =
                                `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

                            try {
                                await sendEmail(
                                    user.email,
                                    "CareerTrack Password Reset",
                                    `
                                    <h2>Hello ${user.name},</h2>
                                    <p>We received a request to reset your CareerTrack password.</p>
                                    <p>Click the link below to create a new password:</p>
                                    <a href="${resetLink}">Reset My Password</a>
                                    <p>This link expires in 15 minutes.</p>
                                    <p>If you did not request this, please ignore this email.</p>
                                    `
                                );

                                return res.json({
                                    message: "If an account exists with this email, a reset link will be sent."
                                });

                            } catch (emailError) {
                                console.error("Email sending failed:", emailError);

                                db.query(
                                    "DELETE FROM password_resets WHERE user_id = ?",
                                    [user.user_id]
                                );

                                return res.status(500).json({
                                    message: "Unable to send reset email. Please try again later."
                                });
                            }
                        }
                    );
                }
            );
        }
    );
};


// RESET PASSWORD
exports.resetPassword = (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
        return res.status(400).json({
            message: "Password must be at least 6 characters"
        });
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    db.query(
        `SELECT * FROM password_resets
         WHERE token_hash = ? AND expires_at > NOW()`,
        [tokenHash],
        async (err, results) => {
            if (err) {
                console.error("Reset password error:", err);
                return res.status(500).json({
                    message: "Something went wrong"
                });
            }

            if (results.length === 0) {
                return res.status(400).json({
                    message: "Reset link is invalid or expired"
                });
            }

            const resetRequest = results[0];

            try {
                const hashedPassword = await bcrypt.hash(password, 10);

                db.query(
                    "UPDATE users SET password = ? WHERE user_id = ?",
                    [hashedPassword, resetRequest.user_id],
                    (updateErr) => {
                        if (updateErr) {
                            console.error(updateErr);
                            return res.status(500).json({
                                message: "Could not update password"
                            });
                        }

                        // Delete token after successful password change
                        db.query(
                            "DELETE FROM password_resets WHERE id = ?",
                            [resetRequest.id],
                            (deleteErr) => {
                                if (deleteErr) {
                                    console.error(deleteErr);
                                }

                                return res.json({
                                    message: "Password reset successful. Please log in."
                                });
                            }
                        );
                    }
                );

            } catch (error) {
                console.error(error);
                return res.status(500).json({
                    message: "Could not reset password"
                });
            }
        }
    );
};