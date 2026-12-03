import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../../services/api";

function Login() {
    const location = useLocation();
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(location.state?.message || "");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSuccess("");
        setIsSubmitting(true);

        try {
            const { data } = await API.post("/auth/login", {
                email: event.currentTarget.email.value,
                password: event.currentTarget.password.value
            });
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            navigate("/dashboard");
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Could not sign in. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-container">
            <form className="auth-form" onSubmit={handleSubmit}>
                <h1>Welcome back</h1>
                <p>Sign in to continue your career journey.</p>
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" autoComplete="email" required />
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete="current-password" required />
                <div className="forgot-password-link">
                    <Link to="/forgot-password">Forgot password?</Link>
                </div>
                {error && <p role="alert">{error}</p>}
                {success && <p role="status">{success}</p>}
                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Signing in..." : "Sign in"}
                </button>
                <p>New to CareerTrack? <Link to="/register">Create an account</Link></p>
            </form>
        </main>
    );
}

export default Login;
