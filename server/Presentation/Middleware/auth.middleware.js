// import jwt from 'jsonwebtoken'
import * as authService from '../../Application/auth.service.js'

export async function authenticate(req,res,next){
    try{
        const token = req.headers.authorization
        if(!token) return res.status(401).json({error:"No Token provided"})
        const user = await authService.authenticate(token)
        if(!user) return res.status(404).json({error:"User not found"})
        req.user = user
        return next()
    }catch(error){
        console.log(error)
         if (error.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Token expired" });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ error: "Invalid token" });
        }
        return res.status(500).json({ error: "Something went wrong" })
    }
}



export function restricto(...roles){
    console.log(roles)
    return function checkRole(req,res,next){
        try{
            if(!roles.includes(req.user.role)) return res.status(401).json({error:"Unathorized"})
        return next()
        }catch(error){
            console.log(error)
            return res.status(500).json({error:"Something went wrong"})
        }
        
    }
}
