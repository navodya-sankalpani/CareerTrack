import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Register() {
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            const { data } = await axios.post("http://localhost:5000/api/auth/register", {
                name: event.currentTarget.name.value,
                email: event.currentTarget.email.value,
                password: event.currentTarget.password.value
            });
            navigate("/login", { state: { message: data.message } });
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Could not create your account. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="auth-container">
            <form className="auth-form" onSubmit={handleSubmit}>
                <h1>Create your account</h1>
                <p>Start building momentum in your career.</p>
                <label htmlFor="name">Full name</label>
                <input id="name" name="name" type="text" autoComplete="name" required />
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" autoComplete="email" required />
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete="new-password" minLength={6} required />
                {error && <p role="alert">{error}</p>}
                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating account..." : "Create account"}
                </button>
                <p>Already have an account? <Link to="/login">Sign in</Link></p>
            </form>
        </main>
    );
}

export default Register;
