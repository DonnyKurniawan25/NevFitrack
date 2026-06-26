import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
    const { register } = useAuth();
    const [form, setForm] = useState({ username: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await register(form.username, form.email, form.password);
        } catch (err) {
            const data = err.response?.data;
            const msg =
                data?.username?.[0] ||
                data?.password?.[0] ||
                data?.email?.[0] ||
                "Pendaftaran gagal. Coba lagi.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrap">
            <div className="auth-logo">
                <div className="mark">🏃</div>
                <h1>Buat Akun</h1>
                <p>Mulai perjalanan sehatmu hari ini</p>
            </div>
            <form onSubmit={submit}>
                <div className="auth-card">
                    {error && <div className="error-box">{error}</div>}
                    <div className="field">
                        <label>Username</label>
                        <input
                            name="username"
                            value={form.username}
                            onChange={change}
                            placeholder="Pilih username"
                            required
                        />
                    </div>
                    <div className="field">
                        <label>Email</label>
                        <input
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={change}
                            placeholder="email@contoh.com"
                        />
                    </div>
                    <div className="field">
                        <label>Kata Sandi</label>
                        <input
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={change}
                            placeholder="Minimal 8 karakter"
                            required
                        />
                    </div>
                    <button className="btn" disabled={loading}>
                        {loading ? "Memproses..." : "Daftar"}
                    </button>
                </div>
            </form>
            <p className="auth-link">
                Sudah punya akun? <Link to="/login">Masuk</Link>
            </p>
        </div>
    );
}
