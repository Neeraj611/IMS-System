IMS Backend (Node.js + MySQL)
-----------------------------

1) Copy backend/.env.example to backend/.env and fill DB credentials.

2) Install dependencies:
   cd backend
   npm install

3) Create database and tables:
   Use backend/schema.sql in your MySQL client:
   mysql -u root -p < backend/schema.sql
   (or run the queries manually)

4) Start server:
   npm start
   (or npm run dev if you have nodemon installed)

API Endpoints:
- POST /api/auth/register  { username, password, role }
- POST /api/auth/login     { username, password }
- GET  /api/inventory
- POST /api/inventory      { name, sku, category, quantity, price, min_stock, description }
- DELETE /api/inventory/:id

Frontend integration:
- This bundle includes a copy of your frontend with small fetch-based API calls in script.js to connect login and add product.
