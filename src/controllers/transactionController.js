const Transaction = require('../models/Transaction');
const Account = require('../models/Account');

const updateAccountBalance = async (accountName, amount, operation) => {
  const account = await Account.findOne({ name: accountName });
  if (!account) {
    throw new Error(`Account ${accountName} not found`);
  }
  
  if (operation === 'add') {
    account.balance += amount;
  } else if (operation === 'subtract') {
    account.balance -= amount;
  }
  
  await account.save();
  return account;
};

exports.createTransaction = async (req, res) => {
  try {
    const { type, amount, description, category, division, account, toAccount, date } = req.body;

    if (type === 'transfer') {
      if (!toAccount || account === toAccount) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid transfer: source and destination accounts must be different' 
        });
      }

      const sourceAccount = await Account.findOne({ name: account });
      if (sourceAccount.balance < amount) {
        return res.status(400).json({ 
          success: false, 
          message: 'Insufficient balance in source account' 
        });
      }

      await updateAccountBalance(account, amount, 'subtract');
      await updateAccountBalance(toAccount, amount, 'add');

      const transaction = new Transaction({
        type,
        amount,
        description,
        category: 'Transfer',
        account,
        toAccount,
        date: date || new Date()
      });

      await transaction.save();
      return res.status(201).json({ success: true, data: transaction });
    }

    if (type === 'expense') {
      const sourceAccount = await Account.findOne({ name: account });
      if (sourceAccount.balance < amount) {
        return res.status(400).json({ 
          success: false, 
          message: 'Insufficient balance in account' 
        });
      }
      await updateAccountBalance(account, amount, 'subtract');
    } else if (type === 'income') {
      await updateAccountBalance(account, amount, 'add');
    }

    const transaction = new Transaction({
      type,
      amount,
      description,
      category,
      division,
      account,
      date: date || new Date()
    });

    await transaction.save();
    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const { 
      type, 
      category, 
      division, 
      account, 
      startDate, 
      endDate,
      limit = 50,
      page = 1
    } = req.query;

    const filter = {};

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (division) filter.division = division;
    if (account) filter.account = account;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const transactions = await Transaction.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(filter);

    const transactionsWithEditStatus = transactions.map(t => ({
      ...t.toObject(),
      isEditable: t.isEditable()
    }));

    res.json({ 
      success: true, 
      data: transactionsWithEditStatus,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    res.json({ 
      success: true, 
      data: {
        ...transaction.toObject(),
        isEditable: transaction.isEditable()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (!transaction.isEditable()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Transaction cannot be edited after 12 hours of creation' 
      });
    }

    const { type, amount, description, category, division, account, toAccount, date } = req.body;
    const oldAmount = transaction.amount;
    const oldAccount = transaction.account;
    const oldToAccount = transaction.toAccount;
    const oldType = transaction.type;

    if (oldType === 'transfer') {
      await updateAccountBalance(oldAccount, oldAmount, 'add');
      await updateAccountBalance(oldToAccount, oldAmount, 'subtract');
    } else if (oldType === 'income') {
      await updateAccountBalance(oldAccount, oldAmount, 'subtract');
    } else if (oldType === 'expense') {
      await updateAccountBalance(oldAccount, oldAmount, 'add');
    }

    if (type === 'transfer') {
      const sourceAccount = await Account.findOne({ name: account });
      if (sourceAccount.balance < amount) {
        if (oldType === 'transfer') {
          await updateAccountBalance(oldAccount, oldAmount, 'subtract');
          await updateAccountBalance(oldToAccount, oldAmount, 'add');
        } else if (oldType === 'income') {
          await updateAccountBalance(oldAccount, oldAmount, 'add');
        } else if (oldType === 'expense') {
          await updateAccountBalance(oldAccount, oldAmount, 'subtract');
        }
        return res.status(400).json({ 
          success: false, 
          message: 'Insufficient balance in source account' 
        });
      }
      await updateAccountBalance(account, amount, 'subtract');
      await updateAccountBalance(toAccount, amount, 'add');
    } else if (type === 'expense') {
      const sourceAccount = await Account.findOne({ name: account });
      if (sourceAccount.balance < amount) {
        if (oldType === 'transfer') {
          await updateAccountBalance(oldAccount, oldAmount, 'subtract');
          await updateAccountBalance(oldToAccount, oldAmount, 'add');
        } else if (oldType === 'income') {
          await updateAccountBalance(oldAccount, oldAmount, 'add');
        } else if (oldType === 'expense') {
          await updateAccountBalance(oldAccount, oldAmount, 'subtract');
        }
        return res.status(400).json({ 
          success: false, 
          message: 'Insufficient balance in account' 
        });
      }
      await updateAccountBalance(account, amount, 'subtract');
    } else if (type === 'income') {
      await updateAccountBalance(account, amount, 'add');
    }

    transaction.type = type;
    transaction.amount = amount;
    transaction.description = description;
    transaction.category = type === 'transfer' ? 'Transfer' : category;
    transaction.division = type === 'transfer' ? undefined : division;
    transaction.account = account;
    transaction.toAccount = type === 'transfer' ? toAccount : undefined;
    transaction.date = date || transaction.date;

    await transaction.save();

    res.json({ 
      success: true, 
      data: {
        ...transaction.toObject(),
        isEditable: transaction.isEditable()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    if (!transaction.isEditable()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Transaction cannot be deleted after 12 hours of creation' 
      });
    }

    if (transaction.type === 'transfer') {
      await updateAccountBalance(transaction.account, transaction.amount, 'add');
      await updateAccountBalance(transaction.toAccount, transaction.amount, 'subtract');
    } else if (transaction.type === 'income') {
      await updateAccountBalance(transaction.account, transaction.amount, 'subtract');
    } else if (transaction.type === 'expense') {
      await updateAccountBalance(transaction.account, transaction.amount, 'add');
    }

    await Transaction.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
