import useAuth from "./useAuth";

const server = import.meta.env.VITE_SERVER_URL || "http://localhost:3000";

export default function useRefreshToken() {
    const { setAuth } = useAuth();

    return async () => {
        const res = await fetch(`${server}/auth/refreshToken`, {
            method: "POST",
            credentials: "include",
        });
        
        if (!res.ok) {
            throw new Error("Refresh failed");
        }
        
        const data = await res.json();
        
        if (!data.accessToken) {
            throw new Error("No access token in response");
        }
        
        setAuth({ accessToken: data.accessToken });
        return data.accessToken;
    };
}