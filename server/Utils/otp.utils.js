import crypto from 'crypto'


export function generateOtp(){
    const length = 6
    const min = 0
    const max = Math.pow(10,length)
    let otp = crypto.randomInt(min,max)
    otp = otp.toString().padStart(length,"0")
    return otp
}