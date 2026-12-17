# Shop ERP Backend

A RESTful backend API for a Shop Enterprise Resource Planning (ERP) system. It helps manage shop operations such as products, inventory, purchases, customers, invoices, payments, and business reports.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- bcryptjs
- Joi Validation
- Helmet
- CORS
- Morgan
- Winston
- Swagger UI
- Jest
- Supertest

## Features

- User Registration and Login
- JWT Authentication
- Role-Based Access Control
- Product Management
- Category Management
- Stock and Inventory Management
- Supplier Management
- Purchase Management
- Customer Management
- Invoice Management
- Payment Management
- Business Reports
- Input Validation
- Centralized Error Handling
- API Rate Limiting
- API Documentation using Swagger
- Automated Testing

## Project Structure

```text
shop-erp-backend/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── docs/
│   ├── app.js
│   └── server.js
│
├── tests/
├── logs/
├── .env
├── .gitignore
├── jest.config.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation

Clone or download the project and open the project directory.

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the root directory.

Configure the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key
```

Replace the example values with your own configuration.

**Never commit your `.env` file or expose your database credentials and JWT secret.**

## Run the Project

Start the development server:

```bash
npm run dev
```

Start the server normally:

```bash
npm start
```

The backend runs locally on:

```text
http://localhost:5000
```

## API Documentation

Swagger API documentation is available locally at:

```text
http://localhost:5000/api-docs
```

Live API:

https://shop-erp-backend-jjjo.onrender.com

Live Swagger Documentation:

https://shop-erp-backend-jjjo.onrender.com/api-docs

## Health Check

Health check endpoint:

```text
GET /api/v1/health
```

Expected response:

```json
{
    "status": "ok"
}
```

## Testing

Run the automated test suite:

```bash
npm test
```

Check code formatting:

```bash
npx prettier --check "src/**/*.js" "tests/**/*.js" README.md package.json
```

Run ESLint:

```bash
npm run lint
```

## Database Backup & Recovery Plan

- **Database:** MongoDB Atlas
- **Backup Frequency:** Daily
- **Backup Method:** MongoDB Atlas automated backups (if supported by the selected plan) or scheduled `mongodump`.
- **Backup Storage:** Secure storage with restricted access.
- **Retention:** Keep daily backups for at least 7 days.
- **Recovery:** Restore the backup if production data is lost or corrupted.
- **Security:** Never commit database credentials or backup files to GitHub.
- **Recovery Testing:** Periodically test backup restoration.

**Note:** This section documents the planned backup strategy. Automated backups must be configured separately in MongoDB Atlas or through a scheduled backup process.

## Project Goal

This project was developed as a practical backend learning project to understand REST API development, database integration, authentication, validation, error handling, inventory management, and automated testing.
