# Member 5 Backend Module — Payments, Reviews, Administration, Reports & Testing

## File Locations
- **Backend Module:** `server/src/modules/payments-reviews-reports/`
- **Demo Seed Script:** `server/src/modules/payments-reviews-reports/sql/member5_seed.sql`
- **Automated Tests:** `server/src/modules/payments-reviews-reports/tests/`

## Integration Steps (For Member 1)
1. Run `SQL_FILE/AIFreelancerDB.sql` in SSMS on a fresh `AIFreelancePlatform` database.
2. (Optional for demo/reports) Run `server/src/modules/payments-reviews-reports/sql/member5_seed.sql` in SSMS.
3. Pull the new packages in `server/`: `npm install` (adds `express-validator`, `jest`, `supertest`).
4. Mount the Member 5 router in `server/src/app.js`:
   ```js
   const member5Routes = require('./modules/payments-reviews-reports/routes/index.routes');
   const { errorHandler } = require('./modules/payments-reviews-reports/middleware/error.middleware');

   app.use('/api', member5Routes);
   app.use(errorHandler);