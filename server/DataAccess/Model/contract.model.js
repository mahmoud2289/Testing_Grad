import mongoose from 'mongoose'



const contractSchema = mongoose.Schema({
    candidateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "userCollection",
        required: true
    },
    employerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "userCollection",
        required: true
    },
    applicationId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "applicationCollection",
        required: true,
        unique:true
    },
    position: {
    title: { 
      type: String, 
      required: true,
      trim: true 
    },
    department: { 
      type: String, 
      required: true,
      trim: true 
    },
    // Assuming reportingManager is an ID/Slug. 
    // If it references another User, change to: type: Schema.Types.ObjectId, ref: 'User'
    reportingManager: { 
      type: String,
      trim: true
    }
  },
  contractTerms: {
    employmentType: {
      type: String,
      required: true,
      enum: ['fullTime', 'partTime', 'contractor','intern'], // Restrict to valid types
      default: 'fullTime'
    },
    startDate: {
      type: Date,
      required: true
    },
    // "permanent" usually implies no fixed duration, but kept as String to match input
    contractDuration: {
      type: String, 
      default: 'permanent'
    },
    endDate: {
      type: Date,
      default: null
    },
    hasProbation: {
      type: Boolean,
      default: false
    },
    probationPeriod: {
      type: String, // e.g., "3 months"
      trim: true
    },
    workLocation: {
      type: String,
      enum: ['remote', 'onsite', 'hybrid'],
      default: 'onsite'
    },
    workAddress: {
      type: String,
      trim: true
    }
  },
  compensation: {
    baseSalary: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      uppercase: true, // Ensures "usd" becomes "USD"
    },
    frequency: {
      type: String,
      enum: ['yearly', 'monthly', 'weekly', 'hourly'],
      default: 'yearly'
    },
    signOnBonus: {
      type: Number,
      default: 0
    },
    equity: {
      type: String, // Kept as string for "0.5%" format.
      trim: true
    },
    benefits: {
        gymMembership:{type:Boolean,required:true},
        healthInsurance:{type:Boolean,required:true},
        paidTimeOff:{type:Boolean,required:true},
        remoteWork:{type:Boolean,required:true},
        retirement401k:{type:Boolean,required:true},
        stockOptions:{type:Boolean,required:true}
    },
    customBenefits: {
      type: String,
      trim: true
    }
  },
  legalTerms: {
    contractTemplate: {
      type: String,
      default: 'standard-employment'
    },
    customClauses: {
      type: String,
      default: ''
    },
    terminationNoticePeriod: {
      type: String, // Kept as String ("30") to match input, could be changed to Number
      default: '30'
    },
    customNoticePeriod: {
      type: String,
      default: null
    },
    nonCompeteClause: {
      type: Boolean,
      default: false
    },
    ndaRequired: {
      type: Boolean,
      default: true
    },
    equipmentReturnPolicy: {
      type: String,
      trim: true
    }
  },
  attachments: [{
    originalName: { type: String, required: true },
    url: { type: String, required: true }
  }],
  employerSignature:{type:String,required:true},
  candidateSignature:{type:String},
  contractStatus:{type:String,enum:['pending','signed','rejected'],default:'pending'}
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
})


export const contractCollection = mongoose.model('contractCollection',contractSchema)

