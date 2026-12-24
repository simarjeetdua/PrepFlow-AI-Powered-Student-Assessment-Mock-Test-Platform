import { useEffect, useRef, useState } from "react";

const prefersReducedMotion = () =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const defaultFormat = (value) => Math.round(value).toLocaleString();

// Counts from the previously shown value to the new one.
const AnimatedNumber = ({ value = 0, format = defaultFormat, duration = 900 }) => {
    const target = Number(value) || 0;
    const [display, setDisplay] = useState(0);
    const shownRef = useRef(0);

    useEffect(() => {
        const from = shownRef.current;
        const length = prefersReducedMotion() ? 0 : duration;
        let frame;
        let start;

        const show = (next) => {
            shownRef.current = next;
            setDisplay(next);
        };

        const step = (time) => {
            start ??= time;
            const progress = length ? Math.min((time - start) / length, 1) : 1;
            const eased = 1 - Math.pow(1 - progress, 4);

            show(progress === 1 ? target : from + (target - from) * eased);

            if (progress < 1) {
                frame = requestAnimationFrame(step);
            }
        };

        frame = requestAnimationFrame(step);

        // Browsers pause animation frames in background tabs, so always
        // finish on the real value.
        const settle = setTimeout(() => {
            cancelAnimationFrame(frame);
            show(target);
        }, length + 150);

        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(settle);
        };
    }, [target, duration]);

    // Screen readers get the final value, not every step of the count.
    return (
        <>
            <span aria-hidden="true">{format(display)}</span>
            <span className="sr-only">{format(target)}</span>
        </>
    );
};

export default AnimatedNumber;
