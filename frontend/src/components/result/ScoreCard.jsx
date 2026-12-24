import { CheckCircle, Clock, FileQuestion, RotateCcw, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import AnimatedNumber from "../ui/AnimatedNumber";
import ScoreRing from "../ui/ScoreRing";

const getVerdict = (percentage) => {
    if (percentage >= 75) {
        return ["Excellent work", "You have a strong grip on this topic."];
    }

    if (percentage >= 50) {
        return ["Good progress", "Review the questions you missed to push higher."];
    }

    return ["Keep practising", "Go through the review below, then try again."];
};

const ScoreCard = ({
    percentage = 0,
    totalQuestions = 0,
    correctAnswers = 0,
    incorrectAnswers = 0,
    unanswered = 0,
    duration = 0,
    testId,
}) => {
    const navigate = useNavigate();
    const [headline, advice] = getVerdict(percentage);

    const breakdown = [
        { id: "correct", label: "Correct", value: correctAnswers, icon: CheckCircle },
        { id: "incorrect", label: "Incorrect", value: incorrectAnswers, icon: XCircle },
        { id: "unanswered", label: "Unanswered", value: unanswered, icon: FileQuestion },
    ];

    return (
        <section className="score-card">
            <div className="score-card-hero">
                <ScoreRing value={percentage} size={172} stroke={14} label="Score" />

                <div className="score-card-copy">
                    <h2>{headline}</h2>
                    <p>
                        You answered <strong>{correctAnswers}</strong> of{" "}
                        <strong>{totalQuestions}</strong> questions correctly.{" "}
                        {advice}
                    </p>

                    {testId && (
                        <button
                            type="button"
                            className="retake-test-button"
                            onClick={() => navigate(`/mock-tests/${testId}`)}
                        >
                            <RotateCcw size={17} />
                            Retake Test
                        </button>
                    )}
                </div>
            </div>

            <div className="result-bar" aria-hidden="true">
                {breakdown
                    .filter((part) => part.value > 0)
                    .map((part) => (
                        <span
                            key={part.id}
                            className={part.id}
                            style={{ flexGrow: part.value }}
                        />
                    ))}
            </div>

            <div className="result-statistics">
                {[
                    ...breakdown,
                    { id: "duration", label: "Minutes", value: duration, icon: Clock },
                ].map(({ id, label, value, icon: Icon }) => (
                    <div className={`result-stat ${id}`} key={id}>
                        <div className="result-stat-icon">
                            <Icon size={20} />
                        </div>
                        <div>
                            <span className="result-stat-value">
                                <AnimatedNumber value={value} />
                            </span>
                            <span className="result-stat-label">{label}</span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default ScoreCard;
