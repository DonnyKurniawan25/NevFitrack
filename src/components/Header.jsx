import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header({ title, subtitle }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const initial = (user?.profile?.full_name || user?.username || "?")
        .charAt(0)
        .toUpperCase();

    return (
        <header className="app-header">
            <div>
                <h1>{title}</h1>
                {subtitle && <p>{subtitle}</p>}
            </div>
            <div className="avatar" onClick={() => navigate("/profile")}>
                {initial}
            </div>
        </header>
    );
}
