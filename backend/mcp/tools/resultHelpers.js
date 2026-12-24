import TestResult from "../../models/TestResult.js";

export const DAY_IN_MS = 24 * 60 * 60 * 1000;
export const UNCATEGORIZED = "Uncategorized";

export const round = (value) => Number(value.toFixed(2));

export const escapeRegex = (text) =>
    text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sumOf = (items, field) =>
    items.reduce((total, item) => total + (item[field] ?? 0), 0);

export const averagePercentage = (results) =>
    results.length === 0
        ? null
        : round(sumOf(results, "percentage") / results.length);

// Results never include the per-question answers, so correct answers cannot leak.
export const findResults = (userId, filter = {}) =>
    TestResult.find({ ...filter, student: userId })
        .select("-answers")
        .populate("mockTest", "title subject difficulty duration")
        .sort({ submittedAt: -1 });

export const formatAttempt = (result) => ({
    resultId: result._id.toString(),
    testTitle: result.mockTest?.title ?? "Deleted test",
    subject: result.mockTest?.subject || UNCATEGORIZED,
    difficulty: result.mockTest?.difficulty ?? "Unknown",
    totalQuestions: result.totalQuestions,
    correctAnswers: result.correctAnswers,
    incorrectAnswers: result.incorrectAnswers,
    unanswered: result.unanswered,
    score: result.score,
    percentage: round(result.percentage),
    submittedAt: result.submittedAt,
});

// Accuracy only looks at questions that were actually answered.
export const summarizeResults = (results) => {
    const percentages = results.map((result) => result.percentage);
    const correct = sumOf(results, "correctAnswers");
    const incorrect = sumOf(results, "incorrectAnswers");
    const answered = correct + incorrect;

    return {
        totalAttempts: results.length,
        averagePercentage: averagePercentage(results),
        bestPercentage: results.length ? round(Math.max(...percentages)) : null,
        lowestPercentage: results.length ? round(Math.min(...percentages)) : null,
        accuracyOnAnsweredQuestions: answered
            ? round((correct / answered) * 100)
            : null,
        totalCorrectAnswers: correct,
        totalIncorrectAnswers: incorrect,
        totalUnanswered: sumOf(results, "unanswered"),
    };
};

// Compares the latest attempts with the same number of attempts before them.
// Needs at least 4 attempts: one test against another is not a trend.
// Expects results sorted newest first.
export const calculateTrend = (results) => {
    const size = Math.min(5, Math.floor(results.length / 2));

    if (size < 2) return { direction: "not enough data" };

    const recentAverage = averagePercentage(results.slice(0, size));
    const previousAverage = averagePercentage(results.slice(size, size * 2));
    const change = round(recentAverage - previousAverage);

    let direction = "stable";
    if (change >= 5) direction = "improving";
    if (change <= -5) direction = "declining";

    return {
        direction,
        attemptsCompared: size,
        recentAverage,
        previousAverage,
        change,
    };
};

// Groups case-insensitively, so "DBMS" and "dbms" count as one subject.
// Weakest subject comes first; uncategorized tests are always last.
export const summarizeBySubject = (results) => {
    const groups = new Map();

    for (const result of results) {
        const subject = result.mockTest?.subject?.trim() || UNCATEGORIZED;
        const key = subject.toLowerCase();

        if (!groups.has(key)) groups.set(key, { subject, results: [] });
        groups.get(key).results.push(result);
    }

    return [...groups.values()]
        .map((group) => ({
            subject: group.subject,
            ...summarizeResults(group.results),
            trend: calculateTrend(group.results).direction,
            lastAttemptAt: group.results[0].submittedAt,
        }))
        .sort(
            (a, b) =>
                (a.subject === UNCATEGORIZED) - (b.subject === UNCATEGORIZED) ||
                a.averagePercentage - b.averagePercentage
        );
};

/**
 * Questions the student recently got wrong or skipped.
 * The correct answer is left out on purpose: tests can be retaken.
 */
export const findMissedQuestions = async (
    userId,
    { subject, limit = 20 } = {}
) => {
    const results = await TestResult.find({ student: userId })
        .sort({ submittedAt: -1 })
        .limit(20)
        .populate("mockTest", "title subject")
        .populate("answers.question", "questionText")
        .lean();

    const missed = new Map();

    for (const result of results) {
        const testSubject = result.mockTest?.subject || UNCATEGORIZED;
        const testTitle = result.mockTest?.title ?? "Deleted test";

        // Older tests have no subject, so the title is checked as well.
        if (
            subject &&
            !`${testSubject} ${testTitle}`
                .toLowerCase()
                .includes(subject.toLowerCase())
        ) {
            continue;
        }

        for (const answer of result.answers) {
            if (answer.isCorrect || !answer.question) continue;

            const id = answer.question._id.toString();
            const entry = missed.get(id) ?? {
                question: answer.question.questionText,
                subject: testSubject,
                testTitle,
                timesWrong: 0,
                timesSkipped: 0,
            };

            if (answer.selectedAnswer?.trim()) entry.timesWrong++;
            else entry.timesSkipped++;

            missed.set(id, entry);
        }
    }

    return [...missed.values()]
        .sort((a, b) => b.timesWrong - a.timesWrong)
        .slice(0, limit);
};
