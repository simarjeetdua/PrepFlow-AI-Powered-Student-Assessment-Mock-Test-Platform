import { CheckCircle } from "lucide-react";

import ScoreRing from "../ui/ScoreRing";

const PerformanceCard = ({
    averageScore = 0,
    completionRate = 0,
    topics = [],
}) => (
    <section className="performance-card">
        <div className="dashboard-card-header">
            <h2>Performance by Test</h2>
            <p>Your average score in each test you have taken</p>
        </div>

        <div className="performance-ring-row">
            <ScoreRing value={averageScore} label="Average" />
        </div>

        {topics.length > 0 && (
            <ul className="topic-list">
                {topics.map((topic) => (
                    <li key={topic.id}>
                        <div className="topic-row">
                            <span title={topic.title}>{topic.title}</span>
                            <strong>{topic.average}%</strong>
                        </div>
                        <div className="topic-track">
                            <div
                                className="topic-fill"
                                style={{ width: `${topic.average}%` }}
                            />
                        </div>
                    </li>
                ))}
            </ul>
        )}

        <div className="completion-row">
            <CheckCircle size={16} />
            <span>Questions answered</span>
            <strong>{completionRate}%</strong>
        </div>
    </section>
);

export default PerformanceCard;
