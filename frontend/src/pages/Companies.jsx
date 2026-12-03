import { useEffect, useState } from "react";
import {useTheme}from "../context/ThemeContext";
import { Link } from "react-router-dom";
import {
    Plus,
    Trash2,
    Pencil,
    Building2,
    X,
    Globe,
    MapPin
} from "lucide-react";
import API from "../../services/api";

function Companies() {
    const { theme, toggleTheme } = useTheme();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const emptyForm = {
        company_name: "",
        website: "",
        location: ""
    };

    const [formData, setFormData] = useState(emptyForm);

    const fetchCompanies = async () => {
        try {
            const response = await API.get("/companies");
            setCompanies(response.data);
        } catch (err) {
            setError("Unable to load companies.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            window.location.href = "/login";
            return;
        }

        fetchCompanies();
    }, []);

   const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validation
    if (!formData.company_name.trim()) {
        setError("Please enter a company name.");
        return;
    }

    // Validate website if provided
    if (
        formData.website.trim() &&
        !/^https?:\/\/.+\..+/.test(formData.website.trim())
    ) {
        setError("Please enter a valid website URL (e.g. https://example.com).");
        return;
    }

    try {
        if (editingId) {
            await API.put(`/companies/${editingId}`, formData);
            setSuccess("Company updated successfully!");
        } else {
            await API.post("/companies", formData);
            setSuccess("Company added successfully!");
        }

        setFormData(emptyForm);
        setEditingId(null);
        setShowForm(false);
        await fetchCompanies();

    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Something went wrong. Please try again."
        );
    }
};
    const handleEdit = (company) => {
        setFormData({
            company_name: company.company_name || "",
            website: company.website || "",
            location: company.location || ""
        });

        setEditingId(company.company_id);
        setShowForm(true);
        setError("");
        setSuccess("");

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this company?"
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await API.delete(`/companies/${id}`);
            setSuccess("Company deleted successfully!");
            await fetchCompanies();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete company."
            );
        }
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData(emptyForm);
        setError("");
    };

    return (
        <div className="dashboard-container">

            <aside className="sidebar">
                <h2>CareerTrack</h2>

                <nav>
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/dashboard">Applications</Link>
                    <Link to="/companies" className="active">
                        Companies
                    </Link>
                </nav>
            </aside>

            <main className="dashboard-main">

                <div className="companies-header">
    <div>
        <h1>Companies</h1>
        <p>Manage your potential employers.</p>
    </div>

    <div className="header-actions">
        <button
            className="theme-toggle"
            onClick={toggleTheme}
            type="button"
        >
            {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
        </button>

        <button
            className="add-company-btn"
            onClick={() => {
                setShowForm(!showForm);
                setEditingId(null);
                setFormData(emptyForm);
                setError("");
            }}
        >
            <Plus size={18} />
            Add Company
        </button>
    </div>
</div>
                {error && <p className="company-error">{error}</p>}
                {success && <p className="company-success">{success}</p>}

                {showForm && (
                    <form
                        className="company-form"
                        onSubmit={handleSubmit}
                    >
                        <h2>
                            {editingId ? "Edit Company" : "Add New Company"}
                        </h2>

                        <label>Company Name</label>
                        <input
                            type="text"
                            placeholder="Enter company name"
                            value={formData.company_name}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    company_name: e.target.value
                                })
                            }
                            required
                        />

                        <label>Website</label>
                        <input
                            type="text"
                            placeholder="https://example.com"
                            value={formData.website}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    website: e.target.value
                                })
                            }
                        />

                        <label>Location</label>
                        <input
                            type="text"
                            placeholder="Enter company location"
                            value={formData.location}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    location: e.target.value
                                })
                            }
                        />

                        <div className="form-actions">
                            <button type="submit">
                                {editingId ? "Save Changes" : "Add Company"}
                            </button>

                            <button
                                type="button"
                                onClick={handleCancel}
                                className="cancel-btn"
                            >
                                <X size={16} /> Cancel
                            </button>
                        </div>
                    </form>
                )}

                <div className="companies-summary">
                    <Building2 size={25} />
                    <div>
                        <h3>{companies.length}</h3>
                        <p>Total Companies</p>
                    </div>
                </div>

                <h2 className="companies-section-title">
                    Your Companies
                </h2>

                {loading ? (
                    <p>Loading companies...</p>
                ) : companies.length === 0 ? (
                    <div className="empty-companies">
                        <Building2 size={40} />
                        <h3>No companies yet</h3>
                        <p>Add your first company to get started.</p>
                    </div>
                ) : (
                    <div className="companies-grid">
                        {companies.map((company) => (
                            <div
                                className="company-card"
                                key={company.company_id}
                            >
                                <div className="company-card-header">
                                    <Building2 size={28} />

                                    <div className="company-actions">
                                        <button
                                            onClick={() => handleEdit(company)}
                                            title="Edit company"
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            onClick={() =>
                                                handleDelete(company.company_id)
                                            }
                                            title="Delete company"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>

                                <h3>{company.company_name}</h3>

                                <p>
                                    <Globe size={15} />
                                    {company.website || "No website added"}
                                </p>

                                <p>
                                    <MapPin size={15} />
                                    {company.location || "Location not specified"}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

            </main>
        </div>
    );
}

export default Companies;