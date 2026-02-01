const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['income', 'expense', 'transfer'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    required: true,
    maxlength: 100
  },
  category: {
    type: String,
    required: true
  },
  division: {
    type: String,
    enum: ['office', 'personal'],
    required: function() {
      return this.type !== 'transfer';
    }
  },
  account: {
    type: String,
    enum: ['cash', 'bank', 'wallet'],
    required: true
  },
  toAccount: {
    type: String,
    enum: ['cash', 'bank', 'wallet'],
    required: function() {
      return this.type === 'transfer';
    }
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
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

transactionSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

transactionSchema.methods.isEditable = function() {
  const now = new Date();
  const createdAt = new Date(this.createdAt);
  const hoursDiff = (now - createdAt) / (1000 * 60 * 60);
  return hoursDiff <= 12;
};

transactionSchema.index({ date: -1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ category: 1 });
transactionSchema.index({ division: 1 });
transactionSchema.index({ account: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
