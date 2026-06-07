import { Navigate, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import useRefreshToken from "../hooks/useRefreshToken";
import useAuth from "../hooks/useAuth";
import LandingPage from "../Pages/LandingPage";
import { FiLoader } from "react-icons/fi";
import styles from "./PersistLogin.module.css";

const LoadingScreen = () => (
    <div className={styles.loadingScreen}>
        <FiLoader className={styles.spinner} />
        <p className={styles.loadingText}>Loading...</p>
    </div>
);

const PersistLogin = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [hasAttemptedRefresh, setHasAttemptedRefresh] = useState(false);
    const refresh = useRefreshToken();
    const { auth } = useAuth();
    useEffect(() => {
        let isMounted = true;

        const complete = () => {
            if (isMounted) {
                setIsLoading(false);
                setHasAttemptedRefresh(true);
            }
        };

        const verifyRefreshToken = async () => {
            try {
                await refresh();
            } catch (error) {
                console.error("Refresh token verification failed:", error);
            } finally {
                complete();
            }
        };

        if (!hasAttemptedRefresh) {
            if (!auth?.accessToken) {
                verifyRefreshToken();
            } else {
                complete();
            }
        }

        return () => {
            isMounted = false;
        };
    }, [auth?.accessToken, hasAttemptedRefresh, refresh]);

    return (
        <>
            {isLoading
                ? <LoadingScreen />
                : window.location.pathname === "/" ? <LandingPage /> : auth?.accessToken
                    ? <Outlet />
                    : <Navigate to="/login" replace />
            }
        </>
    );
}

export default PersistLogin;