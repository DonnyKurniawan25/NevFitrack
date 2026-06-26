import BottomNav from "./BottomNav";

export default function Layout({ children }) {
    return (
        <div className="app-shell">
            {children}
            <BottomNav />
        </div>
    );
}
