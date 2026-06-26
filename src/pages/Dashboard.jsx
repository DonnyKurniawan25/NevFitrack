import { useEffect, useState } from "react";
import {
    Area,
    AreaChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import Header from "../components/Header";
import ProgressRing from "../components/ProgressRing";
import AICoach from "../components/AICoach";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const bmiColors = {
    Kurus: "#60a5fa",
    Normal: "#34d399",
    Berlebih: "#fbbf24",
    Obesitas: "#f87171",
};

export default function Dashboard() {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        try {
            const res = await api.get("/dashboard/");
            setData(res.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    if (loading) return <div className="spinner" />;

    const name = user?.profile?.full_name || user?.username;
    const cal = data.calories;
    const water = data.water;
    const rec = data.calorie_recommendation;
    const trend = (data.weight_trend || []).map((d) => ({
        date: d.date.slice(5),
        berat: d.weight_kg,
    }));

    const calPct = Math.min(100, Math.round((cal.net / cal.target) * 100));
    const calColor = cal.net > cal.target ? "#f87171" : "#34d399";

    return (
        <>
            <Header title={`Halo, ${name} 👋`} subtitle="Ini ringkasan harianmu" />
            <div className="screen">
                {/* AI Coach */}
                <AICoach />

                {/* BMI + weight */}
                <div className="card">
                    <div className="card-title">⚖️ Status Berat Badan</div>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <div>
                            <div className="big-number">
                                {data.latest_weight ?? "--"}
                                <span style={{ fontSize: 16, color: "var(--muted)" }}> kg</span>
                            </div>
                            {data.goal_weight && (
                                <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>
                                    🎯 Target: {data.goal_weight} kg
                                </div>
                            )}
                            {data.bmi_category && (
                                <span
                                    className="bmi-badge"
                                    style={{
                                        background: (bmiColors[data.bmi_category] || "#64748b") + "26",
                                        color: bmiColors[data.bmi_category] || "#94a3b8",
                                    }}
                                >
                                    ● {data.bmi_category}
                                </span>
                            )}
                        </div>
                        <ProgressRing
                            percent={data.bmi ? Math.min(100, (data.bmi / 40) * 100) : 0}
                            size={108}
                            color={bmiColors[data.bmi_category] || "#34d399"}
                            value={data.bmi ?? "--"}
                            label="BMI"
                        />
                    </div>
                    {data.goal_progress_percent != null && (
                        <>
                            <div className="progress-bar">
                                <span style={{ width: `${data.goal_progress_percent}%` }} />
                            </div>
                            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>
                                {data.goal_progress_percent}% menuju target berat
                            </div>
                        </>
                    )}
                </div>

                {/* Calories ring */}
                <div className="card">
                    <div className="card-title">🔥 Kalori Hari Ini</div>
                    <div className="ring-wrap" style={{ display: "flex", alignItems: "center", gap: 18 }}>
                        <ProgressRing
                            percent={calPct}
                            size={128}
                            color={calColor}
                            value={cal.remaining}
                            label="sisa kkal"
                        />
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
                            <Row label="Masuk" value={`${cal.consumed} kkal`} color="var(--orange)" dot />
                            <Row label="Terbakar" value={`${cal.burned} kkal`} color="var(--red)" dot />
                            <Row label="Target" value={`${cal.target} kkal`} color="var(--green-2)" dot />
                        </div>
                    </div>
                </div>

                {/* BMR / TDEE recommendation */}
                {rec && (
                    <div className="card">
                        <div className="card-title">🧮 Kebutuhan Kalori (BMR/TDEE)</div>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                            <Mini label="BMR" value={rec.bmr} color="var(--blue)" />
                            <Mini label="TDEE" value={rec.tdee} color="var(--cyan)" />
                            <Mini label="Rekomendasi" value={rec.recommended_target} color="var(--green-2)" />
                        </div>
                        <div
                            style={{
                                fontSize: 12.5,
                                color: "var(--muted)",
                                marginTop: 12,
                                textAlign: "center",
                                padding: "10px",
                                background: "rgba(255,255,255,0.04)",
                                borderRadius: 12,
                            }}
                        >
                            {rec.mode === "deficit"
                                ? `Defisit ${rec.deficit} kkal/hari untuk menurunkan berat 📉`
                                : rec.mode === "surplus"
                                    ? "Surplus kalori untuk menambah berat 📈"
                                    : "Jaga berat badan saat ini ⚖️"}
                        </div>
                    </div>
                )}

                {/* Water + deficit */}
                <div className="grid-2">
                    <div className="stat" style={{ alignItems: "center", textAlign: "center" }}>
                        <ProgressRing
                            percent={water.percent}
                            size={96}
                            stroke={9}
                            color="#22d3ee"
                            value={`${(water.consumed_ml / 1000).toFixed(1)}L`}
                            label="air"
                        />
                        <span className="label" style={{ marginTop: 8 }}>
                            dari {(water.target_ml / 1000).toFixed(1)}L target
                        </span>
                    </div>
                    <div className="stat">
                        <div className="icon" style={{ background: "rgba(251,191,36,0.16)" }}>
                            {cal.target - cal.net > 0 ? "🎯" : "⚠️"}
                        </div>
                        <span className="label">Defisit Kalori</span>
                        <span className="value" style={{ color: calColor }}>
                            {Math.abs(cal.target - cal.net)}
                            <span className="unit"> kkal</span>
                        </span>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                            {cal.target - cal.net >= 0 ? "Defisit (baik) ✓" : "Surplus hari ini"}
                        </div>
                    </div>
                </div>

                {/* Weight trend */}
                <div className="card">
                    <div className="card-title">📈 Tren Berat (30 hari)</div>
                    {trend.length > 1 ? (
                        <ResponsiveContainer width="100%" height={170}>
                            <AreaChart data={trend} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#34d399" stopOpacity={0.55} />
                                        <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: "#8b9bb4", fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                    interval="preserveStartEnd"
                                    minTickGap={28}
                                />
                                <YAxis
                                    domain={["dataMin - 1", "dataMax + 1"]}
                                    tick={{ fill: "#8b9bb4", fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={40}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: "#18253c",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        borderRadius: 12,
                                        color: "#fff",
                                    }}
                                    labelStyle={{ color: "#8b9bb4" }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="berat"
                                    stroke="#34d399"
                                    strokeWidth={3}
                                    fill="url(#g)"
                                    dot={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="empty">
                            Catat berat badanmu beberapa hari untuk melihat tren 📈
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

function Mini({ label, value, color }) {
    return (
        <div
            style={{
                textAlign: "center",
                flex: 1,
                padding: "12px 6px",
                background: "rgba(255,255,255,0.04)",
                borderRadius: 14,
            }}
        >
            <div style={{ fontSize: 22, fontWeight: 800, color }}>{value}</div>
            <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 2 }}>{label}</div>
        </div>
    );
}

function Row({ label, value, color, dot }) {
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--muted)", fontSize: 13 }}>
                {dot && (
                    <span
                        style={{ width: 9, height: 9, borderRadius: "50%", background: color, display: "inline-block" }}
                    />
                )}
                {label}
            </span>
            <strong style={{ fontSize: 14 }}>{value}</strong>
        </div>
    );
}
