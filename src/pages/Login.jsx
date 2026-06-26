import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { login } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await login(username, password);
        } catch {
            setError("Username atau kata sandi salah.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrap">
            <div className="auth-logo">
                <div className="mark">🏃</div>
                <h1>NevFitrack</h1>
                <p>Pantau kesehatan & berat badanmu</p>
            </div>
            <form onSubmit={submit}>
                <div className="auth-card">
                    {error && <div className="error-box">{error}</div>}
                    <div className="field">
                        <label>Username</label>
                        <input
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Masukkan username"
                            required
                        />
                    </div>
                    <div className="field">
                        <label>Kata Sandi</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Masukkan kata sandi"
                            required
                        />
                    </div>
                    <button className="btn" disabled={loading}>
                        {loading ? "Memproses..." : "Masuk"}
                    </button>
                </div>
            </form>
            <p className="auth-link">
                Belum punya akun? <Link to="/register">Daftar</Link>
            </p>
        </div>
    );
}
