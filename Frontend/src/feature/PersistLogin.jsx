import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUser } from "./userSlice";
import { getUser } from "../services/UserServices";

function PersistLogin({ children }) {
    const dispatch = useDispatch();

    const user = useSelector((state) => state.user.user);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                if (user) {
                    setLoading(false);
                    return;
                }

                // Only attempt to fetch user if a token exists
                const token = localStorage.getItem("token") || localStorage.getItem("adminToken");
                if (!token) {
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
    }, [dispatch, user]);

    if (loading) {
        return null;
    }

    return children;
}

export default PersistLogin;
