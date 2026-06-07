import * as otpService from '../../Application/otp.service.js'

export async function sendOtp(req,res){
    try{
    const {email} = req.body
    await otpService.generateOtp(email)
    return res.json({message:"success"})
    }catch(error){
        console.log(error)
        if (error.message === "user not found") {
            return res.status(400).json({ error: "user not found" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
}

export async function receiveOtp(req,res){
    try{
        const {otp,email} = req.body
        if(!otp || !email) return res.status(400).json({error:"Missing required information"})
        console.log(otp)
        await otpService.receiveOtp(otp,email)
        return res.json({message:"Success"})
    }catch(error){
        console.log(error)
        if (error.message === "user not found") {
            return res.status(400).json({ error: "user not found" });
        }
        if (error.message === "No Otp with this email") {
            return res.status(400).json({ error: "No Otp with this email" });
        }
        if (error.message === "Invalid Otp") {
            return res.status(400).json({ error: "Invalid Otp" });
        }
        return res.status(500).json({error:"Something went wrong"})
    }
}