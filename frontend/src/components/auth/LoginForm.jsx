import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
    GraduationCap, 
    Mail, 
    Lock, 
    ArrowRight, 
    LoaderCircle, 
    AlertCircle, 
    ShieldCheck,
    Eye,
    EyeOff,
    Sparkles,
    Zap
} from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const LoginForm = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(
        location.state?.sessionExpired
            ? "Your session has expired. Please sign in again."
            : ""
    );
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!formData.email.trim() || !formData.password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email: formData.email.trim(),
                password: formData.password,
            });

            const data = response.data;
            const payload = data.data || data;

            const token =
                payload.token ||
                payload.accessToken ||
                data.token ||
                data.accessToken;

            const user =
                payload.student ||
                payload.user ||
                payload.admin ||
                data.student ||
                data.user ||
                data.admin ||
                null;

            if (!token) {
                console.error("Login response:", data);
                setError("Authentication token was not received.");
                return;
            }

            // Store authenticated user and token
            login(token, user);

            // Redirect according to role
            const role = user?.role?.toLowerCase();

            if (role === "admin") {
                navigate("/admin", { replace: true });
            } else {
                navigate("/dashboard", { replace: true });
            }

        } catch (error) {
            console.error("Login error:", {
                status: error.response?.status,
                message: error.response?.data?.message,
                response: error.response?.data,
                url: error.config?.url,
                baseURL: error.config?.baseURL,
            });

            setError(
                error.response?.data?.message ||
                "Login failed. Please check your credentials."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-form-container auth-page-shell">
            {/* Animated Canvas Layer with Aurora Glow and Dots */}
            <div className="auth-bg-canvas" aria-hidden="true">
                <div className="auth-grid-overlay" />
                <div className="auth-radial-vignette" />
                <div className="auth-aurora-orb auth-orb-indigo" />
                <div className="auth-aurora-orb auth-orb-violet" />
                <div className="auth-aurora-orb auth-orb-cyan" />
                <div className="auth-aurora-orb auth-orb-pink" />
            </div>

            {/* Main Stage */}
            <div className="auth-interactive-stage">
                {/* Floating Bobbing Badges (Desktop) */}
                <div className="auth-floating-badge auth-badge-top-left" aria-hidden="true">
                    <div className="auth-badge-icon-box icon-box-indigo">
                        <Sparkles size={14} />
                    </div>
                    <div className="auth-badge-content">
                        <span className="auth-badge-title">AI Tutor</span>
                        <span className="auth-badge-sub">Ask about any concept</span>
                    </div>
                    <span className="auth-badge-pulse-dot" />
                </div>

                <div className="auth-floating-badge auth-badge-top-right" aria-hidden="true">
                    <div className="auth-badge-icon-box icon-box-emerald">
                        <ShieldCheck size={14} />
                    </div>
                    <div className="auth-badge-content">
                        <span className="auth-badge-title">Private progress</span>
                        <span className="auth-badge-sub">Your results, your account</span>
                    </div>
                </div>

                <div className="auth-floating-badge auth-badge-bottom-left" aria-hidden="true">
                    <div className="auth-badge-icon-box icon-box-violet">
                        <Zap size={14} />
                    </div>
                    <div className="auth-badge-content">
                        <span className="auth-badge-title">Instant results</span>
                        <span className="auth-badge-sub">Scored as soon as you submit</span>
                    </div>
                </div>

                {/* Shimmer Border-Beam Card */}
                <div className="auth-beam-card-container">
                    <div className="auth-card-surface">
                        {/* Top Pill Chip */}
                        <div style={{ textAlign: "center" }}>
                            <div className="auth-card-pill-tag">
                                <span className="auth-card-pill-dot" />
                                <span>Student assessment platform</span>
                            </div>
                        </div>

                        {/* Dual Segmented Mode Switcher */}
                        <div className="auth-mode-switch-tabs">
                            <Link to="/login" className="auth-switch-tab active">
                                Sign In
                            </Link>
                            <Link to="/register" className="auth-switch-tab">
                                Create Account
                            </Link>
                        </div>

                        {/* Brand Logo & Headline */}
                        <div className="auth-card-header">
                            <div className="auth-brand-logo-animated">
                                <GraduationCap size={28} strokeWidth={2.3} />
                            </div>
                            <h2 className="auth-card-title">Welcome back</h2>
                            <p className="auth-card-subtitle">
                                Enter your credentials to access your PrepFlow workspace
                            </p>
                        </div>

                        {/* Alert Banner */}
                        {error && (
                            <div className="auth-toast-error" role="alert">
                                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Form */}
                        <form className="auth-animated-form" onSubmit={handleSubmit} noValidate>
                            {/* Email Input */}
                            <div className="auth-form-field">
                                <div className="auth-form-label-row">
                                    <label htmlFor="email" className="auth-field-label">Email address</label>
                                </div>
                                <div className="auth-input-wrapper">
                                    <Mail size={17} className="auth-input-icon-left" />
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        className="auth-text-input"
                                        placeholder="name@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="username"
                                        disabled={loading}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Password Input */}
                            <div className="auth-form-field">
                                <div className="auth-form-label-row">
                                    <label htmlFor="password" className="auth-field-label">Password</label>
                                </div>
                                <div className="auth-input-wrapper">
                                    <Lock size={17} className="auth-input-icon-left" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        name="password"
                                        className="auth-text-input"
                                        placeholder="••••••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        disabled={loading}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="auth-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        tabIndex={-1}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            {/* Submit Button with Animated Light Sweep */}
                            <button
                                type="submit"
                                className="auth-submit-btn"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <LoaderCircle size={18} className="animate-spin" />
                                        <span>Authenticating...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Sign in to PrepFlow</span>
                                        <ArrowRight size={17} className="arrow-icon-shift" />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Switch Link */}
                        <p className="auth-switch-prompt">
                            Don't have an account?{" "}
                            <Link to="/register">Create an account</Link>
                        </p>

                        {/* Security Assurance */}
                        <div className="auth-footer-shield">
                            <ShieldCheck size={14} />
                            <span>Passwords are stored hashed, never as plain text</span>
                        </div>
                    </div>
                </div>

                {/* Mobile Features Strip (visible below card on smaller screens) */}
                <div className="auth-mobile-features-strip" aria-hidden="true">
                    <span className="auth-mobile-feature-pill">
                        <Sparkles size={12} style={{ color: "#818cf8" }} /> AI Tutor
                    </span>
                    <span className="auth-mobile-feature-pill">
                        <ShieldCheck size={12} style={{ color: "#34d399" }} /> Private progress
                    </span>
                    <span className="auth-mobile-feature-pill">
                        <Zap size={12} style={{ color: "#c084fc" }} /> Instant results
                    </span>
                </div>
            </div>
        </div>
    );
};

export default LoginForm;
