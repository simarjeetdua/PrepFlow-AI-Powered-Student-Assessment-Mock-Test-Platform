const QuestionPalette = ({ total, current, answers, onSelect }) => (
    <nav className="question-palette" aria-label="Jump to question">
        {Array.from({ length: total }, (_, index) => {
            const answered = Boolean(answers[index]);

            return (
                <button
                    type="button"
                    key={index}
                    className={`${answered ? "answered" : ""} ${
                        index === current ? "current" : ""
                    }`}
                    aria-current={index === current ? "step" : undefined}
                    aria-label={`Question ${index + 1}, ${
                        answered ? "answered" : "not answered"
                    }`}
                    onClick={() => onSelect(index)}
                >
                    {index + 1}
                </button>
            );
        })}
    </nav>
);

export default QuestionPalette;
