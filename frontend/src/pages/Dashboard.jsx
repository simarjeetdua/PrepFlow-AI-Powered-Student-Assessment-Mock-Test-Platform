import { useCallback, useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    ClipboardList,
    Clock,
    RefreshCw,
    Target,
    Trophy,
} from "lucide-react";

import api from "../services/api";

import WelcomeCard from "../components/dashboard/WelcomeCard";
import StatCard from "../components/dashboard/StatCard";
import RecentTests from "../components/dashboard/RecentTests";
import PerformanceCard from "../components/dashboard/PerformanceCard";
import ScoreTrendChart from "../components/dashboard/ScoreTrendChart";

const DAY = 24 * 60 * 60 * 1000;

const RANGES = [
    { id: "week", label: "7 days", days: 7 },
    { id: "month", label: "30 days", days: 30 },
    { id: "all", label: "All time", days: null },
];

const formatPercent = (value) => `${Math.round(value)}%`;

const formatDuration = (value) => {
    const minutes = Math.round(value);

    return minutes < 60
        ? `${minutes} min`
        : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

const average = (values) =>
    values.length
        ? Math.round(
              values.reduce((total, value) => total + value, 0) / values.length
          )
        : 0;

const readStoredStudent = () => {
    try {
        return JSON.parse(localStorage.getItem("student"));
    } catch {
        return null;
    }
};

// Flattens API results into what the dashboard shows, oldest first.
const toAttempts = (results) =>
    results
        .map((result) => ({
            id: result._id,
            testId: result.mockTest?._id,
            title: result.mockTest?.title || "Mock Test",
            score: Math.round(result.percentage || 0),
            date: result.submittedAt || result.createdAt,
            timeTaken: result.timeTaken || 0,
            totalQuestions: result.totalQuestions || 0,
            correctAnswers: result.correctAnswers || 0,
            unanswered: result.unanswered || 0,
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

const summarise = (attempts) => {
    const scores = attempts.map((attempt) => attempt.score);
    const groups = new Map();

    attempts.forEach((attempt) => {
        const key = attempt.testId || attempt.title;
        const group = groups.get(key) || {
            id: key,
            canRetake: Boolean(attempt.testId),
            title: attempt.title,
            scores: [],
        };

        group.scores.push(attempt.score);
        groups.set(key, group);
    });

    const topics = [...groups.values()]
        .map((group) => ({ ...group, average: average(group.scores) }))
        .sort((a, b) => b.average - a.average);

    return {
        count: attempts.length,
        averageScore: average(scores),
        bestScore: scores.length ? Math.max(...scores) : 0,
        latest: scores.at(-1),
        change: scores.length > 1 ? scores.at(-1) - scores.at(-2) : undefined,
        timeSpent: attempts.reduce((sum, item) => sum + item.timeTaken, 0),
        completionRate: average(
            attempts
                .filter((item) => item.totalQuestions > 0)
                .map(
                    (item) =>
                        ((item.totalQuestions - item.unanswered) /
                            item.totalQuestions) *
                        100
                )
        ),
        topics,
        focusTest: topics.filter((topic) => topic.canRetake).at(-1),
    };
};

const DashboardSkeleton = () => (
    <div className="dashboard-page" role="status" aria-label="Loading dashboard">
        <div className="skeleton-block skeleton-hero" />
        <div className="dashboard-stats">
            {[1, 2, 3, 4].map((item) => (
                <div className="skeleton-block skeleton-stat" key={item} />
            ))}
        </div>
        <div className="dashboard-grid">
            <div className="skeleton-block skeleton-panel" />
            <div className="skeleton-block skeleton-panel" />
        </div>
    </div>
);

const Dashboard = () => {
    const [student, setStudent] = useState(readStoredStudent);
    const [attempts, setAttempts] = useState([]);
    const [fetchedAt, setFetchedAt] = useState(0);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [rangeId, setRangeId] = useState("all");

    const loadDashboard = useCallback(async () => {
        const [profile, results] = await Promise.allSettled([
            api.get("/students/profile"),
            api.get("/results/my"),
        ]);

        if (profile.status === "fulfilled" && profile.value.data.student) {
            setStudent(profile.value.data.student);
            localStorage.setItem(
                "student",
                JSON.stringify(profile.value.data.student)
            );
        }

        if (results.status === "fulfilled") {
            setAttempts(toAttempts(results.value.data.results || []));
            setFetchedAt(Date.now());
            setError("");
        } else {
            setError(
                results.reason?.response?.data?.message ||
                    "We could not load your results. Check your connection and try again."
            );
        }

        setLoading(false);
        setRefreshing(false);
    }, []);

    useEffect(() => {
        const start = async () => {
            await loadDashboard();
        };

        start();
    }, [loadDashboard]);

    const handleRefresh = () => {
        setRefreshing(true);
        loadDashboard();
    };

    const visibleAttempts = useMemo(() => {
        const { days } = RANGES.find((range) => range.id === rangeId);

        return days
            ? attempts.filter(
                  (attempt) =>
                      fetchedAt - new Date(attempt.date).getTime() <= days * DAY
              )
            : attempts;
    }, [attempts, fetchedAt, rangeId]);

    const summary = useMemo(() => summarise(visibleAttempts), [visibleAttempts]);
    const overall = useMemo(() => summarise(attempts), [attempts]);

    if (loading) {
        return <DashboardSkeleton />;
    }

    return (
        <div className="dashboard-page">
            <WelcomeCard
                name={student?.name || "Student"}
                focusTest={overall.focusTest}
            />

            <div className="dashboard-toolbar">
                <div className="segmented" role="group" aria-label="Time period">
                    {RANGES.map((range) => (
                        <button
                            type="button"
                            key={range.id}
                            className={rangeId === range.id ? "active" : ""}
                            aria-pressed={rangeId === range.id}
                            onClick={() => setRangeId(range.id)}
                        >
                            {range.label}
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    className="ghost-button"
                    onClick={handleRefresh}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={15}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="dashboard-error" role="alert">
                    <AlertCircle size={19} />
                    <span>{error}</span>
                    <button type="button" onClick={handleRefresh} disabled={refreshing}>
                        Try again
                    </button>
                </div>
            )}

            {fetchedAt > 0 && (
                <>
                    <section className="dashboard-stats">
                        <StatCard
                            title="Tests attempted"
                            value={summary.count}
                            description={`Across ${summary.topics.length} different ${
                                summary.topics.length === 1 ? "test" : "tests"
                            }`}
                            icon={ClipboardList}
                        />
                        <StatCard
                            title="Average score"
                            value={summary.averageScore}
                            format={formatPercent}
                            change={summary.change}
                            description={
                                summary.count
                                    ? `Latest attempt ${summary.latest}%`
                                    : "No attempts in this period"
                            }
                            icon={Target}
                            tone="violet"
                        />
                        <StatCard
                            title="Best score"
                            value={summary.bestScore}
                            format={formatPercent}
                            description="Your highest result"
                            icon={Trophy}
                            tone="amber"
                        />
                        <StatCard
                            title="Time spent"
                            value={summary.timeSpent}
                            format={formatDuration}
                            description="Total time in tests"
                            icon={Clock}
                            tone="emerald"
                        />
                    </section>

                    <section className="dashboard-grid">
                        <div className="dashboard-main-column">
                            <ScoreTrendChart
                                key={rangeId}
                                attempts={visibleAttempts}
                                average={summary.averageScore}
                            />
                            <RecentTests
                                tests={visibleAttempts.slice(-5).reverse()}
                            />
                        </div>

                        <div className="dashboard-side-column">
                            <PerformanceCard
                                averageScore={summary.averageScore}
                                completionRate={summary.completionRate}
                                topics={summary.topics.slice(0, 6)}
                            />
                        </div>
                    </section>
                </>
            )}
        </div>
    );
};

export default Dashboard;
