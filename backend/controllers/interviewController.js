const db = require("../config/db");

const isFutureInterviewDate = (value) => {
    if (typeof value !== "string") {
        return false;
    }

    const match = value.match(
        /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/
    );

    if (!match) {
        return false;
    }

    const [, year, month, day, hour, minute, second = "0"] = match;
    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute),
        Number(second)
    );

    return (
        date.getFullYear() === Number(year) &&
        date.getMonth() === Number(month) - 1 &&
        date.getDate() === Number(day) &&
        date.getHours() === Number(hour) &&
        date.getMinutes() === Number(minute) &&
        date.getSeconds() === Number(second) &&
        date.getTime() > Date.now()
    );
};

// GET ALL INTERVIEWS
exports.getInterviews = (req, res) => {
    const userId = req.user.userId;

    const sql = `
        SELECT 
            interviews.*,
            applications.position,
            companies.company_name
        FROM interviews
        JOIN applications
            ON interviews.application_id = applications.application_id
        JOIN companies
            ON applications.company_id = companies.company_id
        WHERE applications.user_id = ?
        ORDER BY interviews.interview_date ASC
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to retrieve interviews"
            });
        }

        res.json(results);
    });
};

// ADD INTERVIEW
exports.addInterview = (req, res) => {
    const userId = req.user.userId;

    const {
        application_id,
        interview_date,
        location,
        notes
    } = req.body;

    if (!application_id || !interview_date) {
        return res.status(400).json({
            message: "Application and interview date are required"
        });
    }

    if (!isFutureInterviewDate(interview_date)) {
        return res.status(400).json({
            message: "Interview date and time must be a valid future date"
        });
    }

    const checkSql = `
        SELECT application_id
        FROM applications
        WHERE application_id = ? AND user_id = ?
    `;

    db.query(checkSql, [application_id, userId], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to verify application"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const insertSql = `
            INSERT INTO interviews
            (application_id, interview_date, location, notes)
            VALUES (?, ?, ?, ?)
        `;

        db.query(
            insertSql,
            [
                application_id,
                interview_date,
                location || null,
                notes || null
            ],
            (insertErr, result) => {
                if (insertErr) {
                    return res.status(500).json({
                        message: "Failed to schedule interview"
                    });
                }

                res.status(201).json({
                    message: "Interview scheduled successfully",
                    interview_id: result.insertId
                });
            }
        );
    });
};
// UPDATE INTERVIEW
exports.updateInterview = (req, res) => {
    const userId = req.user.userId;
    const interviewId = req.params.id;

    const {
        application_id,
        interview_date,
        location,
        notes
    } = req.body;

    if (!application_id || !interview_date) {
        return res.status(400).json({
            message: "Application and interview date are required"
        });
    }

    if (!isFutureInterviewDate(interview_date)) {
        return res.status(400).json({
            message: "Interview date and time must be a valid future date"
        });
    }

    const checkSql = `
        SELECT application_id
        FROM applications
        WHERE application_id = ? AND user_id = ?
    `;

    db.query(checkSql, [application_id, userId], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to verify application"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const updateSql = `
            UPDATE interviews
            JOIN applications
                ON interviews.application_id = applications.application_id
            SET
                interviews.application_id = ?,
                interviews.interview_date = ?,
                interviews.location = ?,
                interviews.notes = ?
            WHERE interviews.interview_id = ?
            AND applications.user_id = ?
        `;

        db.query(
            updateSql,
            [
                application_id,
                interview_date,
                location || null,
                notes || null,
                interviewId,
                userId
            ],
            (updateErr, result) => {
                if (updateErr) {
                    return res.status(500).json({
                        message: "Failed to update interview"
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: "Interview not found"
                    });
                }

                res.json({
                    message: "Interview updated successfully"
                });
            }
        );
    });
};
// DELETE INTERVIEW
exports.deleteInterview = (req, res) => {
    const userId = req.user.userId;
    const interviewId = req.params.id;

    const sql = `
        DELETE interviews
        FROM interviews
        JOIN applications
            ON interviews.application_id = applications.application_id
        WHERE interviews.interview_id = ?
        AND applications.user_id = ?
    `;

    db.query(sql, [interviewId, userId], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to delete interview"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        res.json({
            message: "Interview deleted successfully"
        });
    });
};