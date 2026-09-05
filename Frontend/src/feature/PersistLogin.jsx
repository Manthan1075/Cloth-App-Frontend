import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { setUser } from "./userSlice";
import { getUser } from "../services/UserServices";

function PersistLogin({ children }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const user = useSelector((state) => state.user.user);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                if (user) {
                    setLoading(false);
                    return;
                }

                const res = await getUser();

                console.log("RESPONSE GET USER ::", res);

                if (res?.user) {
                    dispatch(setUser(res.user));
                }
            } catch (error) {
                console.error(
                    "Error initializing persistent login:",
                    error
                );
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, [dispatch]);

    useEffect(() => {
        if (loading) return;

        if (
            user?.role === "admin" &&
            !location.pathname.startsWith("/admin")
        ) {
            navigate("/admin/dashboard", {
                replace: true,
            });
        }
    }, [user, loading, location.pathname, navigate]);

    if (loading) {
        return null;
    }

    return children;
}

export default PersistLogin;