import { useEffect, useState } from "react";
import Header from "../components/Header";
import Modal from "../components/Modal";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const today = () => new Date().toISOString().slice(0, 10);
const TYPES = [
    { v: "breakfast", l: "Sarapan", i: "🌅" },
    { v: "lunch", l: "Makan Siang", i: "☀️" },
    { v: "dinner", l: "Makan Malam", i: "🌙" },
    { v: "snack", l: "Camilan", i: "🍪" },
];

export default function Meals() {
    const { user } = useAuth();
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({
        name: "",
        meal_type: "breakfast",
        calories: "",
        weight_kg: "",
        date: today(),
    });
    const [saving, setSaving] = useState(false);

    const load = async () => {
        const { data } = await api.get(`/meals/?date=${today()}`);
        setItems(data);
    };
    useEffect(() => {
        load();
    }, []);

    const total = items.reduce((s, m) => s + m.calories, 0);

    const openModal = async () => {
        const { data } = await api.get("/weights/");
        const w = data[0]?.weight_kg || user?.profile?.starting_weight || "";
        setForm({ name: "", meal_type: "breakfast", calories: "", weight_kg: w, date: today() });
        setOpen(true);
    };

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post("/meals/", {
                name: form.name,
                meal_type: form.meal_type,
                calories: parseInt(form.calories || 0, 10),
                weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : null,
                date: form.date,
            });
            setOpen(false);
            load();
        } finally {
            setSaving(false);
        }
    };

    const remove = async (id) => {
        await api.delete(`/meals/${id}/`);
        load();
    };

    const iconOf = (t) => TYPES.find((x) => x.v === t)?.i || "🍽️";

    return (
        <>
            <Header title="Makanan" subtitle={`Total hari ini: ${total} kkal`} />
            <div className="screen">
                <div className="card">
                    <div className="card-title">Makanan Hari Ini</div>
                    {items.length === 0 ? (
                        <div className="empty">Belum ada makanan dicatat hari ini.</div>
                    ) : (
                        items.map((it) => (
                            <div className="list-item" key={it.id}>
                                <div className="li-main">
                                    <div className="li-icon" style={{ background: "#f59e0b33" }}>
                                        {iconOf(it.meal_type)}
                                    </div>
                                    <div>
                                        <div className="li-title">{it.name}</div>
                                        <div className="li-sub">{it.meal_type_display}</div>
                                    </div>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                    <span style={{ fontWeight: 700 }}>{it.calories} kkal</span>
                                    <button className="li-del" onClick={() => remove(it.id)}>
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <button className="fab" onClick={openModal}>
                +
            </button>

            {open && (
                <Modal title="Tambah Makanan" onClose={() => setOpen(false)}>
                    <form onSubmit={save}>
                        <div className="field">
                            <label>Nama Makanan</label>
                            <input
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="contoh: Nasi goreng"
                                required
                            />
                        </div>
                        <div className="field">
                            <label>Jenis</label>
                            <div className="chip-row">
                                {TYPES.map((t) => (
                                    <span
                                        key={t.v}
                                        className={
                                            "chip" + (form.meal_type === t.v ? " active" : "")
                                        }
                                        onClick={() => setForm({ ...form, meal_type: t.v })}
                                    >
                                        {t.i} {t.l}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="field">
                            <label>Kalori (kkal)</label>
                            <input
                                type="number"
                                value={form.calories}
                                onChange={(e) => setForm({ ...form, calories: e.target.value })}
                                placeholder="contoh: 350"
                                required
                            />
                        </div>
                        <div className="field">
                            <label>Berat badan saat ini (kg)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={form.weight_kg}
                                onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                                placeholder="untuk pemantauan berat"
                            />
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
