import mongoose from 'mongoose';

const netWorthSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bankBalance: {
    type: Number,
    default: 0
  },
  investments: {
    type: Number,
    default: 0
  },
  property: {
    type: Number,
    default: 0
  },
  otherAssets: {
    type: Number,
    default: 0
  },
  totalLiabilities: {
    type: Number,
    default: 0
  },
  goalAmount: {
    type: Number,
    default: 5000000
  },
  yearsToGoal: {
    type: Number,
    default: 10
  },
  expectedAnnualGrowth: {
    type: Number,
    default: 7
  },
  inflationRate: {
    type: Number,
    default: 6
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
netWorthSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.models.NetWorth || mongoose.model('NetWorth', netWorthSchema);