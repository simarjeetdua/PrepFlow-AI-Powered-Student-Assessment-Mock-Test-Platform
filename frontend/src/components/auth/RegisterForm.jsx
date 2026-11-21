import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
    GraduationCap, 
    User, 
    Mail, 
    Lock, 
    ArrowRight, 
    LoaderCircle, 
    AlertCircle, 
    CheckCircle2, 
    ShieldCheck,
    Eye,
    EyeOff,
    Sparkles,
    BookOpen
} from "lucide-react";
import api from "../../services/api";

const RegisterForm = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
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
        setSuccess("");

        // Basic frontend validation
        if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
            setError("Please fill in all fields.");
            return;
        }

        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/auth/register", {
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
            });

            console.log("Register response:", response.data);

            setSuccess(
                response.data.message || "Registration successful! Redirecting to login..."
            );

            // Clear form
            setFormData({
                name: "",
                email: "",
                password: "",
            });

            // Go to login after successful registration
            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (error) {
            console.error("Registration error:", error);

            const message =
                error.response?.data?.message ||
                "Registration failed. Please try again.";

            setError(message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-form-container auth-page-shell">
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
                        <span className="auth-badge-title">Free Tier Available</span>
                        <span className="auth-badge-sub">Instant zero-cost setup</span>
                    </div>
                    <span className="auth-badge-pulse-dot" />
                </div>

                <div className="auth-floating-badge auth-badge-top-right" aria-hidden="true">
                    <div className="auth-badge-icon-box icon-box-emerald">
                        <CheckCircle2 size={14} />
                    </div>
                    <div className="auth-badge-content">
                        <span className="auth-badge-title">Verified Question Bank</span>
                        <span className="auth-badge-sub">10,000+ curated assessments</span>
                    </div>
                </div>

                <div className="auth-floating-badge auth-badge-bottom-left" aria-hidden="true">
                    <div className="auth-badge-icon-box icon-box-violet">
                        <BookOpen size={14} />
                    </div>
                    <div className="auth-badge-content">
                        <span className="auth-badge-title">Personalized AI Tutor</span>
                        <span className="auth-badge-sub">24/7 interactive guidance</span>
                    </div>
                </div>

                {/* Shimmer Border-Beam Card */}
                <div className="auth-beam-card-container">
                    <div className="auth-card-surface">
                        {/* Top Pill Chip */}
                        <div style={{ textAlign: "center" }}>
                            <div className="auth-card-pill-tag">
                                <span className="auth-card-pill-dot" />
                                <span>PrepFlow Cloud • Join Today</span>
                            </div>
                        </div>

                        {/* Dual Segmented Mode Switcher */}
                        <div className="auth-mode-switch-tabs">
                            <Link to="/login" className="auth-switch-tab">
                                Sign In
                            </Link>
                            <Link to="/register" className="auth-switch-tab active">
                                Create Account
                            </Link>
                        </div>

                        {/* Brand Logo & Headline */}
                        <div className="auth-card-header">
                            <div className="auth-brand-logo-animated">
                                <GraduationCap size={28} strokeWidth={2.3} />
                            </div>
                            <h2 className="auth-card-title">Create your account</h2>
                            <p className="auth-card-subtitle">
                                Join PrepFlow to access practice tests, study materials, and AI tutoring
                            </p>
                        </div>

                        {/* Feedback Messages */}
                        {error && (
                            <div className="auth-toast-error" role="alert">
                                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                                <span>{error}</span>
                            </div>
                        )}

                        {success && (
                            <div className="auth-toast-success" role="status">
                                <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                                <span>{success}</span>
                            </div>
                        )}

                        {/* Registration Form */}
                        <form className="auth-animated-form" onSubmit={handleSubmit} noValidate>
                            {/* Name Input */}
                            <div className="auth-form-field">
                                <div className="auth-form-label-row">
                                    <label htmlFor="name" className="auth-field-label">Full name</label>
                                </div>
                                <div className="auth-input-wrapper">
                                    <User size={17} className="auth-input-icon-left" />
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        className="auth-text-input"
                                        placeholder="Jane Doe"
                                        value={formData.name}
                                        onChange={handleChange}
                                        autoComplete="name"
                                        disabled={loading}
                                        required
                                    />
                                </div>
                            </div>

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
                                        autoComplete="email"
                                        disabled={loading}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Password Input */}
                            <div className="auth-form-field">
                                <div className="auth-form-label-row">
                                    <label htmlFor="password" className="auth-field-label">Password</label>
                                    <span className="auth-field-badge">Min 6 characters</span>
                                </div>
                                <div className="auth-input-wrapper">
                                    <Lock size={17} className="auth-input-icon-left" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        id="password"
                                        name="password"
                                        className="auth-text-input"
                                        placeholder="Create a secure password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        minLength={6}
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
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Get Started with PrepFlow</span>
                                        <ArrowRight size={17} className="arrow-icon-shift" />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Switch Link */}
                        <p className="auth-switch-prompt">
                            Already have an account?{" "}
                            <Link to="/login">Sign in instead</Link>
                        </p>

                        {/* Security Assurance */}
                        <div className="auth-footer-shield">
                            <ShieldCheck size={14} />
                            <span>Protected with 256-bit TLS enterprise security</span>
                        </div>
                    </div>
                </div>

                {/* Mobile Features Strip (visible below card on smaller screens) */}
                <div className="auth-mobile-features-strip" aria-hidden="true">
                    <span className="auth-mobile-feature-pill">
                        <Sparkles size={12} style={{ color: "#818cf8" }} /> Free Access
                    </span>
                    <span className="auth-mobile-feature-pill">
                        <CheckCircle2 size={12} style={{ color: "#34d399" }} /> 10k+ Questions
                    </span>
                    <span className="auth-mobile-feature-pill">
                        <BookOpen size={12} style={{ color: "#c084fc" }} /> AI Guidance
                    </span>
                </div>
            </div>
        </div>
    );
};

export default RegisterForm;
