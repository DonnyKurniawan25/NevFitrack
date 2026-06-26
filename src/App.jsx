import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Weight from "./pages/Weight";
import Meals from "./pages/Meals";
import Exercise from "./pages/Exercise";
import Water from "./pages/Water";
import Profile from "./pages/Profile";

function Protected({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="spinner" />;
    if (!user) return <Navigate to="/login" replace />;
    return <Layout>{children}</Layout>;
}

function PublicOnly({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="spinner" />;
    if (user) return <Navigate to="/" replace />;
    return children;
}

export default function App() {
    return (
        <Routes>
            <Route
                path="/login"
                element={
                    <PublicOnly>
                        <Login />
                    </PublicOnly>
                }
            />
            <Route
                path="/register"
                element={
                    <PublicOnly>
                        <Register />
                    </PublicOnly>
                }
            />
            <Route
                path="/"
                element={
                    <Protected>
                        <Dashboard />
                    </Protected>
                }
            />
            <Route
                path="/weight"
                element={
                    <Protected>
                        <Weight />
                    </Protected>
                }
            />
            <Route
                path="/meals"
                element={
                    <Protected>
                        <Meals />
                    </Protected>
                }
            />
            <Route
                path="/exercise"
                element={
                    <Protected>
                        <Exercise />
                    </Protected>
                }
            />
            <Route
                path="/water"
                element={
                    <Protected>
                        <Water />
                    </Protected>
                }
            />
            <Route
                path="/profile"
                element={
                    <Protected>
                        <Profile />
                    </Protected>
                }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
