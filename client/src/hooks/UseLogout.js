import useAxiosPrivate from "./useAxiosPrivate";
import UseAppNavigation from "./useAppNavigation";
import { useAuth } from "./useAuth";
const useLogout = () => {
    const { setAuth } = useAuth();
    const axiosPrivate = useAxiosPrivate();
    const { navigateTo } = UseAppNavigation();

    return async () => {
        try {
            await axiosPrivate.post("http://localhost:3000/auth/refreshToken/logout");
        } catch (err) {
            console.error("Logout failed:", err);
        } finally {
            setAuth({});
            navigateTo("/login");
        }
    };
};

export default useLogout;