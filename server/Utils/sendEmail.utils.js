import { transporter } from '../Config/sendEmail.js'
import dotenv from 'dotenv'
dotenv.config()

export function sendMail(userEmail,subject,text,html){
    const mail = {
        from:`Hirey - <${process.env.EMAIL_USER}>`,
        to:userEmail,
        subject,
        text,
        html
    }
    return transporter.sendMail(mail)
}