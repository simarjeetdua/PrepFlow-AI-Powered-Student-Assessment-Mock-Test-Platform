import AnimatedNumber from "./AnimatedNumber";

const formatPercent = (value) => `${Math.round(value)}%`;

const ScoreRing = ({ value = 0, size = 148, stroke = 12, label }) => {
    const percent = Math.min(Math.max(Number(value) || 0, 0), 100);
    const radius = (size - stroke) / 2;

    return (
        <div className="score-ring" style={{ width: size, height: size }}>
            <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
                <circle
                    className="score-ring-track"
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    strokeWidth={stroke}
                />
                {percent > 0 && (
                    <circle
                        className="score-ring-value"
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        strokeWidth={stroke}
                        pathLength="100"
                        strokeDasharray="100"
                        strokeDashoffset={100 - percent}
                    />
                )}
            </svg>
            <div className="score-ring-text">
                <strong>
                    <AnimatedNumber value={percent} format={formatPercent} />
                </strong>
                {label && <span>{label}</span>}
            </div>
        </div>
    );
};

export default ScoreRing;
