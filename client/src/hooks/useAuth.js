import { useContext } from "react";
import AuthContext from "../Context/AuthProvidor.jsx";

export const useAuth = ()=>{
    return useContext(AuthContext);
}
export default useAuth;