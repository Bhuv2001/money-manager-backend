require('dotenv').config();
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const Category = require('../models/Category');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const categories = [
  { name: 'Salary', type: 'income' },
  { name: 'Freelance', type: 'income' },
  { name: 'Investment', type: 'income' },
  { name: 'Business', type: 'income' },
  { name: 'Bonus', type: 'income' },
  { name: 'Other Income', type: 'income' },
  { name: 'Food', type: 'expense' },
  { name: 'Fuel', type: 'expense' },
  { name: 'Movie', type: 'expense' },
  { name: 'Medical', type: 'expense' },
  { name: 'Loan', type: 'expense' },
  { name: 'Shopping', type: 'expense' },
  { name: 'Bills', type: 'expense' },
  { name: 'Rent', type: 'expense' },
  { name: 'Travel', type: 'expense' },
  { name: 'Entertainment', type: 'expense' },
  { name: 'Education', type: 'expense' },
  { name: 'Utilities', type: 'expense' },
  { name: 'Insurance', type: 'expense' },
  { name: 'Maintenance', type: 'expense' },
  { name: 'Other Expense', type: 'expense' },
  { name: 'Transfer', type: 'both' }
];

const accounts = [
  { name: 'cash', balance: 5000 },
  { name: 'bank', balance: 25000 },
  { name: 'wallet', balance: 2000 }
];

const generateTransactions = () => {
  const transactions = [];
  const now = new Date();
  
  const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Business', 'Bonus'];
  const expenseCategories = ['Food', 'Fuel', 'Movie', 'Medical', 'Shopping', 'Bills', 'Rent', 'Travel', 'Entertainment', 'Utilities'];
  const divisions = ['office', 'personal'];
  const accountNames = ['cash', 'bank', 'wallet'];

  for (let i = 0; i < 60; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - Math.floor(Math.random() * 90));
    date.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60));

    const isIncome = Math.random() > 0.6;
    
    if (isIncome) {
      const category = incomeCategories[Math.floor(Math.random() * incomeCategories.length)];
      const amount = Math.floor(Math.random() * 10000) + 1000;
      
      transactions.push({
        type: 'income',
        amount,
        description: `${category} payment received`,
        category,
        division: divisions[Math.floor(Math.random() * divisions.length)],
        account: accountNames[Math.floor(Math.random() * accountNames.length)],
        date,
        createdAt: date,
        updatedAt: date
      });
    } else {
      const category = expenseCategories[Math.floor(Math.random() * expenseCategories.length)];
      const amount = Math.floor(Math.random() * 2000) + 50;
      
      transactions.push({
        type: 'expense',
        amount,
        description: `${category} expense`,
        category,
        division: divisions[Math.floor(Math.random() * divisions.length)],
        account: accountNames[Math.floor(Math.random() * accountNames.length)],
        date,
        createdAt: date,
        updatedAt: date
      });
    }
  }

  const recentDate = new Date(now);
  recentDate.setHours(recentDate.getHours() - 2);
  
  transactions.push({
    type: 'income',
    amount: 50000,
    description: 'Monthly salary credited',
    category: 'Salary',
    division: 'office',
    account: 'bank',
    date: recentDate,
    createdAt: recentDate,
    updatedAt: recentDate
  });

  transactions.push({
    type: 'expense',
    amount: 1500,
    description: 'Grocery shopping',
    category: 'Food',
    division: 'personal',
    account: 'wallet',
    date: recentDate,
    createdAt: recentDate,
    updatedAt: recentDate
  });

  transactions.push({
    type: 'transfer',
    amount: 5000,
    description: 'Transfer to wallet',
    category: 'Transfer',
    account: 'bank',
    toAccount: 'wallet',
    date: recentDate,
    createdAt: recentDate,
    updatedAt: recentDate
  });

  return transactions;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    await Category.deleteMany({});
    await Account.deleteMany({});
    await Transaction.deleteMany({});

    console.log('Old data cleared');

    await Category.insertMany(categories);
    console.log('Categories seeded');

    await Account.insertMany(accounts);
    console.log('Accounts seeded');

    const transactions = generateTransactions();
    await Transaction.insertMany(transactions);
    console.log(`${transactions.length} transactions seeded`);

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
