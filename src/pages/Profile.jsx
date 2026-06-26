import { useEffect, useState } from "react";
import Header from "../components/Header";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
    const { user, refreshUser, logout } = useAuth();
    const [form, setForm] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [rec, setRec] = useState(null);
    const [calcLoading, setCalcLoading] = useState(false);

    useEffect(() => {
        if (user?.profile) {
            const p = user.profile;
            setForm({
                full_name: p.full_name || "",
                gender: p.gender || "M",
                birth_date: p.birth_date || "",
                height_cm: p.height_cm || 170,
                activity_level: p.activity_level || "light",
                starting_weight: p.starting_weight || "",
                goal_weight: p.goal_weight || "",
                daily_calorie_target: p.daily_calorie_target || 2000,
                daily_water_target_ml: p.daily_water_target_ml || 2000,
            });
        }
    }, [user]);

    if (!form) return <div className="spinner" />;

    const change = (k, v) => setForm({ ...form, [k]: v });

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        setSaved(false);
        try {
            const payload = {
                profile: {
                    ...form,
                    birth_date: form.birth_date || null,
                    starting_weight: form.starting_weight
                        ? parseFloat(form.starting_weight)
                        : null,
                    goal_weight: form.goal_weight ? parseFloat(form.goal_weight) : null,
                    height_cm: parseFloat(form.height_cm),
                    daily_calorie_target: parseInt(form.daily_calorie_target, 10),
                    daily_water_target_ml: parseInt(form.daily_water_target_ml, 10),
                },
            };
            await api.patch("/auth/me/", payload);
            await refreshUser();
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } finally {
            setSaving(false);
        }
    };

    const autoCalcCalories = async () => {
        setCalcLoading(true);
        try {
            const { data } = await api.post("/calorie-target/");
            setRec(data);
            setForm((f) => ({
                ...f,
                daily_calorie_target: data.recommended_target,
            }));
            await refreshUser();
        } catch (err) {
            alert(
                err.response?.data?.detail ||
                "Gagal menghitung. Pastikan tinggi, tanggal lahir, dan berat sudah diisi."
            );
        } finally {
            setCalcLoading(false);
        }
    };

    return (
        <>
            <Header title="Profil Saya" subtitle={user.username} />
            <div className="screen">
                <form onSubmit={save}>
                    <div className="card">
                        <div className="card-title">Data Diri</div>
                        <div className="field">
                            <label>Nama Lengkap</label>
                            <input
                                value={form.full_name}
                                onChange={(e) => change("full_name", e.target.value)}
                            />
                        </div>
                        <div className="field">
                            <label>Jenis Kelamin</label>
                            <select
                                value={form.gender}
                                onChange={(e) => change("gender", e.target.value)}
                            >
                                <option value="M">Laki-laki</option>
                                <option value="F">Perempuan</option>
                            </select>
                        </div>
                        <div className="field">
                            <label>Tanggal Lahir</label>
                            <input
                                type="date"
                                value={form.birth_date}
                                onChange={(e) => change("birth_date", e.target.value)}
                            />
                        </div>
                        <div className="field">
                            <label>Tinggi Badan (cm)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={form.height_cm}
                                onChange={(e) => change("height_cm", e.target.value)}
                            />
                        </div>
                        <div className="field">
                            <label>Tingkat Aktivitas</label>
                            <select
                                value={form.activity_level}
                                onChange={(e) => change("activity_level", e.target.value)}
                            >
                                <option value="sedentary">Jarang olahraga</option>
                                <option value="light">Ringan (1-3x/minggu)</option>
                                <option value="moderate">Sedang (3-5x/minggu)</option>
                                <option value="active">Aktif (6-7x/minggu)</option>
                                <option value="very_active">Sangat aktif</option>
                            </select>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-title">Target Diet</div>
                        <div className="field">
                            <label>Berat Awal (kg)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={form.starting_weight}
                                onChange={(e) => change("starting_weight", e.target.value)}
                            />
                        </div>
                        <div className="field">
                            <label>Berat Target (kg)</label>
                            <input
                                type="number"
                                step="0.1"
                                value={form.goal_weight}
                                onChange={(e) => change("goal_weight", e.target.value)}
                            />
                        </div>
                        <div className="field">
                            <label>Target Kalori Harian (kkal)</label>
                            <input
                                type="number"
                                value={form.daily_calorie_target}
                                onChange={(e) => change("daily_calorie_target", e.target.value)}
                            />
                        </div>
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={autoCalcCalories}
                            disabled={calcLoading}
                            style={{ marginBottom: 14 }}
                        >
                            {calcLoading ? "Menghitung..." : "🧮 Hitung Otomatis (BMR/TDEE)"}
                        </button>
                        {rec && (
                            <div
                                className="card"
                                style={{ background: "var(--card-2)", marginBottom: 14 }}
                            >
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                                    <span style={{ color: "var(--muted)" }}>BMR (metabolisme basal)</span>
                                    <strong>{rec.bmr} kkal</strong>
                                </div>
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginTop: 6 }}>
                                    <span style={{ color: "var(--muted)" }}>TDEE (pemeliharaan)</span>
                                    <strong>{rec.tdee} kkal</strong>
                                </div>
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginTop: 6 }}>
                                    <span style={{ color: "var(--muted)" }}>
                                        Rekomendasi ({rec.mode === "deficit" ? "defisit" : rec.mode === "surplus" ? "surplus" : "jaga berat"})
                                    </span>
                                    <strong style={{ color: "var(--green)" }}>{rec.recommended_target} kkal</strong>
                                </div>
                                {rec.deficit !== 0 && (
                                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>
                                        {rec.deficit > 0
                                            ? `Defisit ${rec.deficit} kkal/hari ≈ turun ~${(rec.deficit * 7 / 7700).toFixed(1)} kg/minggu`
                                            : `Surplus ${Math.abs(rec.deficit)} kkal/hari untuk menambah berat`}
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="field">
                            <label>Target Air Harian (ml)</label>
                            <input
                                type="number"
                                value={form.daily_water_target_ml}
                                onChange={(e) =>
                                    change("daily_water_target_ml", e.target.value)
                                }
                            />
                        </div>
                    </div>

                    {saved && (
                        <div
                            className="error-box"
                            style={{ background: "#10b98122", color: "#6ee7b7" }}
                        >
                            Profil tersimpan ✓
                        </div>
                    )}
                    <button className="btn" disabled={saving}>
                        {saving ? "Menyimpan..." : "Simpan Profil"}
                    </button>
                </form>

                <button
                    className="btn btn-ghost"
                    style={{ marginTop: 12 }}
                    onClick={logout}
                >
                    Keluar
                </button>
            </div>
        </>
    );
}
