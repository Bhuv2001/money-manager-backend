const Transaction = require('../models/Transaction');

const getDateRange = (period) => {
  const now = new Date();
  let startDate;

  switch (period) {
    case 'weekly':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
      break;
    case 'monthly':
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
      break;
    case 'yearly':
      startDate = new Date(now);
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    default:
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
  }

  startDate.setHours(0, 0, 0, 0);
  return { startDate, endDate: now };
};

exports.getSummary = async (req, res) => {
  try {
    const { period = 'monthly', division, category, startDate: customStart, endDate: customEnd } = req.query;
    
    let dateRange;
    if (customStart && customEnd) {
      dateRange = {
        startDate: new Date(customStart),
        endDate: new Date(customEnd)
      };
      dateRange.endDate.setHours(23, 59, 59, 999);
    } else {
      dateRange = getDateRange(period);
    }

    const matchStage = {
      date: { $gte: dateRange.startDate, $lte: dateRange.endDate }
    };

    if (division) matchStage.division = division;
    if (category) matchStage.category = category;

    const incomeAgg = await Transaction.aggregate([
      { $match: { ...matchStage, type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const expenseAgg = await Transaction.aggregate([
      { $match: { ...matchStage, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalIncome = incomeAgg[0]?.total || 0;
    const totalExpense = expenseAgg[0]?.total || 0;
    const balance = totalIncome - totalExpense;

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance,
        period,
        dateRange: {
          start: dateRange.startDate,
          end: dateRange.endDate
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getChartData = async (req, res) => {
  try {
    const { period = 'monthly', division, category } = req.query;
    const dateRange = getDateRange(period);

    const matchStage = {
      date: { $gte: dateRange.startDate, $lte: dateRange.endDate },
      type: { $in: ['income', 'expense'] }
    };

    if (division) matchStage.division = division;
    if (category) matchStage.category = category;

    let groupFormat;
    switch (period) {
      case 'weekly':
        groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$date' } };
        break;
      case 'monthly':
        groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$date' } };
        break;
      case 'yearly':
        groupFormat = { $dateToString: { format: '%Y-%m', date: '$date' } };
        break;
      default:
        groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$date' } };
    }

    const chartData = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            date: groupFormat,
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    const formattedData = {};
    chartData.forEach(item => {
      const date = item._id.date;
      if (!formattedData[date]) {
        formattedData[date] = { date, income: 0, expense: 0 };
      }
      formattedData[date][item._id.type] = item.total;
    });

    res.json({
      success: true,
      data: Object.values(formattedData).sort((a, b) => new Date(a.date) - new Date(b.date))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getCategorySummary = async (req, res) => {
  try {
    const { period = 'monthly', division, type, startDate: customStart, endDate: customEnd } = req.query;
    
    let dateRange;
    if (customStart && customEnd) {
      dateRange = {
        startDate: new Date(customStart),
        endDate: new Date(customEnd)
      };
      dateRange.endDate.setHours(23, 59, 59, 999);
    } else {
      dateRange = getDateRange(period);
    }

    const matchStage = {
      date: { $gte: dateRange.startDate, $lte: dateRange.endDate },
      type: { $in: ['income', 'expense'] }
    };

    if (division) matchStage.division = division;
    if (type) matchStage.type = type;

    const categorySummary = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { category: '$category', type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    const formatted = categorySummary.map(item => ({
      category: item._id.category,
      type: item._id.type,
      total: item.total,
      count: item.count
    }));

    res.json({
      success: true,
      data: formatted
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRecentTransactions = async (req, res) => {
  try {
    const { limit = 10, division, category } = req.query;

    const filter = { type: { $in: ['income', 'expense', 'transfer'] } };
    if (division) filter.division = division;
    if (category) filter.category = category;

    const transactions = await Transaction.find(filter)
      .sort({ date: -1 })
      .limit(parseInt(limit));

    const transactionsWithEditStatus = transactions.map(t => ({
      ...t.toObject(),
      isEditable: t.isEditable()
    }));

    res.json({ success: true, data: transactionsWithEditStatus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
