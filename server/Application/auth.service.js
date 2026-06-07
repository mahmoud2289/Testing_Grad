import { getUserById, removeRefreshToken, returnUserByEmail, updateRefreshToken } from "../DataAccess/Repositories/user.repository.js"
import { generateAccessToken, generateRefreshToken } from "../Utils/token.utils.js"
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
export async function loginUser(email, password) {
    const user = await returnUserByEmail(email)
    if (!user) throw new Error("Invalid Credentials")
    const isCorrectPassword = await bcrypt.compare(password, user.password)
    if (!isCorrectPassword) throw new Error("Invalid Credentials")
    // if (user.emailStatus !== "verified") throw new Error("Unverified")
    
    const accessToken = generateAccessToken({id:user._id,role:user.role})
    const refreshToken = generateRefreshToken({id:user._id,role:user.role})
    await updateRefreshToken(user._id,refreshToken)

    return {accessToken,refreshToken}
}


export async function refreshToken(token){
    const decoded = jwt.verify(token, process.env.SECRET_REFRESH_TOKEN);
    const user = await getUserById(decoded.id)
    console.log(decoded.id)
    if(!user) throw new Error("Invalid ID")
    if(!user.refreshToken) throw new Error("Forbidden")
    if(user.refreshToken !== token) {
        await removeRefreshToken(user._id)
        throw new Error("Forbidden")
    } // if the entered token is not the same as the refresh token in the db, then we will clear the cookie in the catch in the api
    const accessToken = generateAccessToken({id:user._id,role:user.role , name:user.fullName , email:user.email})
    const refreshToken = generateRefreshToken({id:user._id,role:user.role , name:user.fullName , email:user.email})
    await updateRefreshToken(user._id,refreshToken)

    return {accessToken,refreshToken}
}


export async function logout(token){
    const decoded = jwt.verify(token,process.env.SECRET_REFRESH_TOKEN)
    const user = await getUserById(decoded.id)
    if(!user) return
    if(!user.refreshToken) return
    await removeRefreshToken(user._id)

    return
}


export async function authenticate(token){
    const payload = jwt.verify(token, process.env.SECRET_ACCESS_TOKEN)
    const user = await getUserById(payload.id)
    return user
}