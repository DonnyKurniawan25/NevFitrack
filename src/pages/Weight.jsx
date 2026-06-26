import { useEffect, useState } from "react";
import Header from "../components/Header";
import Modal from "../components/Modal";
import api from "../api/client";

const today = () => new Date().toISOString().slice(0, 10);

export default function Weight() {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({ weight_kg: "", date: today(), note: "" });
    const [saving, setSaving] = useState(false);

    const load = async () => {
        const { data } = await api.get("/weights/");
        setItems(data);
    };
    useEffect(() => {
        load();
    }, []);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post("/weights/", {
                ...form,
                weight_kg: parseFloat(form.weight_kg),
            });
            setOpen(false);
            setForm({ weight_kg: "", date: today(), note: "" });
            load();
        } catch (err) {
            alert(
                err.response?.data?.non_field_errors?.[0] ||
                "Gagal menyimpan. Mungkin sudah ada catatan di tanggal ini."
            );
        } finally {
            setSaving(false);
        }
    };

    const remove = async (id) => {
        await api.delete(`/weights/${id}/`);
        load();
    };

    return (
        <>
            <Header title="Berat Badan" subtitle="Catat progres beratmu" />
            <div className="screen">
                <div className="card">
                    <div className="card-title">Riwayat Catatan</div>
                    {items.length === 0 ? (
                        <div className="empty">Belum ada catatan berat badan.</div>
                    ) : (
                        items.map((it) => (
                            <div className="list-item" key={it.id}>
                                <div className="li-main">
                                    <div className="li-icon" style={{ background: "#10b98133" }}>
                                        ⚖️
                                    </div>
                                    <div>
                                        <div className="li-title">{it.weight_kg} kg</div>
                                        <div className="li-sub">
                                            {it.date}
                                            {it.note ? ` · ${it.note}` : ""}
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

            <button className="fab" onClick={() => setOpen(true)}>
                +
            </button>

            {open && (
                <Modal title="Catat Berat Badan" onClose={() => setOpen(false)}>
                    <form onSubmit={save}>
                        <div className="field">
                            <label>Berat (kg)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={form.weight_kg}
                                onChange={(e) =>
                                    setForm({ ...form, weight_kg: e.target.value })
                                }
                                placeholder="contoh: 68.5"
                                required
                            />
                        </div>
                        <div className="field">
                            <label>Tanggal</label>
                            <input
                                type="date"
                                value={form.date}
                                onChange={(e) => setForm({ ...form, date: e.target.value })}
                                required
                            />
                        </div>
                        <div className="field">
                            <label>Catatan (opsional)</label>
                            <input
                                value={form.note}
                                onChange={(e) => setForm({ ...form, note: e.target.value })}
                                placeholder="Misal: setelah olahraga"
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
