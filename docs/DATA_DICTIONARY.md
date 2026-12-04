# AIFreelancePlatform — Data Dictionary & Schema Reference

Target DBMS: **Microsoft SQL Server 2022** (`SQL_FILE/AIFreelancerDB.sql`)

## Entity-Relationship Overview

```mermaid
erDiagram
    Roles ||--o{ Users : assigns
    Users ||--o| FreelancerProfiles : extends
    Users ||--o| ClientProfiles : extends
    SkillCategories ||--o{ AISkills : groups
    ServiceCategories ||--o{ AIServices : groups
    FreelancerProfiles ||--o{ FreelancerSkills : has
    AISkills ||--o{ FreelancerSkills : tagged_in
    FreelancerProfiles ||--o{ FreelancerServices : offers
    AIServices ||--o{ FreelancerServices : listed_in
    ClientProfiles ||--o{ Projects : posts
    Projects ||--o{ ProjectRequirements : specifies
    Projects ||--o{ ProjectRequiredSkills : needs
    AISkills ||--o{ ProjectRequiredSkills : required_by
    Projects ||--o{ ProjectRequiredServices : needs
    AIServices ||--o{ ProjectRequiredServices : required_by
    Projects ||--o{ Proposals : receives
    FreelancerProfiles ||--o{ Proposals : submits
    Proposals ||--o| ProjectAssignments : converts_to
    ProjectAssignments ||--o{ Payments : tracks
    Projects ||--o{ Reviews : receives
    Users ||--o{ Reviews : writes_or_receives
    Projects ||--o{ Disputes : relates_to
    Users ||--o{ Disputes : raises
```

## Tables (19)

### 1. Accounts & Profiles

| Table | Purpose | Primary Key | Key Constraints & Rules |
|---|---|---|---|
| `dbo.Roles` | Platform role lookup (`freelancer`, `client`, `admin`, `manager`) | `RoleID` (`TINYINT`) | `RoleName` (`NVARCHAR(30)`, `NOT NULL`, `UNIQUE`) |
| `dbo.Users` | Core login accounts | `UserID` (`BIGINT`) | `RoleID` FK -> `Roles`, `Email` (`NVARCHAR(320)`, `UNIQUE`), `PasswordHash` (`NVARCHAR(255)`), `AccountStatus` (`active`, `suspended`, `closed`; default `active`), `CreatedAt`, `UpdatedAt` |
| `dbo.FreelancerProfiles` | Freelancer profile attributes | `UserID` (`BIGINT`, FK -> `Users`) | `DisplayName` (`NVARCHAR(120)`, `NOT NULL`), `Biography`, `ExperienceYears` (`>= 0`), `HourlyRate` (`>= 0`), `CurrencyCode` (`CHAR(3)`, default `'USD'`), `AvailabilityStatus` (`available`, `busy`, `unavailable`), `PortfolioURL`, `UpdatedAt` |
| `dbo.ClientProfiles` | Client / organization profile attributes | `UserID` (`BIGINT`, FK -> `Users`) | `OrganizationName`, `ContactName` (`NVARCHAR(120)`, `NOT NULL`), `Phone`, `WebsiteURL`, `BillingAddress`, `UpdatedAt` |

### 2. AI Skills & Services

| Table | Purpose | Primary Key | Key Constraints & Rules |
|---|---|---|---|
| `dbo.SkillCategories` | AI skill category catalog | `SkillCategoryID` (`INT`) | `CategoryName` (`NVARCHAR(100)`, `UNIQUE`) |
| `dbo.AISkills` | Individual AI skills | `SkillID` (`INT`) | `SkillCategoryID` FK -> `SkillCategories`, `UQ_AISkills_Category_Name (SkillCategoryID, SkillName)` |
| `dbo.ServiceCategories` | AI service category catalog | `ServiceCategoryID` (`INT`) | `CategoryName` (`NVARCHAR(100)`, `UNIQUE`) |
| `dbo.AIServices` | Individual AI service offerings | `ServiceID` (`INT`) | `ServiceCategoryID` FK -> `ServiceCategories`, `UQ_AIServices_Category_Name (ServiceCategoryID, ServiceName)` |
| `dbo.FreelancerSkills` | Freelancer-to-skill mapping | `(FreelancerID, SkillID)` | FKs -> `FreelancerProfiles`, `AISkills`; `ProficiencyLevel` (`beginner`, `intermediate`, `advanced`, `expert`); `YearsExperience >= 0` |
| `dbo.FreelancerServices` | Freelancer-to-service mapping | `(FreelancerID, ServiceID)` | FKs -> `FreelancerProfiles`, `AIServices`; `StartingPrice >= 0`; `CurrencyCode` (`CHAR(3)`, default `'USD'`) |

### 3. Projects & Requirements

| Table | Purpose | Primary Key | Key Constraints & Rules |
|---|---|---|---|
| `dbo.Projects` | Client-posted AI projects | `ProjectID` (`BIGINT`) | `ClientID` FK -> `ClientProfiles`; `BudgetType` (`fixed`, `hourly`); `BudgetMin >= 0`, `BudgetMax >= 0`, `BudgetMax >= BudgetMin`; `Status` (`draft`, `open`, `in_progress`, `completed`, `cancelled`, `closed`; default `draft`) |
| `dbo.ProjectRequirements` | Detailed project requirements | `RequirementID` (`BIGINT`) | `ProjectID` FK -> `Projects`; `RequirementType` (`functional`, `technical`, `deliverable`, `constraint`, `other`); `IsMandatory` (`BIT`, default `1`) |
| `dbo.ProjectRequiredSkills` | Required AI skills per project | `(ProjectID, SkillID)` | FKs -> `Projects`, `AISkills` |
| `dbo.ProjectRequiredServices` | Required AI services per project | `(ProjectID, ServiceID)` | FKs -> `Projects`, `AIServices` |

### 4. Proposals, Assignments, Payments, Reviews & Disputes

| Table | Purpose | Primary Key | Key Constraints & Rules |
|---|---|---|---|
| `dbo.Proposals` | Freelancer bids for projects | `ProposalID` (`BIGINT`) | FKs -> `Projects`, `FreelancerProfiles`; `UQ_Proposals_Project_Freelancer (ProjectID, FreelancerID)`; `UQ_Proposals_Triple (ProposalID, ProjectID, FreelancerID)`; `ProposedAmount >= 0`; `EstimatedDays > 0`; `Status` (`pending`, `accepted`, `rejected`, `withdrawn`) |
| `dbo.ProjectAssignments` | Accepted project-freelancer execution record | `AssignmentID` (`BIGINT`) | `ProjectID` (`UNIQUE`), `ProposalID` (`UNIQUE`); composite FK `(ProposalID, ProjectID, FreelancerID)` -> `Proposals`; `Status` (`assigned`, `in_progress`, `submitted`, `completed`, `cancelled`) |
| `dbo.Payments` | Project assignment payments | `PaymentID` (`BIGINT`) | `AssignmentID` FK -> `ProjectAssignments`; `Amount > 0`; `PaymentStatus` (`pending`, `paid`, `failed`, `refunded`); filtered unique index `UX_Payments_TransactionRef` where `TransactionRef IS NOT NULL` |
| `dbo.Reviews` | Post-project ratings and feedback | `ReviewID` (`BIGINT`) | FKs -> `Projects`, `Users` (`ReviewerID`, `RevieweeID`); `UQ_Reviews_Project_Pair (ProjectID, ReviewerID, RevieweeID)`; `Rating BETWEEN 1 AND 5`; `ReviewerID <> RevieweeID` |
| `dbo.Disputes` | Project issue / dispute records | `DisputeID` (`BIGINT`) | FKs -> `Projects`, `Users` (`RaisedByUserID`); `Status` (`open`, `investigating`, `resolved`, `closed`) |

## Programmable Database Objects

| Object Type | Name | Description |
|---|---|---|
| Trigger | `dbo.TR_ProjectAssignments_RequireAcceptedProposal` | Fires `AFTER INSERT, UPDATE` on `dbo.ProjectAssignments` and raises error `51001` if the linked proposal is not in `accepted` status. |
| Scalar UDF | `dbo.fn_UserAverageRating (@UserID)` | Returns `DECIMAL(3,2)` average rating from `dbo.Reviews` for `@UserID`, or `NULL` when no reviews exist. |
| View | `dbo.vw_ProjectPaymentSummary` | Joins `Projects`, `ClientProfiles`, `ProjectAssignments`, and `Payments` to aggregate `AssignmentCount`, `TotalPaid`, and `TotalPending` per project. |
| Stored Procedure | `dbo.sp_CreateUserAccount` | Validates role/status/profile fields and atomically inserts a `Users` row plus matching `FreelancerProfiles` or `ClientProfiles` row inside a transaction. |
| Stored Procedure | `dbo.sp_GetAccountOverview` | Returns full user, role, profile, `dbo.fn_UserAverageRating` score, and completed project count for a given `@UserID`. |