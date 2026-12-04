import { useState } from "react";
import { Star } from "lucide-react";

export default function StarRating({
    value = 0,
    onChange,
    readOnly = false,
    size = 18,
    showValue = false,
    label = "Rating",
}) {
    const [hovered, setHovered] = useState(0);
    const activeValue = hovered || Number(value) || 0;

    return (
        <div
            className="inline-flex items-center gap-1"
            role={readOnly ? "img" : "radiogroup"}
            aria-label={`${label}${readOnly ? `: ${Number(value).toFixed(1)} out of 5` : ""}`}
            onMouseLeave={() => setHovered(0)}
        >
            {Array.from({ length: 5 }, (_, index) => {
                const rating = index + 1;
                const filled = rating <= activeValue;
                const star = (
                    <Star
                        size={size}
                        className={`transition-all duration-150 ${filled ? "fill-amber-400 text-amber-400" : "fill-transparent text-slate-300"
                            } ${!readOnly && hovered === rating ? "scale-125" : ""}`}
                    />
                );

                return readOnly ? (
                    <span key={rating}>{star}</span>
                ) : (
                    <button
                        key={rating}
                        type="button"
                        role="radio"
                        aria-checked={Number(value) === rating}
                        aria-label={`${rating} star${rating === 1 ? "" : "s"}`}
                        onMouseEnter={() => setHovered(rating)}
                        onFocus={() => setHovered(rating)}
                        onBlur={() => setHovered(0)}
                        onClick={() => onChange?.(rating)}
                        className="rounded-sm transition-transform hover:scale-110"
                    >
                        {star}
                    </button>
                );
            })}
            {showValue && <span className="ml-1 text-sm font-semibold text-slate-700">{Number(value).toFixed(1)}</span>}
        </div>
    );
}