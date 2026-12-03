const db = require("../config/db");

// CREATE APPLICATION
exports.createApplication = (req, res) => {
    const userId = req.user.userId;

    const {
    company_name,
    website,
    location,
    position,
    job_type,
    status,
    applied_date,
    notes,
    follow_up_date
} = req.body;

    if (!company_name || !position) {
        return res.status(400).json({
            message: "Company name and position are required"
        });
    }

    db.query(
        "INSERT INTO companies (user_id, company_name, website, location) VALUES (?, ?, ?, ?)",
        [userId, company_name, website || null, location || null],
        (err, companyResult) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to create company"
                });
            }

            const companyId = companyResult.insertId;

            db.query(
                `INSERT INTO applications
                (user_id, company_id, position, job_type, status, applied_date, notes,follow_up_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    userId,
                    companyId,
                    position,
                    job_type || "Internship",
                    status || "Applied",
                    applied_date || null,
                    notes || null,
                    follow_up_date || null
                ],
                (err, result) => {
                    if (err) {
                        return res.status(500).json({
                            message: "Failed to create application"
                        });
                    }

                    res.status(201).json({
                        message: "Application created successfully",
                        applicationId: result.insertId
                    });
                }
            );
        }
    );
};

// GET ALL APPLICATIONS
exports.getApplications = (req, res) => {
    const userId = req.user.userId;

    db.query(
        `SELECT a.*, c.company_name, c.website, c.location
         FROM applications a
         JOIN companies c ON a.company_id = c.company_id
         WHERE a.user_id = ?
         ORDER BY a.created_at DESC`,
        [userId],
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to retrieve applications"
                });
            }

            res.json(results);
        }
    );
};
exports.updateApplication = (req, res) => {
    const userId = req.user.userId;
    const applicationId = req.params.id;

    const {
        position,
        job_type,
        status,
        applied_date,
        notes,
        follow_up_date,
        followed_up
    } = req.body;

    db.query(
        `UPDATE applications
         SET position = ?, job_type = ?, status = ?,
             applied_date = ?, notes = ?, follow_up_date = ?, followed_up = ?
         WHERE application_id = ? AND user_id = ?`,
        [
            position,
            job_type,
            status,
            applied_date || null,
            notes || null,
            follow_up_date || null,
            followed_up ? 1:0,
            applicationId,
            userId
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to update application"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Application not found"
                });
            }

            res.json({
                message: "Application updated successfully"
            });
        }
    );
};
exports.deleteApplication = (req, res) => {
    const userId = req.user.userId;
    const applicationId = req.params.id;

    db.query(
        `DELETE FROM applications
         WHERE application_id = ? AND user_id = ?`,
        [applicationId, userId],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to delete application"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Application not found"
                });
            }

            res.json({
                message: "Application deleted successfully"
            });
        }
    );
};