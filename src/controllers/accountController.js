const Account = require('../models/Account');

exports.getAccounts = async (req, res) => {
  try {
    const accounts = await Account.find().sort({ name: 1 });
    
    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

    res.json({ 
      success: true, 
      data: accounts,
      totalBalance
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAccountByName = async (req, res) => {
  try {
    const account = await Account.findOne({ name: req.params.name.toLowerCase() });
    
    if (!account) {
      return res.status(404).json({ success: false, message: 'Account not found' });
    }

    res.json({ success: true, data: account });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.initializeAccounts = async () => {
  try {
    const accountNames = ['cash', 'bank', 'wallet'];
    
    for (const name of accountNames) {
      const exists = await Account.findOne({ name });
      if (!exists) {
        await Account.create({ name, balance: 0 });
      }
    }
    
    console.log('Accounts initialized');
  } catch (error) {
    console.error('Error initializing accounts:', error.message);
  }
};
