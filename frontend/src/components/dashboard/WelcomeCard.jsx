import { ArrowRight, Compass, Sparkles, Target } from "lucide-react";
import { useNavigate } from "react-router-dom";

const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
};

const WelcomeCard = ({ name = "Student", focusTest }) => {
    const navigate = useNavigate();

    return (
        <section className="welcome-card">
            <div className="welcome-content">
                <div className="welcome-badge">
                    <Sparkles size={14} className="welcome-sparkle" />
                    <span>Your learning dashboard</span>
                </div>

                <div className="welcome-text">
                    <h1>
                        {getGreeting()}, {name.split(" ")[0]}
                    </h1>
                    <p className="welcome-description">
                        {focusTest
                            ? "Here is how your preparation is going, and the test that would benefit most from another try."
                            : "Take a timed test to see your scores, trends and strengths appear here."}
                    </p>
                </div>

                <div className="welcome-actions">
                    <button
                        type="button"
                        className="welcome-button"
                        onClick={() => navigate("/mock-tests")}
                    >
                        <span>Take a Mock Test</span>
                        <ArrowRight size={17} className="welcome-arrow-icon" />
                    </button>

                    <button
                        type="button"
                        className="welcome-secondary-button"
                        onClick={() => navigate("/notes")}
                    >
                        <Compass size={16} />
                        <span>Browse Materials</span>
                    </button>
                </div>
            </div>

            {focusTest && (
                <button
                    type="button"
                    className="welcome-focus"
                    onClick={() => navigate(`/mock-tests/${focusTest.id}`)}
                >
                    <span className="welcome-focus-label">
                        <Target size={14} />
                        Focus next
                    </span>
                    <strong>{focusTest.title}</strong>
                    <span className="welcome-focus-meta">
                        Average {focusTest.average}%
                        <ArrowRight size={15} />
                    </span>
                </button>
            )}
        </section>
    );
};

export default WelcomeCard;
