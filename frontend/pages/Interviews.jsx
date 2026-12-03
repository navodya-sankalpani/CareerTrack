
import { useEffect, useState } from "react";
import { useTheme } from "../src/context/ThemeContext";
import { Link } from "react-router-dom";
import {
    LayoutDashboard,
    BriefcaseBusiness,
    CalendarDays,
    Building2,
    LogOut,
    Plus,
    Trash2,
    Pencil,
    MapPin,
    Clock,
    FileText
} from "lucide-react";

import API from "../services/api";

const getMinInterviewDateTime = () => {
    const nextMinute = (Math.floor(Date.now() / 60000) + 1) * 60000;
    const localDate = new Date(
        nextMinute - new Date().getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
};

function Interviews() {
    const { theme, toggleTheme } = useTheme();
    const [interviews, setInterviews] = useState([]);
    const [applications, setApplications] = useState([]);

    const [form, setForm] = useState({
        application_id: "",
        interview_date: "",
        location: "",
        notes: ""
    });

    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const minInterviewDateTime = getMinInterviewDateTime();

    // Calculate interview statistics
    const upcomingCount = interviews.filter(
        (item) => new Date(item.interview_date) >= new Date()
    ).length;

    const completedCount = interviews.length - upcomingCount;

    // Load interviews and applications
    const loadData = async () => {
        try {
            const [interviewResponse, applicationResponse] =
                await Promise.all([
                    API.get("/interviews"),
                    API.get("/applications")
                ]);

            setInterviews(interviewResponse.data);
            setApplications(applicationResponse.data);
        } catch (err) {
            console.error("Error loading data:", err);
            setError("Unable to load interviews. Please log in again.");
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Handle form inputs
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
        setError("");
    };

    // Reset form
    const resetForm = () => {
        setForm({
            application_id: "",
            interview_date: "",
            location: "",
            notes: ""
        });

        setEditingId(null);
        setMessage("");
        setError("");
    };

    // Edit interview
    const handleEdit = (interview) => {
        const date = new Date(interview.interview_date);

        const localDate = new Date(
            date.getTime() - date.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16);

        setForm({
            application_id: String(interview.application_id),
            interview_date: localDate,
            location: interview.location || "",
            notes: interview.notes || ""
        });

        setEditingId(interview.interview_id);
        setMessage("Editing interview...");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Add or update interview
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (!form.application_id) {
            setError("Please select an application.");
            return;
        }

        if (!form.interview_date) {
            setError("Please select an interview date and time.");
            return;
        }

        const selectedDate = new Date(form.interview_date);

        if (Number.isNaN(selectedDate.getTime())) {
            setError("Please enter a valid interview date and time.");
            return;
        }

        if (selectedDate <= new Date()) {
            setError("Interview date and time cannot be in the past.");
            return;
        }

        setLoading(true);

        try {
            if (editingId) {
                await API.put(`/interviews/${editingId}`, form);
                setMessage("Interview updated successfully!");
            } else {
                await API.post("/interviews", form);
                setMessage("Interview scheduled successfully!");
            }

            setForm({
                application_id: "",
                interview_date: "",
                location: "",
                notes: ""
            });

            setEditingId(null);
            await loadData();
        } catch (err) {
            console.error("Error saving interview:", err);
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };
    // Delete interview
    const deleteInterview = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this interview?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/interviews/${id}`);

            setMessage("Interview deleted successfully!");
            setError("");

            if (editingId === id) {
                resetForm();
            }

            await loadData();
        } catch (err) {
            console.error("Error deleting interview:", err);
            setError("Unable to delete interview.");
        }
    };

    // Format date
    const formatDate = (date) => {
        const interviewDate = new Date(date);

        if (Number.isNaN(interviewDate.getTime())) {
            return "Date unavailable";
        }

        return new Intl.DateTimeFormat(undefined, {
            dateStyle: "full",
            timeStyle: "short"
        }).format(interviewDate);
    };

    return (
        <div className="dashboard-container">

            {/* Sidebar */}
            <aside className="sidebar">
                <h2 className="logo">CareerTrack</h2>

                <nav>
                    <Link to="/dashboard">
                        <LayoutDashboard size={20} />
                        Dashboard
                    </Link>

                    <Link to="/dashboard#applications">
                        <BriefcaseBusiness size={20} />
                        Applications
                    </Link>

                    <Link to="/companies">
                        <Building2 size={20} />
                        Companies
                    </Link>

                    <Link to="/interviews" className="active">
                        <CalendarDays size={20} />
                        Interviews
                    </Link>
                </nav>

                <Link
                    to="/login"
                    className="logout-link"
                    onClick={() => {
                        localStorage.removeItem("token");
                    }}
                >
                    <LogOut size={20} />
                    Logout
                </Link>
            </aside>

            {/* Main Content */}
            <main className="dashboard-main">

                {/* Header */}
               <div className="dashboard-header">
    <div>
        <h1>Interview Management</h1>
        <p>Manage and prepare for your upcoming interviews.</p>
    </div>

    <div className="header-actions">
        <button
            className="theme-toggle"
            onClick={toggleTheme}
            type="button"
        >
            {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </button>
    </div>
</div>

                {/* Statistics */}
                <div className="interview-stats">

                    <div className="interview-stat-card">
                        <div className="stat-icon purple">
                            <CalendarDays size={24} />
                        </div>

                        <div>
                            <p>Total Interviews</p>
                            <h2>{interviews.length}</h2>
                        </div>
                    </div>

                    <div className="interview-stat-card">
                        <div className="stat-icon blue">
                            <Clock size={24} />
                        </div>

                        <div>
                            <p>Upcoming Interviews</p>
                            <h2>{upcomingCount}</h2>
                        </div>
                    </div>

                    <div className="interview-stat-card">
                        <div className="stat-icon green">
                            <BriefcaseBusiness size={24} />
                        </div>

                        <div>
                            <p>Completed Interviews</p>
                            <h2>{completedCount}</h2>
                        </div>
                    </div>

                </div>

                {/* Messages */}
                {message && (
                    <div className="success-message" role="status">
        
                     {message}
                    </div>
                )}

                {error && (
                    <div className="error-message" role="alert">
                        {error}
                    </div>
                )}

                {/* Interview Form */}
                <section className="dashboard-card">

                    <div className="section-header">
                        <div>
                            <h2>
                                {editingId
                                    ? "Update Interview"
                                    : "Schedule New Interview"}
                            </h2>

                            <p>
                                Add or update your interview details.
                            </p>
                        </div>

                        <CalendarDays size={26} />
                    </div>

                    <form
                        className="interview-form"
                        onSubmit={handleSubmit}
                    >

                        <label htmlFor="application_id">
                            Select Application
                        </label>

                        <select
                            id="application_id"
                            name="application_id"
                            value={form.application_id}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Choose an application
                            </option>

                            {applications.map((application) => (
                                <option
                                    key={application.application_id}
                                    value={application.application_id}
                                >
                                    {application.position}
                                    {application.company_name
                                        ? ` - ${application.company_name}`
                                        : ""}
                                </option>
                            ))}
                        </select>

                        <label htmlFor="interview_date">
                            Interview Date and Time
                        </label>
                        <p className="date-hint" id="interview-date-help">
                            Choose a future date and time in your local timezone.
                        </p>

                        <input
                            type="datetime-local"
                            id="interview_date"
                            name="interview_date"
                            value={form.interview_date}
                            onChange={handleChange}
                            min={minInterviewDateTime}
                            aria-describedby="interview-date-help"
                            required
                        />

                        <label htmlFor="location">
                            Interview Location
                        </label>

                        <input
                            id="location"
                            type="text"
                            name="location"
                            placeholder="Enter interview location or meeting link"
                            value={form.location}
                            onChange={handleChange}
                        />

                        <label htmlFor="notes">
                            Preparation Notes
                        </label>

                        <textarea
                            id="notes"
                            name="notes"
                            placeholder="Add interview preparation notes..."
                            rows="4"
                            value={form.notes}
                            onChange={handleChange}
                        />

                        <div className="form-actions">

                            <button
                                type="submit"
                                disabled={loading}
                            >
                                <Plus size={18} />

                                {loading
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Interview"
                                        : "Schedule Interview"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="cancel-edit-btn"
                                    onClick={resetForm}
                                >
                                    Cancel Editing
                                </button>
                            )}

                        </div>

                    </form>
                </section>

                {/* Interview List */}
                <section className="dashboard-card">

                    <div className="section-header">
                        <div>
                            <h2>Scheduled Interviews</h2>
                            <p>View and manage your interviews.</p>
                        </div>

                        <span className="interview-count">
                            {interviews.length} Interviews
                        </span>
                    </div>

                    {interviews.length === 0 ? (

                        <div className="empty-interviews">
                            <CalendarDays size={45} />

                            <h3>No interviews scheduled yet</h3>

                            <p>
                                Schedule your first interview using the
                                form above.
                            </p>
                        </div>

                    ) : (

                        <div className="interview-list">

                            {interviews.map((interview) => (

                                <div
                                    className="interview-item"
                                    key={interview.interview_id}
                                >

                                    <div className="interview-details">

                                        <h3>
                                            {interview.position ||
                                                "Interview"}
                                        </h3>

                                        <p className="interview-company">
                                            {interview.company_name ||
                                                "Company not specified"}
                                        </p>

                                        <p className="interview-date">
                                            <CalendarDays size={16} />
                                            <time dateTime={interview.interview_date}>
                                                {formatDate(interview.interview_date)}
                                            </time>
                                        </p>

                                        {interview.location && (
                                            <p>
                                                <MapPin size={16} />
                                                {interview.location}
                                            </p>
                                        )}

                                        {interview.notes && (
                                            <p>
                                                <FileText size={16} />
                                                {interview.notes}
                                            </p>
                                        )}

                                    </div>

                                    <div className="interview-actions">

                                        <button
                                            type="button"
                                            className="edit-btn"
                                            onClick={() =>
                                                handleEdit(interview)
                                            }
                                            title="Edit interview"
                                        >
                                            <Pencil size={18} />
                                        </button>

                                        <button
                                            type="button"
                                            className="delete-button"
                                            onClick={() =>
                                                deleteInterview(
                                                    interview.interview_id
                                                )
                                            }
                                            title="Delete interview"
                                        >
                                            <Trash2 size={18} />
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>
        </div>
    );
}

export default Interviews;
