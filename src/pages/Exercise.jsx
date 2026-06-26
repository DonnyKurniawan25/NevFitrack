import { useEffect, useState } from "react";
import Header from "../components/Header";
import Modal from "../components/Modal";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const today = () => new Date().toISOString().slice(0, 10);

export default function Exercise() {
    const { user } = useAuth();
    const [items, setItems] = useState([]);
    const [types, setTypes] = useState([]);
    const [open, setOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        key: "",
        name: "",
        met: 0,
        emoji: "🏃",
        duration_min: "",
        weight_kg: "",
        date: today(),
    });

    const load = async () => {
        const { data } = await api.get(`/exercises/?date=${today()}`);
        setItems(data);
    };

    const loadTypes = async () => {
        const { data } = await api.get("/exercise-types/");
        setTypes(data);
    };

    const lastWeight = async () => {
        const { data } = await api.get("/weights/");
        return data[0]?.weight_kg || user?.profile?.starting_weight || "";
    };

    useEffect(() => {
        load();
        loadTypes();
    }, []);

    const totalCal = items.reduce((s, e) => s + e.calories_burned, 0);
    const totalMin = items.reduce((s, e) => s + e.duration_min, 0);

    const openModal = async () => {
        const w = await lastWeight();
        setForm({
            key: "",
            name: "",
            met: 0,
            emoji: "🏃",
            duration_min: "",
            weight_kg: w,
            date: today(),
        });
        setOpen(true);
    };

    // Live calculation: MET x berat x (durasi/60)
    const estCalories =
        form.met && form.weight_kg && form.duration_min
            ? Math.round(form.met * form.weight_kg * (form.duration_min / 60))
            : 0;

    const save = async (e) => {
        e.preventDefault();
        if (!form.key) {
            alert("Pilih jenis olahraga dulu.");
            return;
        }
        setSaving(true);
        try {
            await api.post("/exercises/", {
                name: form.name,
                met: form.met,
                duration_min: parseInt(form.duration_min || 0, 10),
                weight_kg: parseFloat(form.weight_kg),
                date: form.date,
            });
            setOpen(false);
            load();
        } finally {
            setSaving(false);
        }
    };

    const remove = async (id) => {
        await api.delete(`/exercises/${id}/`);
        load();
    };

    return (
        <>
            <Header
                title="Olahraga"
                subtitle={`${totalMin} menit · ${totalCal} kkal terbakar`}
            />
            <div className="screen">
                <div className="card">
                    <div className="card-title">🏃 Aktivitas Hari Ini</div>
                    {items.length === 0 ? (
                        <div className="empty">Belum ada olahraga dicatat hari ini.</div>
                    ) : (
                        items.map((it) => (
                            <div className="list-item" key={it.id}>
                                <div className="li-main">
                                    <div className="li-icon" style={{ background: "rgba(248,113,113,0.16)" }}>
                                        🏃
                                    </div>
                                    <div>
                                        <div className="li-title">{it.name}</div>
                                        <div className="li-sub">
                                            {it.duration_min} menit · {it.weight_kg ? `${it.weight_kg} kg · ` : ""}
                                            {it.calories_burned} kkal 🔥
                                        </div>
                                    </div>
                                </div>
                                <button className="li-del" onClick={() => remove(it.id)}>
                                    🗑️
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <button className="fab" onClick={openModal}>
                +
            </button>

            {open && (
                <Modal title="Tambah Olahraga" onClose={() => setOpen(false)}>
                    <form onSubmit={save}>
                        <div className="field">
                            <label>Jenis Olahraga</label>
                            <div className="chip-row" style={{ maxHeight: 130, overflowY: "auto" }}>
                                {types.map((t) => (
                                    <span
                                        key={t.key}
                                        className={"chip" + (form.key === t.key ? " active" : "")}
                                        onClick={() =>
                                            setForm({
                                                ...form,
                                                key: t.key,
                                                name: t.label,
                                                met: t.met,
                                                emoji: t.emoji,
                                            })
                                        }
                                    >
                                        {t.emoji} {t.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="grid-2">
                            <div className="field">
                                <label>Durasi (menit)</label>
                                <input
                                    type="number"
                                    value={form.duration_min}
                                    onChange={(e) => setForm({ ...form, duration_min: e.target.value })}
                                    placeholder="30"
                                    required
                                />
                            </div>
                            <div className="field">
                                <label>Berat saat ini (kg)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    value={form.weight_kg}
                                    onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                                    placeholder="contoh: 70"
                                    required
                                />
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                padding: "14px 16px",
                                background: "rgba(16,185,129,0.1)",
                                border: "1px solid rgba(16,185,129,0.25)",
                                borderRadius: 14,
                                marginBottom: 16,
                            }}
                        >
                            <span style={{ color: "var(--muted)", fontSize: 13 }}>
                                🔥 Estimasi kalori terbakar
                            </span>
                            <strong style={{ fontSize: 22, color: "var(--green-2)" }}>
                                {estCalories} kkal
                            </strong>
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--muted)", marginBottom: 14, textAlign: "center" }}>
                            Dihitung otomatis: MET ({form.met || "–"}) × berat × durasi
                        </div>

                        <button className="btn" disabled={saving}>
                            {saving ? "Menyimpan..." : "Simpan"}
                        </button>
                    </form>
                </Modal>
            )}
        </>
    );
}
