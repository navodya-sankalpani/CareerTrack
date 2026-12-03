
import { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { useNavigate, Link } from "react-router-dom";
import {
    LayoutDashboard,
    BriefcaseBusiness,
    CalendarDays,
    Building2,
    LogOut,
    Plus,
    UserRound,
    Trash2,
    Pencil,
    Search,
    X,
    CheckCircle,
    XCircle,
    Clock
} from "lucide-react";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";
import API from "../../services/api";

function getApplicationTimeline(appliedDate) {
    const applied = new Date(
        String(appliedDate).slice(0, 10) + "T00:00:00"
    );

    if (isNaN(applied.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysSince = Math.floor(
        (today - applied) / (1000 * 60 * 60 * 24)
    );

    const followUp = new Date(applied);
    followUp.setDate(followUp.getDate() + 7);

    return {
        daysSince,
        followUpDate: followUp.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }),
        followUpStatus:
            daysSince >= 7 ? "Follow-up due" : "Follow-up upcoming"
    };
}
function Dashboard() {
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        company_name: "",
        position: "",
        job_type: "Internship",
        status: "Applied",
        applied_date: "",
        notes: "",
        follow_up_date: "",
        followed_up: false

    };

    const [formData, setFormData] = useState(emptyForm);

    // FETCH APPLICATIONS
    const fetchApplications = async () => {
        try {
            const response = await API.get("/applications");
            setApplications(response.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load applications."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        fetchApplications();
    }, []);

    // FORM INPUT HANDLER
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // ADD APPLICATION
const handleAddApplication = async (e) => {
    e.preventDefault();

    // Form validation
    if (
        !formData.company_name?.trim() ||
        !formData.position?.trim() ||
        !formData.job_type ||
        !formData.status ||
        !formData.applied_date
    ) {
        setError("Please fill in all required fields.");
        return;
    }

    try {
        setError("");

        await API.post("/applications", formData);

        setFormData(emptyForm);
        setShowForm(false);
        await fetchApplications();

    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Failed to add application."
        );
    }
};

    // START EDITING
    const startEditing = (app) => {
        setEditingId(app.application_id);

        setFormData({
            company_name: app.company_name || "",
            position: app.position || "",
            job_type: app.job_type || "Internship",
            status: app.status || "Applied",
            applied_date: app.applied_date
                ? String(app.applied_date).slice(0, 10)
                : "",
            notes: app.notes || "",
            follow_up_date: app.follow_up_date
                ? String(app.follow_up_date).slice(0, 10)
                : "",
            followed_up: Boolean(app.followed_up)
        });

        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // UPDATE APPLICATION
    const handleUpdateApplication = async (e) => {
        e.preventDefault();

        try {
            await API.put(`/applications/${editingId}`, {
                position: formData.position,
                job_type: formData.job_type,
                status: formData.status,
                applied_date: formData.applied_date || null,
                notes: formData.notes,
                follow_up_date: formData.follow_up_date || null,
                followed_up: formData.followed_up
            });

            setEditingId(null);
            setFormData(emptyForm);
            setShowForm(false);

            await fetchApplications();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to update application."
            );
        }
    };

    // CANCEL FORM
    const handleCancel = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData(emptyForm);
    };

    // DELETE APPLICATION
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this application?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/applications/${id}`);
            await fetchApplications();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to delete application."
            );
        }
    };
const handleFollowUpToggle = async (app) => {
    try {
        await API.put(`/applications/${app.application_id}`, {
            position: app.position,
            job_type: app.job_type,
            status: app.status,
            applied_date: app.applied_date
                ? String(app.applied_date).slice(0, 10)
                : null,
            notes: app.notes || "",
            follow_up_date: app.follow_up_date
                ? String(app.follow_up_date).slice(0, 10)
                : null,
            followed_up: !Boolean(app.followed_up)
        });

        await fetchApplications();

    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Failed to update follow-up status."
        );
    }
};

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    // DASHBOARD STATISTICS
    const totalApplications = applications.length;

    const interviewCount = applications.filter(
        app => app.status === "Interview"
    ).length;

    const companyCount = new Set(
        applications.map(app => app.company_name).filter(Boolean)
    ).size;

    const selectedCount = applications.filter(
        app => app.status === "Selected"
    ).length;

    const appliedCount = applications.filter(
        app => app.status === "Applied"
    ).length;

    const rejectedCount = applications.filter(
        app => app.status === "Rejected"
    ).length;
    const statusChartData = [
    { name: "Applied", value: appliedCount, color: "#6366f1" },
    { name: "Interview", value: interviewCount, color: "#0ea5e9" },
    { name: "Selected", value: selectedCount, color: "#22c55e" },
    { name: "Rejected", value: rejectedCount, color: "#ef4444" }
];

const jobTypeData = [
    {
        name: "Internship",
        applications: applications.filter(
            app => app.job_type === "Internship"
        ).length
    },
    {
        name: "Full-time",
        applications: applications.filter(
            app => app.job_type === "Full-time"
        ).length
    },
    {
        name: "Part-time",
        applications: applications.filter(
            app => app.job_type === "Part-time"
        ).length
    }
];

    const getPercentage = (count) => {
        return totalApplications
            ? Math.round((count / totalApplications) * 100)
            : 0;
    };

    // SEARCH APPLICATIONS
    const filteredApplications = applications.filter(app => {
        const query = search.toLowerCase();

        return (
            app.position?.toLowerCase().includes(query) ||
            app.company_name?.toLowerCase().includes(query) ||
            app.status?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="dashboard">

            {/* SIDEBAR */}
            <aside className="sidebar">

                <h2>CareerTrack</h2>

                <nav>
                    <Link to="/dashboard" className="active">
                        <LayoutDashboard size={19} />
                        Dashboard
                    </Link>

                    <Link to="/dashboard#applications">
                        <BriefcaseBusiness size={19} />
                        Applications
                    </Link>

                    <Link to="/companies">
                        <Building2 size={19} />
                        Companies
                    </Link>

                    <Link to="/interviews">
                        <CalendarDays size={19} />
                        Interviews
                    </Link>
                </nav>

                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </aside>

            {/* MAIN DASHBOARD */}
            <main className="dashboard-main">

                {/* HEADER */}
                <header className="dashboard-header">

    <div>
        <h1>Dashboard</h1>
        <p>
            Welcome back, {user.name || "User"}!
        </p>
    </div>

    <div className="header-actions">

        <button
            className="theme-toggle"
            onClick={toggleTheme}
            type="button"
            title={'Switch to ${theme === "light" ? "dark" : "light"} mode'}
        >
            {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </button>

        <div className="profile-icon">
            <UserRound />
        </div>

    </div>

</header>

                

                {error && (
                    <p className="error-message" role="alert">
                        {error}
                    </p>
                )}

                {/* STATISTICS */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <BriefcaseBusiness />
                        <h3>Total Applications</h3>
                        <h2>{totalApplications}</h2>
                    </div>

                    <div className="stat-card">
                        <CalendarDays />
                        <h3>Interviews</h3>
                        <h2>{interviewCount}</h2>
                    </div>

                    <div className="stat-card">
                        <Building2 />
                        <h3>Companies</h3>
                        <h2>{companyCount}</h2>
                    </div>

                    <div className="stat-card">
                        <UserRound />
                        <h3>Selected</h3>
                        <h2>{selectedCount}</h2>
                    </div>

                </section>

                {/* APPLICATION STATUS OVERVIEW */}
                <section className="status-overview">

                    <div className="section-heading">
                        <div>
                            <h2>Application Status Overview</h2>
                            <p>Track the progress of your applications.</p>
                        </div>
                    </div>

                    <div className="status-overview-grid">

                        <div className="status-overview-card">
                            <div className="status-overview-title">
                                <Clock size={19} />
                                <span>Applied</span>
                            </div>

                            <h2>{appliedCount}</h2>

                            <div className="status-progress">
                                <div
                                    style={{
                                        width: `${getPercentage(appliedCount)}%`
                                    }}
                                />
                            </div>

                            <small>{getPercentage(appliedCount)}% of applications</small>
                        </div>

                        <div className="status-overview-card">
                            <div className="status-overview-title">
                                <CalendarDays size={19} />
                                <span>Interview</span>
                            </div>

                            <h2>{interviewCount}</h2>

                            <div className="status-progress">
                                <div
                                    style={{
                                        width: `${getPercentage(interviewCount)}%`
                                    }}
                                />
                            </div>

                            <small>{getPercentage(interviewCount)}% of applications</small>
                        </div>

                        <div className="status-overview-card">
                            <div className="status-overview-title">
                                <CheckCircle size={19} />
                                <span>Selected</span>
                            </div>

                            <h2>{selectedCount}</h2>

                            <div className="status-progress">
                                <div
                                    style={{
                                        width: `${getPercentage(selectedCount)}%`
                                    }}
                                />
                            </div>

                            <small>{getPercentage(selectedCount)}% of applications</small>
                        </div>

                        <div className="status-overview-card">
                            <div className="status-overview-title">
                                <XCircle size={19} />
                                <span>Rejected</span>
                            </div>

                            <h2>{rejectedCount}</h2>

                            <div className="status-progress">
                                <div
                                    style={{
                                        width: `${getPercentage(rejectedCount)}%`
                                    }}
                                />
                            </div>

                            <small>{getPercentage(rejectedCount)}% of applications</small>
                        </div>

                    </div>
                </section>

{/* APPLICATION ANALYTICS */}
<section className="analytics-section">

    <div className="section-heading">
        <div>
            <h2>Application Analytics</h2>
            <p>Visualize your job application progress.</p>
        </div>
    </div>

    <div className="charts-grid">

        {/* PIE CHART */}
        <div className="chart-card">
            <h3>Application Status</h3>

            {totalApplications === 0 ? (
                <p className="chart-empty">
                    Add applications to view your chart.
                </p>
            ) : (
                <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                        <Pie
                            data={statusChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={90}
                            label
                        >
                            {statusChartData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.color}
                                />
                            ))}
                        </Pie>

                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            )}
        </div>

        {/* BAR CHART */}
        <div className="chart-card">
            <h3>Applications by Job Type</h3>

            {totalApplications === 0 ? (
                <p className="chart-empty">
                    Add applications to view your chart.
                </p>
            ) : (
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={jobTypeData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />

                        <Bar
                            dataKey="applications"
                            fill="#6366f1"
                            radius={[8, 8, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>

    </div>
</section>


                {/* APPLICATIONS */}
                <section
                    className="applications-section"
                    id="applications"
                >

                    <div className="section-heading">

                        <div>
                            <h2>Recent Applications</h2>
                            <p>
                                Keep track of your career opportunities.
                            </p>
                        </div>

                        <button
                            className="add-btn"
                            onClick={() => {
                                if (showForm) {
                                    handleCancel();
                                } else {
                                    setEditingId(null);
                                    setFormData(emptyForm);
                                    setShowForm(true);
                                }
                            }}
                        >
                            {showForm ? (
                                <X size={18} />
                            ) : (
                                <Plus size={18} />
                            )}

                            {showForm ? "Close Form" : "Add Application"}
                        </button>

                    </div>

                    {/* ADD / EDIT FORM */}
                    {showForm && (

                        <form
                            className="application-form"
                            onSubmit={
                                editingId
                                    ? handleUpdateApplication
                                    : handleAddApplication
                            }
                        >

                            <h3>
                                {editingId
                                    ? "Edit Application"
                                    : "Add New Application"}
                            </h3>

                            <label>Company Name</label>

                            <input
                                type="text"
                                name="company_name"
                                placeholder="Company Name"
                                value={formData.company_name}
                                onChange={handleChange}
                                required
                                disabled={Boolean(editingId)}
                            />

                            <label>Job Position</label>

                            <input
                                type="text"
                                name="position"
                                placeholder="Job Position"
                                value={formData.position}
                                onChange={handleChange}
                                required
                            />

                            <label>Job Type</label>

                            <select
                                name="job_type"
                                value={formData.job_type}
                                onChange={handleChange}
                            >
                                <option value="Internship">Internship</option>
                                <option value="Full-time">Full-time</option>
                                <option value="Part-time">Part-time</option>
                            </select>

                            <label>Application Status</label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="Applied">Applied</option>
                                <option value="Interview">Interview</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Selected">Selected</option>
                            </select>

                           <label>Application Date</label>

<div className="application-date-wrapper">
    <div className="application-date-input">
        <input
            type="date"
            name="applied_date"
            value={formData.applied_date}
            onChange={handleChange}
            max={new Date().toLocaleDateString("en-CA")}
        />
        <span className="date-icon">📅</span>
    </div>

    <div className="date-quick-actions">
        <button
            type="button"
            onClick={() =>
                setFormData({
                    ...formData,
                    applied_date: new Date().toLocaleDateString("en-CA")
                })
            }
        >
            Today
        </button>

        <button
            type="button"
            onClick={() => {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);

                setFormData({
                    ...formData,
                    applied_date: yesterday.toLocaleDateString("en-CA")
                });
            }}
        >
            Yesterday
        </button>
    </div>

    {formData.applied_date && (
        <p className="selected-date-label">
            Selected: {new Date(formData.applied_date + "T00:00:00")
                .toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                })}
        </p>
    )}
</div>

<label>Follow-up Date</label>

<input
    type="date"
    name="follow_up_date"
    value={formData.follow_up_date}
    onChange={handleChange}
    min={formData.applied_date || undefined}
/>
<label>Notes</label>
                            <textarea
                                name="notes"
                                placeholder="Add notes..."
                                value={formData.notes}
                                onChange={handleChange}
                            />

                            <div className="form-actions">

                                <button
                                    type="submit"
                                    className="add-btn"
                                >
                                    {editingId
                                        ? "Save Changes"
                                        : "Save Application"}
                                </button>

                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>

                    )}

                    {/* SEARCH */}
                    <div className="search-box">
                        <Search size={19} />

                        <input
                            type="text"
                            placeholder="Search by company, position or status..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* APPLICATION LIST */}
                    {loading ? (

                        <p>Loading applications...</p>

                    ) : filteredApplications.length === 0 ? (

                        <div className="empty-state">

                            <BriefcaseBusiness size={45} />

                            <h3>
                                {applications.length === 0
                                    ? "No applications yet"
                                    : "No matching applications"}
                            </h3>

                            <p>
                                {applications.length === 0
                                    ? "Start tracking your job and internship applications here."
                                    : "Try searching with another keyword."}
                            </p>

                        </div>

                    ) : (

                        <div className="applications-list">

                            {filteredApplications.map(app => (

                                <div
                                    className="application-card"
                                    key={app.application_id}
                                >

                                    <div className="application-info">

                                        <h3>{app.position}</h3>

                                        <p>
                                            <Building2 size={14} />
                                            {app.company_name}
                                        </p>

                                        <p>{app.job_type}</p>

                                        <span
                                            className={`status-${app.status?.toLowerCase()}`}
                                        >
                                            {app.status}
                                        </span>

                                        {app.applied_date && (() => {
    const timeline = getApplicationTimeline(app.applied_date);

    if (!timeline) return null;

    return (
        <div className="application-timeline">

            <div className="timeline-item">
                <span>📅</span>
                <p>
                    Applied: {String(app.applied_date).slice(0, 10)}
                </p>
            </div>

            <div className="timeline-item">
                <span>⏳</span>
                <p>
                  {timeline.daysSince === 0
                     ? "Applied today"
                     : timeline.daysSince > 0
                     ? `${timeline.daysSince} days since applying`
                     : "Application date is in the future"}
        </p>
            </div>

            <div className="timeline-item">
                <span>🔔</span>
                <p>
                    Suggested follow-up: {timeline.followUpDate}
                </p>
            </div>

            <span className={`follow-up-status ${
                timeline.daysSince >= 7 ? "due" : "upcoming"
            }`}>
                {timeline.followUpStatus}
            </span>

        </div>
    );
})()}
                                        

                                        {app.notes && (
                                            <p>{app.notes}</p>
                                        )}

                                    </div>

                                    <div className="application-actions">

                                        <button
                                            className="edit-btn"
                                            onClick={() => startEditing(app)}
                                            title="Edit application"
                                        >
                                            <Pencil size={17} />
                                        </button>
                                        <button
                                            className={app.followed_up ? "followed-up-btn completed" : "followed-up-btn"}
                                            onClick={() => handleFollowUpToggle(app)}
                                            title="Mark as followed up"
                                    >
                                             {app.followed_up ? "✓ Followed Up" : "Mark as Followed Up"}
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={() => handleDelete(app.application_id)}
                                            title="Delete application"
                                        >
                                            <Trash2 size={17} />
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

export default Dashboard;
