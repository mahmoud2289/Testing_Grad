

export function attachCookiesToResponse(res, refreshToken){
    const cookieOptions = {
        httpOnly: true,
        secure: false,
        sameSite: "Strict",
        maxAge: 1 * 24 * 60 * 60 * 1000,
        path: "/auth/refreshToken"
    };
    res.cookie('refreshToken', refreshToken, cookieOptions);
};


export function clearCookies(res){
    const cookieOptions = {
        httpOnly: true,
        secure: false,
        sameSite: "Strict",
        maxAge: 1 * 24 * 60 * 60 * 1000,
        path: "/auth/refreshToken"
    };
    res.clearCookie("refreshToken",cookieOptions)
}
