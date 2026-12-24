import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";

import { formatTime } from "../../utils/formatTime";

const TestTimer = ({ duration, onTimeUp }) => {
    // Counting towards a fixed end time keeps the clock right even when the
    // browser slows timers down in a background tab.
    const [endsAt] = useState(() => Date.now() + duration * 60 * 1000);
    const [timeLeft, setTimeLeft] = useState(duration * 60);
    const onTimeUpRef = useRef(onTimeUp);
    const finishedRef = useRef(false);

    useEffect(() => {
        onTimeUpRef.current = onTimeUp;
    }, [onTimeUp]);

    useEffect(() => {
        const timer = setInterval(() => {
            const remaining = Math.max(
                0,
                Math.ceil((endsAt - Date.now()) / 1000)
            );

            setTimeLeft(remaining);

            if (remaining === 0 && !finishedRef.current) {
                finishedRef.current = true;
                clearInterval(timer);
                onTimeUpRef.current?.();
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [endsAt]);

    return (
        <div
            className={`test-timer ${timeLeft <= 60 ? "timer-warning" : ""}`}
            role="timer"
        >
            <Clock size={20} />
            <div className="timer-content">
                <span className="timer-label">Time Remaining</span>
                <span className="timer-value">{formatTime(timeLeft)}</span>
            </div>
        </div>
    );
};

export default TestTimer;
