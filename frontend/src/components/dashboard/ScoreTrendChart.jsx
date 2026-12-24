import { useEffect, useRef, useState } from "react";
import { BarChart3, LineChart, Table2 } from "lucide-react";

import { formatDate } from "../../utils/formatDate";

const HEIGHT = 230;
const PAD = { top: 18, right: 52, bottom: 28, left: 42 };
const TICKS = [0, 25, 50, 75, 100];

const ScoreTrendChart = ({ attempts = [], average = 0 }) => {
    const plotRef = useRef(null);
    const [width, setWidth] = useState(0);
    const [active, setActive] = useState(null);
    const [showTable, setShowTable] = useState(false);

    useEffect(() => {
        const element = plotRef.current;

        if (!element) {
            return undefined;
        }

        const observer = new ResizeObserver(([entry]) =>
            setWidth(Math.round(entry.contentRect.width))
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [showTable, attempts.length]);

    const innerWidth = Math.max(width - PAD.left - PAD.right, 0);
    const innerHeight = HEIGHT - PAD.top - PAD.bottom;
    const y = (score) => PAD.top + innerHeight * (1 - score / 100);
    const x = (index) =>
        PAD.left +
        (attempts.length > 1
            ? (index / (attempts.length - 1)) * innerWidth
            : innerWidth / 2);

    const last = attempts.length - 1;
    const linePath = attempts
        .map((item, index) => `${index ? "L" : "M"}${x(index)},${y(item.score)}`)
        .join(" ");
    const areaPath = `${linePath} L${x(last)},${y(0)} L${x(0)},${y(0)} Z`;
    const activeItem = active !== null ? attempts[active] : null;

    const handlePointer = (event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        const ratio =
            (event.clientX - bounds.left - PAD.left) / (innerWidth || 1);

        setActive(Math.min(Math.max(Math.round(ratio * last), 0), last));
    };

    const handleKeyDown = (event) => {
        const moves = { ArrowLeft: -1, ArrowRight: 1 };

        if (event.key in moves) {
            event.preventDefault();
            setActive((current) =>
                Math.min(Math.max((current ?? last) + moves[event.key], 0), last)
            );
        }
    };

    return (
        <section className="trend-card">
            <div className="trend-header">
                <div>
                    <h2>Score Trend</h2>
                    <p>Your score on each attempt, oldest to newest</p>
                </div>

                {attempts.length > 0 && (
                    <button
                        type="button"
                        className="ghost-button"
                        onClick={() => {
                            setShowTable((current) => !current);
                            setActive(null);
                        }}
                    >
                        {showTable ? <LineChart size={15} /> : <Table2 size={15} />}
                        {showTable ? "View chart" : "View table"}
                    </button>
                )}
            </div>

            {attempts.length === 0 ? (
                <div className="trend-empty">
                    <BarChart3 size={26} />
                    <p>Complete a test and your progress will appear here.</p>
                </div>
            ) : showTable ? (
                <div className="trend-table-wrap">
                    <table className="trend-table">
                        <thead>
                            <tr>
                                <th>Test</th>
                                <th>Date</th>
                                <th>Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attempts.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.title}</td>
                                    <td>{formatDate(item.date)}</td>
                                    <td>{item.score}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="trend-plot" ref={plotRef}>
                    {width > 0 && (
                        <svg
                            width={width}
                            height={HEIGHT}
                            role="img"
                            tabIndex={0}
                            aria-label={`Score trend over ${attempts.length} attempts. Average ${average}%, latest ${attempts[last].score}%. Use the left and right arrow keys to read each attempt.`}
                            onPointerMove={handlePointer}
                            onPointerDown={handlePointer}
                            onPointerLeave={() => setActive(null)}
                            onFocus={() => setActive((current) => current ?? last)}
                            onBlur={() => setActive(null)}
                            onKeyDown={handleKeyDown}
                        >
                            {TICKS.map((tick) => (
                                <g key={tick}>
                                    <line
                                        className="trend-grid"
                                        x1={PAD.left}
                                        x2={width - PAD.right}
                                        y1={y(tick)}
                                        y2={y(tick)}
                                    />
                                    <text
                                        className="trend-axis"
                                        x={PAD.left - 10}
                                        y={y(tick) + 4}
                                        textAnchor="end"
                                    >
                                        {tick}%
                                    </text>
                                </g>
                            ))}

                            {attempts.length > 1 && (
                                <>
                                    <line
                                        className="trend-average"
                                        x1={PAD.left}
                                        x2={width - PAD.right}
                                        y1={y(average)}
                                        y2={y(average)}
                                    />
                                    <text
                                        className="trend-axis"
                                        x={PAD.left + 6}
                                        y={y(average) - 7}
                                    >
                                        Average {average}%
                                    </text>
                                    <path className="trend-area" d={areaPath} />
                                    <path
                                        className="trend-line"
                                        d={linePath}
                                        pathLength="1"
                                    />
                                </>
                            )}

                            {activeItem && (
                                <line
                                    className="trend-crosshair"
                                    x1={x(active)}
                                    x2={x(active)}
                                    y1={PAD.top}
                                    y2={y(0)}
                                />
                            )}

                            {attempts.map((item, index) =>
                                attempts.length <= 20 ||
                                index === last ||
                                index === active ? (
                                    <circle
                                        key={item.id}
                                        className="trend-dot"
                                        cx={x(index)}
                                        cy={y(item.score)}
                                        r={index === active ? 6 : 4.5}
                                    />
                                ) : null
                            )}

                            <text
                                className="trend-end-label"
                                x={x(last) + 11}
                                y={y(attempts[last].score) + 4}
                            >
                                {attempts[last].score}%
                            </text>

                            <text className="trend-axis" x={x(0)} y={HEIGHT - 6}
                                textAnchor={attempts.length > 1 ? "start" : "middle"}>
                                {formatDate(attempts[0].date)}
                            </text>
                            {attempts.length > 1 && (
                                <text
                                    className="trend-axis"
                                    x={x(last)}
                                    y={HEIGHT - 6}
                                    textAnchor="end"
                                >
                                    {formatDate(attempts[last].date)}
                                </text>
                            )}
                        </svg>
                    )}

                    {activeItem && (
                        <div
                            className="trend-tooltip"
                            role="status"
                            style={{
                                left: Math.min(Math.max(x(active), 95), width - 95),
                                top: y(activeItem.score) > 95 ? y(activeItem.score) - 14 : y(activeItem.score) + 92,
                            }}
                        >
                            <strong>{activeItem.score}%</strong>
                            <span>{activeItem.title}</span>
                            <small>{formatDate(activeItem.date)}</small>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
};

export default ScoreTrendChart;
