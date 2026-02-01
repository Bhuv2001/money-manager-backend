# Money Manager Backend

REST API backend for the Money Manager application built with Node.js, Express, and MongoDB.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB connection string:
```
PORT=5000
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/money-manager?retryWrites=true&w=majority
```

4. Seed the database with sample data:
```bash
npm run seed
```

5. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Transactions
- `POST /api/transactions` - Create transaction
- `GET /api/transactions` - Get all transactions (with filters)
- `GET /api/transactions/:id` - Get transaction by ID
- `PUT /api/transactions/:id` - Update transaction (within 12 hours only)
- `DELETE /api/transactions/:id` - Delete transaction (within 12 hours only)

### Dashboard
- `GET /api/dashboard/summary` - Get income/expense summary
- `GET /api/dashboard/chart` - Get chart data
- `GET /api/dashboard/category-summary` - Get category-wise summary
- `GET /api/dashboard/recent` - Get recent transactions

### Accounts
- `GET /api/accounts` - Get all accounts with balances
- `GET /api/accounts/:name` - Get account by name

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories?type=income` - Get income categories
- `GET /api/categories?type=expense` - Get expense categories

## Query Parameters

### Filtering Transactions
- `type` - income, expense, transfer
- `category` - Category name
- `division` - office, personal
- `account` - cash, bank, wallet
- `startDate` - Start date (YYYY-MM-DD)
- `endDate` - End date (YYYY-MM-DD)
- `limit` - Number of records (default: 50)
- `page` - Page number (default: 1)

### Dashboard Summary
- `period` - weekly, monthly, yearly
- `division` - office, personal
- `category` - Category name

## Database Schema

### Transaction
- type: String (income, expense, transfer)
- amount: Number
- description: String
- category: String
- division: String (office, personal)
- account: String (cash, bank, wallet)
- toAccount: String (for transfers)
- date: Date
- createdAt: Date
- updatedAt: Date

### Account
- name: String (cash, bank, wallet)
- balance: Number
- updatedAt: Date

### Category
- name: String
- type: String (income, expense, both)

## Edit Restriction

Transactions can only be edited or deleted within 12 hours of creation. This is enforced at the backend level using the `isEditable()` method on the Transaction model.
