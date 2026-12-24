import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import AnimatedNumber from "../ui/AnimatedNumber";

const StatCard = ({
    title,
    value = 0,
    format,
    description,
    icon: Icon,
    tone = "indigo",
    change,
}) => {
    const direction = change > 0 ? "up" : change < 0 ? "down" : "flat";
    const ChangeIcon = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus }[
        direction
    ];

    return (
        <article className="stat-card">
            <div className="stat-card-top">
                <div className={`stat-card-icon tone-${tone}`}>
                    {Icon && <Icon size={20} strokeWidth={2.2} />}
                </div>

                {Number.isFinite(change) && (
                    <div
                        className={`stat-card-trend trend-${direction}`}
                        title="Latest attempt compared with the one before"
                    >
                        <ChangeIcon size={13} strokeWidth={2.5} />
                        <span>
                            {change > 0 ? "+" : ""}
                            {change} pts
                        </span>
                    </div>
                )}
            </div>

            <div className="stat-card-content">
                <p className="stat-card-title">{title}</p>
                <h3 className="stat-card-value">
                    <AnimatedNumber value={value} format={format} />
                </h3>
                {description && (
                    <p className="stat-card-description">{description}</p>
                )}
            </div>
        </article>
    );
};

export default StatCard;
