import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import { promisify } from 'util'
const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true, enum: ['candidate', 'employer'] },
    emailStatus: { type: String, required: true, enum: ['unverified', 'verified'], default: 'unverified' },
    unverifiedEmailExpiresAt: { type: Date },
    refreshToken: { type: String },

    
}, { timestamps: true, toJSON: { virtuals: true, transform: function (doc, ret) {
            delete ret.password;
            delete ret.refreshToken;
            return ret;
        } },
  toObject: { virtuals: true },  id: false
 })

userSchema.virtual('resume', {
  ref: 'resumeCollection',          
  localField: '_id',      
  foreignField: 'user',  
  justOne: true           
});


userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    try {
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await promisify(bcrypt.hash)(this.password, salt)
        this.password = hashedPassword
        return next()
    } catch (error) {
        return next(error)
    }
})

userSchema.index({ unverifiedEmailExpiresAt: 1 }, { expireAfterSeconds: 0 })
export const userCollection = mongoose.model('userCollection', userSchema)