const Category = require('../models/Category');

exports.getCategories = async (req, res) => {
  try {
    const { type } = req.query;
    
    let filter = {};
    if (type === 'income') {
      filter = { type: { $in: ['income', 'both'] } };
    } else if (type === 'expense') {
      filter = { type: { $in: ['expense', 'both'] } };
    }

    const categories = await Category.find(filter).sort({ name: 1 });
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.initializeCategories = async () => {
  try {
    const defaultCategories = [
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

    for (const cat of defaultCategories) {
      const exists = await Category.findOne({ name: cat.name });
      if (!exists) {
        await Category.create(cat);
      }
    }

    console.log('Categories initialized');
  } catch (error) {
    console.error('Error initializing categories:', error.message);
  }
};
