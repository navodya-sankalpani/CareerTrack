const db = require("../config/db");

// Get all companies belonging to the logged-in user
exports.getCompanies = (req, res) => {
    const userId = req.user.userId;

    db.query(
        "SELECT * FROM companies WHERE user_id = ? ORDER BY company_id DESC",
        [userId],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to retrieve companies"
                });
            }

            res.json(results);
        }
    );
};

// Add a new company
exports.addCompany = (req, res) => {
    const userId = req.user.userId;
    const { company_name, website, location } = req.body;

    if (!company_name || !company_name.trim()) {
        return res.status(400).json({
            message: "Company name is required"
        });
    }

    db.query(
        "INSERT INTO companies (user_id, company_name, website, location) VALUES (?, ?, ?, ?)",
        [userId, company_name.trim(), website || null, location || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to add company"
                });
            }

            res.status(201).json({
                message: "Company added successfully",
                company_id: result.insertId
            });
        }
    );
};

// Update a company
exports.updateCompany = (req, res) => {
    const userId = req.user.userId;
    const companyId = req.params.id;
    const { company_name, website, location } = req.body;

    if (!company_name || !company_name.trim()) {
        return res.status(400).json({
            message: "Company name is required"
        });
    }

    db.query(
        "UPDATE companies SET company_name = ?, website = ?, location = ? WHERE company_id = ? AND user_id = ?",
        [company_name.trim(), website || null, location || null, companyId, userId],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to update company"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Company not found"
                });
            }

            res.json({
                message: "Company updated successfully"
            });
        }
    );
};

// Delete a company
exports.deleteCompany = (req, res) => {
    const userId = req.user.userId;
    const companyId = req.params.id;

    db.query(
        "SELECT COUNT(*) AS total FROM applications WHERE company_id = ? AND user_id = ?",
        [companyId, userId],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to check company applications"
                });
            }

            if (results[0].total > 0) {
                return res.status(409).json({
                    message: "Cannot delete this company because it has associated applications."
                });
            }

            db.query(
                "DELETE FROM companies WHERE company_id = ? AND user_id = ?",
                [companyId, userId],
                (deleteErr, result) => {
                    if (deleteErr) {
                        return res.status(500).json({
                            message: "Failed to delete company"
                        });
                    }

                    if (result.affectedRows === 0) {
                        return res.status(404).json({
                            message: "Company not found"
                        });
                    }

                    res.json({
                        message: "Company deleted successfully"
                    });
                }
            );
        }
    );
};