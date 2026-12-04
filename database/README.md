# Database Setup Guide (Member 1)

The authoritative SQL Server 2022 setup script for this project lives in `../SQL_FILE/AIFreelancerDB.sql`.

## What the script creates

1. Recreates the `AIFreelancePlatform` database for local development and testing.
2. Creates all **19 shared tables**, foreign keys, `UNIQUE` and `CHECK` constraints, and the filtered unique index `UX_Payments_TransactionRef`.
3. Creates the shared programmable database objects:
   - Trigger: `dbo.TR_ProjectAssignments_RequireAcceptedProposal`
   - Scalar UDF: `dbo.fn_UserAverageRating`
   - View: `dbo.vw_ProjectPaymentSummary`
   - Stored Procedures: `dbo.sp_CreateUserAccount`, `dbo.sp_GetAccountOverview`
4. Seeds development data (all 4 roles, 5 test accounts using password `TestPass!2026`, profiles, AI skills/services, 5 sample projects, requirements, proposals, assignments, payments, reviews, and a dispute).
5. Grants `db_datareader`, `db_datawriter`, and `EXECUTE` permissions on `dbo.fn_UserAverageRating`, `dbo.sp_CreateUserAccount`, and `dbo.sp_GetAccountOverview` to `app_user` when that SQL login exists on the instance.

See [../docs/DATA_DICTIONARY.md](../docs/DATA_DICTIONARY.md) for the complete schema diagram, table definitions, constraints, and status enums.