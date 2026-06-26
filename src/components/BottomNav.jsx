import { NavLink } from "react-router-dom";

const items = [
    { to: "/", label: "Beranda", ico: "🏠" },
    { to: "/weight", label: "Berat", ico: "⚖️" },
    { to: "/meals", label: "Makan", ico: "🍽️" },
    { to: "/exercise", label: "Olahraga", ico: "🏃" },
    { to: "/water", label: "Air", ico: "💧" },
];

export default function BottomNav() {
    return (
        <nav className="bottom-nav">
            {items.map((i) => (
                <NavLink
                    key={i.to}
                    to={i.to}
                    end={i.to === "/"}
                    className={({ isActive }) =>
                        "nav-item" + (isActive ? " active" : "")
                    }
                >
                    <span className="nav-ico">{i.ico}</span>
                    <span>{i.label}</span>
                </NavLink>
            ))}
        </nav>
    );
}
