import {
    ArrowRight,
    Calendar,
    ChevronRight,
    ClipboardList,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { formatDate } from "../../utils/formatDate";

const getScoreTone = (score) =>
    score >= 75 ? "score-high" : score >= 50 ? "score-medium" : "score-low";

const RecentTests = ({ tests = [] }) => {
    const navigate = useNavigate();

    return (
        <section className="recent-tests">
            <div className="recent-tests-header">
                <div>
                    <h2>Recent Activity</h2>
                    <p>Open a result to review your answers</p>
                </div>

                <button
                    type="button"
                    className="view-all-button"
                    onClick={() => navigate("/mock-tests")}
                >
                    <span>All tests</span>
                    <ArrowRight size={15} />
                </button>
            </div>

            {tests.length === 0 ? (
                <div className="empty-tests">
                    <div className="empty-tests-icon-wrap">
                        <ClipboardList size={28} />
                    </div>
                    <h3>No tests completed in this period</h3>
                    <p>Take a practice test to track your scores and timing.</p>
                    <button
                        type="button"
                        className="empty-action-btn"
                        onClick={() => navigate("/mock-tests")}
                    >
                        <span>Browse Available Tests</span>
                        <ChevronRight size={16} />
                    </button>
                </div>
            ) : (
                <div className="test-list">
                    {tests.map((test) => (
                        <button
                            type="button"
                            className="recent-test-item"
                            key={test.id}
                            onClick={() =>
                                navigate(
                                    `/mock-tests/${test.testId || "removed"}/result/${test.id}`
                                )
                            }
                        >
                            <span className="recent-test-icon">
                                <ClipboardList size={18} strokeWidth={2} />
                            </span>

                            <span className="recent-test-body">
                                <strong>{test.title}</strong>
                                <span className="recent-test-meta">
                                    <Calendar size={13} />
                                    {formatDate(test.date)}
                                    {test.totalQuestions > 0 &&
                                        ` · ${test.correctAnswers}/${test.totalQuestions} correct`}
                                </span>
                            </span>

                            <span
                                className={`test-score-badge ${getScoreTone(test.score)}`}
                            >
                                {test.score}%
                            </span>
                            <ChevronRight size={16} className="test-item-chevron" />
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
};

export default RecentTests;
