import { useEffect, useState } from "react";
import api from "../api/client";
import ProgressRing from "./ProgressRing";

const typeStyle = {
    warning: { bg: "rgba(248,113,113,0.12)", border: "rgba(248,113,113,0.3)", color: "#fca5a5" },
    info: { bg: "rgba(96,165,250,0.12)", border: "rgba(96,165,250,0.3)", color: "#93c5fd" },
    success: { bg: "rgba(52,211,153,0.12)", border: "rgba(52,211,153,0.3)", color: "#6ee7b7" },
};

export default function AICoach() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api
            .get("/coach/")
            .then((res) => setData(res.data))
            .finally(() => setLoading(false));
    }, []);

    const scoreColor = (s) =>
        s >= 85 ? "#34d399" : s >= 65 ? "#fbbf24" : "#f87171";

    return (
        <div
            className="card"
            style={{
                background:
                    "linear-gradient(135deg, rgba(167,139,250,0.16), rgba(34,211,238,0.1))",
                border: "1px solid rgba(167,139,250,0.3)",
            }}
        >
            <div className="card-title" style={{ color: "#c4b5fd", justifyContent: "space-between" }}>
                <span>🤖 AI Coach</span>
                {data && (
                    <span
                        style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: "3px 9px",
                            borderRadius: 12,
                            letterSpacing: 0.3,
                            background:
                                data.source === "llm"
                                    ? "rgba(167,139,250,0.25)"
                                    : "rgba(255,255,255,0.08)",
                            color: data.source === "llm" ? "#ddd6fe" : "var(--muted)",
                        }}
                    >
                        {data.source === "llm" ? `✨ ${data.model || "AI"}` : "Mode lokal"}
                    </span>
                )}
            </div>

            {loading ? (
                <div style={{ textAlign: "center", color: "var(--muted)", padding: 12 }}>
                    Menganalisis data...
                </div>
            ) : !data ? (
                <div className="empty">Belum bisa memuat rekomendasi.</div>
            ) : (
                <>
                    <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
                        <ProgressRing
                            percent={data.score}
                            size={84}
                            stroke={9}
                            color={scoreColor(data.score)}
                            value={data.score}
                            label="skor"
                        />
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4 }}>
                                {data.summary}
                            </div>
                        </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {data.recommendations.map((r, i) => {
                            const st = typeStyle[r.type] || typeStyle.info;
                            return (
                                <div
                                    key={i}
                                    style={{
                                        display: "flex",
                                        gap: 12,
                                        padding: "12px 14px",
                                        background: st.bg,
                                        border: `1px solid ${st.border}`,
                                        borderRadius: 14,
                                    }}
                                >
                                    <span style={{ fontSize: 22, lineHeight: 1 }}>{r.icon}</span>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 14, color: st.color }}>
                                            {r.title}
                                        </div>
                                        <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 3, lineHeight: 1.5 }}>
                                            {r.detail}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}
