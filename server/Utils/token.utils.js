import jwt from 'jsonwebtoken'
export function generateAccessToken(userInfo){
return jwt.sign(userInfo, process.env.SECRET_ACCESS_TOKEN, { expiresIn: '10m' });
}

export function generateRefreshToken(userInfo){
return jwt.sign(userInfo, process.env.SECRET_REFRESH_TOKEN, { expiresIn: '1d' });
}
