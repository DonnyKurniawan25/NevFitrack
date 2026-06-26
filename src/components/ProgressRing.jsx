export default function ProgressRing({
    percent = 0,
    size = 120,
    stroke = 11,
    color = "#10b981",
    track = "rgba(255,255,255,0.08)",
    value,
    label,
}) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, percent));
    const offset = c - (clamped / 100) * c;

    return (
        <div className="ring" style={{ width: size, height: size }}>
            <svg width={size} height={size}>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke={track}
                    strokeWidth={stroke}
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={offset}
                    style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(0.4,0,0.2,1)" }}
                />
            </svg>
            <div className="ring-center">
                <div>
                    <div className="ring-value" style={{ color }}>
                        {value}
                    </div>
                    {label && <div className="ring-label">{label}</div>}
                </div>
            </div>
        </div>
    );
}
