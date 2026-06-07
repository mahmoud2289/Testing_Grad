import * as otpUtils from '../Utils/otp.utils.js'
import * as sendEmailUtils from '../Utils/sendEmail.utils.js'
import * as dateUtils from '../Utils/date.utils.js'
import * as otpRepository from '../DataAccess/Repositories/otp.repository.js'
import * as userRepository from '../DataAccess/Repositories/user.repository.js'

export async function generateOtp(email) {
    const otp = otpUtils.generateOtp()
    const user = await userRepository.returnUserByEmail(email)
    if (!user) throw new Error("user not found")
    await otpRepository.deleteOccurence(email)
    const expiryDate = dateUtils.getExpiryDate(1 * 60 * 1000)
    await otpRepository.create({ otp, email, expiresAt: expiryDate })

    const subject = 'Verify your email address'
    const text = `Verify your email address\n\nYour Hirey verification code is: ${otp}\nThis code is valid for 1 minute.\n\nIf you did not request this, you can safely ignore this email.`
    const spacedOtp = otp.split('').join('  ')
    const html = `
        <style>
            @media only screen and (max-width: 600px) {
                .email-shell { padding: 12px 0 !important; }
                .email-card { width: 100% !important; border-radius: 0 !important; }
                .email-pad { padding-left: 14px !important; padding-right: 14px !important; }
                .email-header { padding: 12px 14px !important; }
                .email-title { font-size: 24px !important; line-height: 30px !important; }
                .email-copy, .email-foot, .email-help { font-size: 13px !important; line-height: 20px !important; }
                .email-otp-wrap { padding: 16px 10px !important; }
                .email-otp { font-size: 30px !important; line-height: 34px !important; letter-spacing: 5px !important; }
                .email-brand { font-size: 16px !important; }
                .email-links { font-size: 10px !important; line-height: 15px !important; }
            }
            @media only screen and (max-width: 420px) {
                .email-title { font-size: 22px !important; line-height: 28px !important; }
                .email-otp { font-size: 24px !important; line-height: 30px !important; letter-spacing: 3px !important; }
                .email-links { display: block !important; }
            }
        </style>
        <div style="margin:0;padding:0;background:#060d1a;font-family:Arial,Helvetica,sans-serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-shell" style="background:#060d1a;padding:24px 10px;">
            <tr>
                <td align="center">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="email-card" style="max-width:520px;background:#0b1324;border:1px solid #1b2a45;border-radius:8px;overflow:hidden;">
                        <tr>
                                <td class="email-header" style="padding:14px 18px;background:#071024;border-bottom:1px solid #1a2740;">
                                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                                    <tr>
                                            <td style="font-size:14px;line-height:18px;font-weight:700;color:#e5ecff;">Hirey</td>
                                        <td align="right" style="font-size:12px;color:#8da2c7;">
                                            <span style="display:inline-block;width:16px;height:16px;line-height:16px;text-align:center;border-radius:50%;border:1px solid #33486f;color:#9cb0d6;font-size:11px;">i</span>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>

                        <tr>
                            <td class="email-pad" style="padding:0 18px;">
                                <div style="height:3px;width:42px;background:#3a82ff;margin-top:14px;"></div>
                            </td>
                        </tr>

                        <tr>
                            <td class="email-pad" style="padding:16px 18px 6px 18px;">
                                <h1 class="email-title" style="margin:0;color:#f2f6ff;font-size:30px;line-height:36px;font-weight:700;">Verify your email address</h1>
                            </td>
                        </tr>

                        <tr>
                            <td class="email-pad email-copy" style="padding:0 18px 8px 18px;font-size:13px;line-height:20px;color:#9cb0d6;">Hello,</td>
                        </tr>

                        <tr>
                            <td class="email-pad email-copy" style="padding:0 18px 16px 18px;font-size:13px;line-height:20px;color:#9cb0d6;">
                                Please use the following verification code to complete your sign-in process. This code is valid for the next <strong style="color:#dce7ff;">1 minute</strong>.
                            </td>
                        </tr>

                        <tr>
                            <td class="email-pad" style="padding:0 18px 14px 18px;">
                                <div class="email-otp-wrap" style="background:#172948;border:1px solid #233e69;border-radius:12px;padding:20px 12px;text-align:center;">
                                    <span class="email-otp" style="display:inline-block;font-size:42px;line-height:44px;font-weight:700;letter-spacing:8px;color:#4b95ff;">${spacedOtp}</span>
                                </div>
                            </td>
                        </tr>

                        <tr>
                            <td class="email-pad email-foot" style="padding:0 18px 16px 18px;font-size:12px;line-height:18px;color:#7e93ba;">
                                If you didn't request this, you can safely ignore this email.
                            </td>
                        </tr>

                        <tr>
                            <td class="email-pad" style="padding:18px 18px 10px 18px;border-top:1px solid #1a2740;">
                                <p class="email-help" style="margin:0 0 10px 0;font-size:12px;line-height:16px;color:#3d86f9;">Need help? Contact us at support team →</p>
                            </td>
                        </tr>

                        <tr>
                            <td align="center" class="email-brand" style="padding:12px 18px 8px 18px;font-size:18px;line-height:22px;font-weight:700;color:#e4ecff;">Hirey</td>
                        </tr>

                        <tr>
                            <td align="center" class="email-links" style="padding:0 18px 8px 18px;font-size:11px;line-height:16px;color:#7e93ba;">
                                Support Center&nbsp;&nbsp;&nbsp;&nbsp;Privacy Policy&nbsp;&nbsp;&nbsp;&nbsp;Terms of Service
                            </td>
                        </tr>

                        <tr>
                            <td align="center" class="email-links" style="padding:0 18px 18px 18px;font-size:10px;line-height:16px;color:#5c7096;">
                                © 2026 Hirey. All rights reserved.
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </div>`

    await sendEmailUtils.sendMail(email, subject, text, html)
}

export async function receiveOtp(otp, email) {
    const storedOtp = await otpRepository.getOtpByEmail(email)

    if (!storedOtp) throw new Error("No Otp with this email")
    // return res.status(404).json({error:"No Otp with this email"})
    if (storedOtp.otp !== otp) throw new Error("Invalid Otp")
    //  return res.status(400).json({error:"Invalid Otp"})
    const user = await userRepository.updateEmailStatus(email)
    if (!user) throw new Error("user not found")
    // return res.status(404).json({error:"This user does not exist"})
}