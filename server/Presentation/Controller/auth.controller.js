import { getExpiryDate } from "../../Utils/date.utils.js";
import { createUser} from "../../DataAccess/Repositories/user.repository.js";

import * as authService from "../../Application/auth.service.js";
import { attachCookiesToResponse, clearCookies } from "../../Utils/cookies.utils.js";
function extractRefreshToken(req) {
    const cookieHeader = req.headers?.cookie;
    if (!cookieHeader) {
        return req.cookies?.refreshToken;
    }

    const matchingCookies = cookieHeader
        .split(";")
        .map(part => part.trim())
        .filter(part => part.startsWith("refreshToken="));

    if (matchingCookies.length === 0) {
        return req.cookies?.refreshToken;
    }

    const lastCookie = matchingCookies[matchingCookies.length - 1];
    const [, value = ""] = lastCookie.split("=");
    return decodeURIComponent(value);
}
export async function register(req, res) {
    try {
        const { fullName, email, password, role } = req.body
        if (!fullName || !email || !password || !role) return res.status(400).json({ error: "Missing required information" })
        const unverifiedEmailExpiresAt = getExpiryDate(10 * 60 * 1000)
    console.log(unverifiedEmailExpiresAt)
        await createUser({ fullName, email, password, role, unverifiedEmailExpiresAt })
        return res.json({ message: "Success" })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ error: "Something went wrong" })
    }
}

export async function login(req, res) {
    try {
        const { email, password } = req.body
        if (!email || !password) return res.status(400).json({ error: "Missing required information" })

        const { accessToken, refreshToken } = await authService.loginUser(email, password)
        attachCookiesToResponse(res, refreshToken)
        return res.json({ message: "Success", accessToken })
    } catch (error) {
        if (error.message === "Invalid Credentials") {
            return res.status(400).json({ error: "Email or Password are incorrect" });
        }
        if (error.message === "Unverified") {
            return res.status(403).json({ error: "Forbidden: Verify email first" });
        }

        console.log(error)
        return res.status(500).json({ error: "Something went wrong" })
    }
}

export async function refresh(req,res){
    try{
        const token = extractRefreshToken(req)
        if (!token) return res.status(401).json({ error: "No refresh token provided" })

        const {accessToken,refreshToken} = await authService.refreshToken(token)
        
        attachCookiesToResponse(res, refreshToken)

        return res.json({message:"Success",accessToken})
    }catch(error){
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError" || error.message === "Forbidden"){
            clearCookies(res)
            return res.status(403).json({error:"Session Expired or Invalid"})
        }
        console.log(error)
        return res.status(500).json({error:"Something went wrong"})
    }
    

}


export async function logout(req,res){
    try{
        
    const token = req.cookies.refreshToken
    if(!token) return res.status(200).json({message:"Logout Successful"})
    await authService.logout(token)
    clearCookies(res)
    return res.json({message:"Logout Successful"})
    }catch(error){
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError"){
            clearCookies(res)
            return res.status(200).json({message:"Logout Successful"})
        }
        console.log(error)
        return res.status(500).json({error:"Something went wrong"})
    }
}