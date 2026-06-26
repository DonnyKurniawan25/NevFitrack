import { useEffect, useState } from "react";
import Header from "../components/Header";
import ProgressRing from "../components/ProgressRing";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const today = () => new Date().toISOString().slice(0, 10);
const CUP = 250; // ml per glass

export default function Water() {
    const { user } = useAuth();
    const [items, setItems] = useState([]);
    const [weight, setWeight] = useState("");
    const target = user?.profile?.daily_water_target_ml || 2000;

    const load = async () => {
        const { data } = await api.get(`/water/?date=${today()}`);
        setItems(data);
    };
    const loadWeight = async () => {
        const { data } = await api.get("/weights/");
        setWeight(data[0]?.weight_kg || user?.profile?.starting_weight || "");
    };
    useEffect(() => {
        load();
        loadWeight();
    }, []);

    const total = items.reduce((s, w) => s + w.amount_ml, 0);
    const percent = Math.min(100, Math.round((total / target) * 100));
    const cupsTarget = Math.ceil(target / CUP);
    const cupsDone = Math.round(total / CUP);

    const add = async (amount) => {
        await api.post("/water/", {
            amount_ml: amount,
            weight_kg: weight ? parseFloat(weight) : null,
            date: today(),
        });
        load();
    };

    const removeLast = async () => {
        if (items.length === 0) return;
        await api.delete(`/water/${items[0].id}/`);
        load();
    };

    return (
        <>
            <Header title="Air Minum" subtitle={`Target: ${target} ml / hari`} />
            <div className="screen">
                <div className="card" style={{ textAlign: "center" }}>
                    <div style={{ display: "grid", placeItems: "center", marginBottom: 6 }}>
                        <ProgressRing
                            percent={percent}
                            size={150}
                            stroke={13}
                            color="#22d3ee"
                            value={`${total}`}
                            label="ml diminum"
                        />
                    </div>
                    <div style={{ color: "var(--muted)", fontSize: 13 }}>
                        {percent}% dari target {target} ml
                    </div>
                    <div className="water-cups">
                        {Array.from({ length: cupsTarget }).map((_, i) => (
                            <span key={i} className={"cup" + (i < cupsDone ? " filled" : "")}>
                                🥤
                            </span>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <div className="card-title">💦 Tambah Cepat</div>
                    <div className="field">
                        <label>Berat badan saat ini (kg)</label>
                        <input
                            type="number"
                            step="0.1"
                            value={weight}
                            onChange={(e) => setWeight(e.target.value)}
                            placeholder="untuk pemantauan berat"
                        />
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                        <button className="quick-btn primary" onClick={() => add(250)}>
                            +250 ml
                        </button>
                        <button className="quick-btn primary" onClick={() => add(500)}>
                            +500 ml
                        </button>
                        <button className="quick-btn" onClick={removeLast}>
                            ↩ Hapus
                        </button>
                    </div>
                </div>

                <div className="card">
                    <div className="card-title">Log Hari Ini</div>
                    {items.length === 0 ? (
                        <div className="empty">Belum minum air hari ini. Yuk hidrasi! 💦</div>
                    ) : (
                        items.map((it) => (
                            <div className="list-item" key={it.id}>
                                <div className="li-main">
                                    <div className="li-icon" style={{ background: "#06b6d433" }}>
                                        💧
                                    </div>
                                    <div className="li-title">{it.amount_ml} ml</div>
                                </div>
                                <div className="li-sub">
                                    {new Date(it.created_at).toLocaleTimeString("id-ID", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    );
}
