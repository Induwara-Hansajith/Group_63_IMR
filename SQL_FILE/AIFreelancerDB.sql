/*
===============================================================================
  AIFreelancePlatform - Full Database Reset, Schema, and Development Seed Script
  Target: Microsoft SQL Server 2022

  WARNING: Executing this script DROPS and RECREATES the AIFreelancePlatform
  database from scratch. Use for local development and testing only.

  Seeded Default Accounts (DEV/TEST ONLY):
    Password for all seeded accounts: TestPass!2026
    - Default Client:     client.test@example.com
    - Secondary Client:   client2.test@example.com
    - Default Freelancer: freelancer.test@example.com
    - Second Freelancer:  freelancer2.test@example.com
    - Admin:              admin.test@example.com
    - Additional dev/test users (client3..client10, freelancer3..freelancer10, manager, support, auditor) also use TestPass!2026
===============================================================================
*/

USE master;
GO

IF DB_ID(N'AIFreelancePlatform') IS NOT NULL
BEGIN
    ALTER DATABASE AIFreelancePlatform SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE AIFreelancePlatform;
END;
GO

CREATE DATABASE AIFreelancePlatform;
GO

USE AIFreelancePlatform;
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

CREATE TABLE dbo.Roles (
    RoleID       TINYINT IDENTITY(1,1) PRIMARY KEY,
    RoleName     NVARCHAR(30) NOT NULL UNIQUE
);

INSERT INTO dbo.Roles (RoleName)
VALUES
    (N'freelancer'), (N'client'), (N'admin'), (N'manager'),
    (N'moderator'), (N'support'), (N'analyst'), (N'auditor'),
    (N'reviewer'), (N'coordinator');

CREATE TABLE dbo.Users (
    UserID          BIGINT IDENTITY(1,1) PRIMARY KEY,
    RoleID          TINYINT NOT NULL,
    Email           NVARCHAR(320) NOT NULL UNIQUE,
    PasswordHash    NVARCHAR(255) NOT NULL,
    AccountStatus   NVARCHAR(20) NOT NULL DEFAULT N'active',
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Users_Roles
        FOREIGN KEY (RoleID) REFERENCES dbo.Roles(RoleID),
    CONSTRAINT CK_Users_AccountStatus
        CHECK (AccountStatus IN (N'active', N'suspended', N'closed'))
);

CREATE TABLE dbo.FreelancerProfiles (
    UserID              BIGINT PRIMARY KEY,
    DisplayName         NVARCHAR(120) NOT NULL,
    Biography           NVARCHAR(MAX) NULL,
    ExperienceYears     DECIMAL(4,1) NULL,
    HourlyRate          DECIMAL(12,2) NULL,
    CurrencyCode        CHAR(3) NOT NULL DEFAULT 'USD',
    AvailabilityStatus  NVARCHAR(20) NOT NULL DEFAULT N'available',
    PortfolioURL        NVARCHAR(500) NULL,
    UpdatedAt           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_FreelancerProfiles_Users
        FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID),
    CONSTRAINT CK_FreelancerProfiles_Experience
        CHECK (ExperienceYears IS NULL OR ExperienceYears >= 0),
    CONSTRAINT CK_FreelancerProfiles_HourlyRate
        CHECK (HourlyRate IS NULL OR HourlyRate >= 0),
    CONSTRAINT CK_FreelancerProfiles_Availability
        CHECK (AvailabilityStatus IN (N'available', N'busy', N'unavailable'))
);

CREATE TABLE dbo.ClientProfiles (
    UserID              BIGINT PRIMARY KEY,
    OrganizationName    NVARCHAR(200) NULL,
    ContactName         NVARCHAR(120) NOT NULL,
    Phone               NVARCHAR(40) NULL,
    WebsiteURL          NVARCHAR(500) NULL,
    BillingAddress      NVARCHAR(500) NULL,
    UpdatedAt           DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_ClientProfiles_Users
        FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID)
);

CREATE TABLE dbo.SkillCategories (
    SkillCategoryID INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName    NVARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE dbo.AISkills (
    SkillID          INT IDENTITY(1,1) PRIMARY KEY,
    SkillCategoryID  INT NOT NULL,
    SkillName        NVARCHAR(120) NOT NULL,
    Description      NVARCHAR(500) NULL,
    CONSTRAINT FK_AISkills_SkillCategories
        FOREIGN KEY (SkillCategoryID)
        REFERENCES dbo.SkillCategories(SkillCategoryID),
    CONSTRAINT UQ_AISkills_Category_Name
        UNIQUE (SkillCategoryID, SkillName)
);

CREATE TABLE dbo.ServiceCategories (
    ServiceCategoryID INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName      NVARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE dbo.AIServices (
    ServiceID          INT IDENTITY(1,1) PRIMARY KEY,
    ServiceCategoryID  INT NOT NULL,
    ServiceName        NVARCHAR(150) NOT NULL,
    Description        NVARCHAR(1000) NULL,
    CONSTRAINT FK_AIServices_ServiceCategories
        FOREIGN KEY (ServiceCategoryID)
        REFERENCES dbo.ServiceCategories(ServiceCategoryID),
    CONSTRAINT UQ_AIServices_Category_Name
        UNIQUE (ServiceCategoryID, ServiceName)
);

CREATE TABLE dbo.FreelancerSkills (
    FreelancerID       BIGINT NOT NULL,
    SkillID            INT NOT NULL,
    ProficiencyLevel   NVARCHAR(20) NOT NULL,
    YearsExperience    DECIMAL(4,1) NULL,
    PRIMARY KEY (FreelancerID, SkillID),
    CONSTRAINT FK_FreelancerSkills_Profile
        FOREIGN KEY (FreelancerID)
        REFERENCES dbo.FreelancerProfiles(UserID),
    CONSTRAINT FK_FreelancerSkills_Skill
        FOREIGN KEY (SkillID) REFERENCES dbo.AISkills(SkillID),
    CONSTRAINT CK_FreelancerSkills_Proficiency
        CHECK (ProficiencyLevel IN
            (N'beginner', N'intermediate', N'advanced', N'expert')),
    CONSTRAINT CK_FreelancerSkills_Experience
        CHECK (YearsExperience IS NULL OR YearsExperience >= 0)
);

CREATE TABLE dbo.FreelancerServices (
    FreelancerID   BIGINT NOT NULL,
    ServiceID      INT NOT NULL,
    StartingPrice  DECIMAL(12,2) NULL,
    CurrencyCode   CHAR(3) NOT NULL DEFAULT 'USD',
    PRIMARY KEY (FreelancerID, ServiceID),
    CONSTRAINT FK_FreelancerServices_Profile
        FOREIGN KEY (FreelancerID)
        REFERENCES dbo.FreelancerProfiles(UserID),
    CONSTRAINT FK_FreelancerServices_Service
        FOREIGN KEY (ServiceID) REFERENCES dbo.AIServices(ServiceID),
    CONSTRAINT CK_FreelancerServices_Price
        CHECK (StartingPrice IS NULL OR StartingPrice >= 0)
);

CREATE TABLE dbo.Projects (
    ProjectID       BIGINT IDENTITY(1,1) PRIMARY KEY,
    ClientID        BIGINT NOT NULL,
    Title           NVARCHAR(200) NOT NULL,
    Description     NVARCHAR(MAX) NOT NULL,
    BudgetType      NVARCHAR(20) NOT NULL DEFAULT N'fixed',
    BudgetMin       DECIMAL(12,2) NULL,
    BudgetMax       DECIMAL(12,2) NULL,
    CurrencyCode    CHAR(3) NOT NULL DEFAULT 'USD',
    Deadline        DATE NULL,
    Status          NVARCHAR(20) NOT NULL DEFAULT N'draft',
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Projects_Clients
        FOREIGN KEY (ClientID) REFERENCES dbo.ClientProfiles(UserID),
    CONSTRAINT CK_Projects_BudgetType
        CHECK (BudgetType IN (N'fixed', N'hourly')),
    CONSTRAINT CK_Projects_BudgetMin
        CHECK (BudgetMin IS NULL OR BudgetMin >= 0),
    CONSTRAINT CK_Projects_BudgetMax
        CHECK (BudgetMax IS NULL OR BudgetMax >= 0),
    CONSTRAINT CK_Projects_BudgetRange
        CHECK (BudgetMin IS NULL OR BudgetMax IS NULL OR BudgetMax >= BudgetMin),
    CONSTRAINT CK_Projects_Status
        CHECK (Status IN
            (N'draft', N'open', N'in_progress', N'completed', N'cancelled', N'closed'))
);

CREATE TABLE dbo.ProjectRequirements (
    RequirementID    BIGINT IDENTITY(1,1) PRIMARY KEY,
    ProjectID        BIGINT NOT NULL,
    RequirementType  NVARCHAR(20) NOT NULL DEFAULT N'other',
    RequirementText  NVARCHAR(2000) NOT NULL,
    IsMandatory      BIT NOT NULL DEFAULT 1,
    CONSTRAINT FK_ProjectRequirements_Projects
        FOREIGN KEY (ProjectID) REFERENCES dbo.Projects(ProjectID),
    CONSTRAINT CK_ProjectRequirements_Type
        CHECK (RequirementType IN
            (N'functional', N'technical', N'deliverable', N'constraint', N'other'))
);

CREATE TABLE dbo.ProjectRequiredSkills (
    ProjectID BIGINT NOT NULL,
    SkillID   INT NOT NULL,
    PRIMARY KEY (ProjectID, SkillID),
    FOREIGN KEY (ProjectID) REFERENCES dbo.Projects(ProjectID),
    FOREIGN KEY (SkillID) REFERENCES dbo.AISkills(SkillID)
);

CREATE TABLE dbo.ProjectRequiredServices (
    ProjectID BIGINT NOT NULL,
    ServiceID INT NOT NULL,
    PRIMARY KEY (ProjectID, ServiceID),
    FOREIGN KEY (ProjectID) REFERENCES dbo.Projects(ProjectID),
    FOREIGN KEY (ServiceID) REFERENCES dbo.AIServices(ServiceID)
);

CREATE TABLE dbo.Proposals (
    ProposalID       BIGINT IDENTITY(1,1) PRIMARY KEY,
    ProjectID        BIGINT NOT NULL,
    FreelancerID     BIGINT NOT NULL,
    CoverLetter      NVARCHAR(MAX) NOT NULL,
    ProposedAmount   DECIMAL(12,2) NOT NULL,
    CurrencyCode     CHAR(3) NOT NULL DEFAULT 'USD',
    EstimatedDays    INT NULL,
    Status           NVARCHAR(20) NOT NULL DEFAULT N'pending',
    SubmittedAt      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Proposals_Projects
        FOREIGN KEY (ProjectID) REFERENCES dbo.Projects(ProjectID),
    CONSTRAINT FK_Proposals_Freelancers
        FOREIGN KEY (FreelancerID)
        REFERENCES dbo.FreelancerProfiles(UserID),
    CONSTRAINT UQ_Proposals_Project_Freelancer
        UNIQUE (ProjectID, FreelancerID),
    CONSTRAINT UQ_Proposals_Triple
        UNIQUE (ProposalID, ProjectID, FreelancerID),
    CONSTRAINT CK_Proposals_Amount CHECK (ProposedAmount >= 0),
    CONSTRAINT CK_Proposals_EstimatedDays
        CHECK (EstimatedDays IS NULL OR EstimatedDays > 0),
    CONSTRAINT CK_Proposals_Status
        CHECK (Status IN (N'pending', N'accepted', N'rejected', N'withdrawn'))
);

CREATE TABLE dbo.ProjectAssignments (
    AssignmentID    BIGINT IDENTITY(1,1) PRIMARY KEY,
    ProjectID       BIGINT NOT NULL UNIQUE,
    FreelancerID    BIGINT NOT NULL,
    ProposalID      BIGINT NOT NULL UNIQUE,
    AssignedAt      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    StartedAt       DATETIME2 NULL,
    CompletedAt     DATETIME2 NULL,
    Status          NVARCHAR(20) NOT NULL DEFAULT N'assigned',
    CONSTRAINT FK_ProjectAssignments_Proposal
        FOREIGN KEY (ProposalID, ProjectID, FreelancerID)
        REFERENCES dbo.Proposals(ProposalID, ProjectID, FreelancerID),
    CONSTRAINT CK_ProjectAssignments_Status
        CHECK (Status IN
            (N'assigned', N'in_progress', N'submitted', N'completed', N'cancelled'))
);

CREATE TABLE dbo.Payments (
    PaymentID       BIGINT IDENTITY(1,1) PRIMARY KEY,
    AssignmentID    BIGINT NOT NULL,
    Amount          DECIMAL(12,2) NOT NULL,
    CurrencyCode    CHAR(3) NOT NULL DEFAULT 'USD',
    PaymentStatus   NVARCHAR(20) NOT NULL DEFAULT N'pending',
    PaymentMethod   NVARCHAR(40) NULL,
    TransactionRef  NVARCHAR(200) NULL,
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    PaidAt          DATETIME2 NULL,
    CONSTRAINT FK_Payments_Assignments
        FOREIGN KEY (AssignmentID)
        REFERENCES dbo.ProjectAssignments(AssignmentID),
    CONSTRAINT CK_Payments_Amount CHECK (Amount > 0),
    CONSTRAINT CK_Payments_Status
        CHECK (PaymentStatus IN (N'pending', N'paid', N'failed', N'refunded'))
);

CREATE UNIQUE INDEX UX_Payments_TransactionRef
    ON dbo.Payments(TransactionRef)
    WHERE TransactionRef IS NOT NULL;

CREATE TABLE dbo.Reviews (
    ReviewID       BIGINT IDENTITY(1,1) PRIMARY KEY,
    ProjectID      BIGINT NOT NULL,
    ReviewerID     BIGINT NOT NULL,
    RevieweeID     BIGINT NOT NULL,
    Rating         TINYINT NOT NULL,
    Comment        NVARCHAR(2000) NULL,
    CreatedAt      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Reviews_Projects
        FOREIGN KEY (ProjectID) REFERENCES dbo.Projects(ProjectID),
    CONSTRAINT FK_Reviews_Reviewer
        FOREIGN KEY (ReviewerID) REFERENCES dbo.Users(UserID),
    CONSTRAINT FK_Reviews_Reviewee
        FOREIGN KEY (RevieweeID) REFERENCES dbo.Users(UserID),
    CONSTRAINT UQ_Reviews_Project_Pair
        UNIQUE (ProjectID, ReviewerID, RevieweeID),
    CONSTRAINT CK_Reviews_Rating CHECK (Rating BETWEEN 1 AND 5),
    CONSTRAINT CK_Reviews_DifferentUsers CHECK (ReviewerID <> RevieweeID)
);

CREATE TABLE dbo.Disputes (
    DisputeID       BIGINT IDENTITY(1,1) PRIMARY KEY,
    ProjectID       BIGINT NOT NULL,
    RaisedByUserID  BIGINT NOT NULL,
    Subject         NVARCHAR(200) NOT NULL,
    Description     NVARCHAR(MAX) NOT NULL,
    Status          NVARCHAR(20) NOT NULL DEFAULT N'open',
    CreatedAt       DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    ResolvedAt      DATETIME2 NULL,
    CONSTRAINT FK_Disputes_Projects
        FOREIGN KEY (ProjectID) REFERENCES dbo.Projects(ProjectID),
    CONSTRAINT FK_Disputes_Users
        FOREIGN KEY (RaisedByUserID) REFERENCES dbo.Users(UserID),
    CONSTRAINT CK_Disputes_Status
        CHECK (Status IN (N'open', N'investigating', N'resolved', N'closed'))
);
GO

CREATE OR ALTER TRIGGER dbo.TR_ProjectAssignments_RequireAcceptedProposal
ON dbo.ProjectAssignments
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM inserted AS i
        INNER JOIN dbo.Proposals AS p ON p.ProposalID = i.ProposalID
        WHERE p.Status <> N'accepted'
    )
    BEGIN
        THROW 51001, 'An assignment must use an accepted proposal.', 1;
    END;
END;
GO

CREATE OR ALTER FUNCTION dbo.fn_UserAverageRating (@UserID BIGINT)
RETURNS DECIMAL(3,2)
AS
BEGIN
    DECLARE @AverageRating DECIMAL(3,2);

    SELECT @AverageRating =
        CAST(AVG(CAST(Rating AS DECIMAL(4,2))) AS DECIMAL(3,2))
    FROM dbo.Reviews
    WHERE RevieweeID = @UserID;

    RETURN @AverageRating;
END;
GO

CREATE OR ALTER VIEW dbo.vw_ProjectPaymentSummary
AS
SELECT
    p.ProjectID,
    p.Title,
    p.Status AS ProjectStatus,
    cp.OrganizationName,
    COUNT(DISTINCT a.AssignmentID) AS AssignmentCount,
    COALESCE(SUM(CASE WHEN pay.PaymentStatus = N'paid' THEN pay.Amount ELSE 0 END), 0)
        AS TotalPaid,
    COALESCE(SUM(CASE WHEN pay.PaymentStatus = N'pending' THEN pay.Amount ELSE 0 END), 0)
        AS TotalPending
FROM dbo.Projects AS p
INNER JOIN dbo.ClientProfiles AS cp ON cp.UserID = p.ClientID
LEFT JOIN dbo.ProjectAssignments AS a ON a.ProjectID = p.ProjectID
LEFT JOIN dbo.Payments AS pay ON pay.AssignmentID = a.AssignmentID
GROUP BY p.ProjectID, p.Title, p.Status, cp.OrganizationName;
GO

CREATE OR ALTER PROCEDURE dbo.sp_CreateUserAccount
    @RoleName         NVARCHAR(30),
    @Email            NVARCHAR(320),
    @PasswordHash     NVARCHAR(255),
    @DisplayName      NVARCHAR(120) = NULL,
    @ContactName      NVARCHAR(120) = NULL,
    @OrganizationName NVARCHAR(200) = NULL,
    @AccountStatus    NVARCHAR(20)  = N'active'
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @NormalizedRole NVARCHAR(30) = LOWER(LTRIM(RTRIM(COALESCE(@RoleName, N''))));
    DECLARE @NormalizedEmail NVARCHAR(320) = LOWER(LTRIM(RTRIM(COALESCE(@Email, N''))));
    DECLARE @TrimmedDisplayName NVARCHAR(120) = NULLIF(LTRIM(RTRIM(@DisplayName)), N'');
    DECLARE @TrimmedContactName NVARCHAR(120) = NULLIF(LTRIM(RTRIM(@ContactName)), N'');
    DECLARE @TrimmedOrgName NVARCHAR(200) = NULLIF(LTRIM(RTRIM(@OrganizationName)), N'');
    DECLARE @NormalizedStatus NVARCHAR(20) = LOWER(LTRIM(RTRIM(COALESCE(@AccountStatus, N'active'))));

    IF @NormalizedEmail = N''
        THROW 51002, 'Email is required.', 1;

    IF NULLIF(LTRIM(RTRIM(COALESCE(@PasswordHash, N''))), N'') IS NULL
        THROW 51003, 'Password hash is required.', 1;

    IF @NormalizedStatus NOT IN (N'active', N'suspended', N'closed')
        THROW 51004, 'AccountStatus must be active, suspended, or closed.', 1;

    DECLARE @RoleID TINYINT;
    SELECT @RoleID = RoleID
    FROM dbo.Roles
    WHERE RoleName = @NormalizedRole;

    IF @RoleID IS NULL
        THROW 51005, 'Account role is not configured.', 1;

    IF @NormalizedRole = N'freelancer' AND @TrimmedDisplayName IS NULL
        THROW 51006, 'Freelancers must provide a display name.', 1;

    IF @NormalizedRole = N'client' AND @TrimmedContactName IS NULL
        THROW 51007, 'Clients must provide a contact name.', 1;

    DECLARE @StartedTran BIT = 0;
    DECLARE @NewUserID BIGINT;

    BEGIN TRY
        IF @@TRANCOUNT = 0
        BEGIN
            BEGIN TRANSACTION;
            SET @StartedTran = 1;
        END;

        INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus)
        VALUES (@RoleID, @NormalizedEmail, @PasswordHash, @NormalizedStatus);

        SET @NewUserID = SCOPE_IDENTITY();

        IF @NormalizedRole = N'freelancer'
        BEGIN
            INSERT INTO dbo.FreelancerProfiles (UserID, DisplayName)
            VALUES (@NewUserID, @TrimmedDisplayName);
        END
        ELSE IF @NormalizedRole = N'client'
        BEGIN
            INSERT INTO dbo.ClientProfiles (UserID, OrganizationName, ContactName)
            VALUES (@NewUserID, @TrimmedOrgName, @TrimmedContactName);
        END;

        IF @StartedTran = 1
            COMMIT TRANSACTION;

        SELECT
            u.UserID AS userId,
            u.Email AS email,
            r.RoleName AS role,
            u.AccountStatus AS accountStatus,
            COALESCE(fp.DisplayName, cp.ContactName, @TrimmedDisplayName, u.Email) AS displayName,
            u.CreatedAt AS createdAt
        FROM dbo.Users AS u
        INNER JOIN dbo.Roles AS r ON r.RoleID = u.RoleID
        LEFT JOIN dbo.FreelancerProfiles AS fp ON fp.UserID = u.UserID
        LEFT JOIN dbo.ClientProfiles AS cp ON cp.UserID = u.UserID
        WHERE u.UserID = @NewUserID;
    END TRY
    BEGIN CATCH
        IF @StartedTran = 1 AND @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
GO

CREATE OR ALTER PROCEDURE dbo.sp_GetAccountOverview
    @UserID BIGINT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        u.UserID AS userId,
        u.Email AS email,
        u.AccountStatus AS accountStatus,
        r.RoleName AS role,
        u.CreatedAt AS createdAt,
        u.UpdatedAt AS updatedAt,
        COALESCE(fp.DisplayName, cp.ContactName, u.Email) AS displayName,
        fp.Biography AS biography,
        fp.ExperienceYears AS experienceYears,
        fp.HourlyRate AS hourlyRate,
        fp.CurrencyCode AS currencyCode,
        fp.AvailabilityStatus AS availabilityStatus,
        fp.PortfolioURL AS portfolioURL,
        cp.OrganizationName AS organizationName,
        cp.ContactName AS contactName,
        cp.Phone AS phone,
        cp.WebsiteURL AS websiteURL,
        cp.BillingAddress AS billingAddress,
        dbo.fn_UserAverageRating(u.UserID) AS averageRating,
        CASE
            WHEN r.RoleName = N'freelancer' THEN (
                SELECT COUNT(*)
                FROM dbo.ProjectAssignments AS pa
                WHERE pa.FreelancerID = u.UserID
                  AND pa.Status = N'completed'
            )
            WHEN r.RoleName = N'client' THEN (
                SELECT COUNT(*)
                FROM dbo.Projects AS p
                WHERE p.ClientID = u.UserID
                  AND p.Status = N'completed'
            )
            ELSE 0
        END AS completedProjects
    FROM dbo.Users AS u
    INNER JOIN dbo.Roles AS r ON r.RoleID = u.RoleID
    LEFT JOIN dbo.FreelancerProfiles AS fp ON fp.UserID = u.UserID
    LEFT JOIN dbo.ClientProfiles AS cp ON cp.UserID = u.UserID
    WHERE u.UserID = @UserID;
END;
GO
/* ============================================================================
   Development Seed Data & Default Accounts (>= 10 rows per table)
   bcrypt (cost 12) hash below corresponds to: TestPass!2026
============================================================================ */
SET NOCOUNT ON;

BEGIN TRY
    BEGIN TRANSACTION;

    DECLARE @DefaultPasswordHash NVARCHAR(255) = N'$2b$12$MvgFQRwSVPWK/osc0f5Ve.J6bfls4fjmxYVJYkOt1o/swsVkUL4Ia';

    DECLARE @RoleFreelancer TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'freelancer');
    DECLARE @RoleClient     TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'client');
    DECLARE @RoleAdmin      TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'admin');
    DECLARE @RoleManager    TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'manager');
    DECLARE @RoleSupport    TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'support');
    DECLARE @RoleAuditor    TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'auditor');

    -- Users (24 total: 10 Clients, 10 Freelancers, 4 Staff/Audit accounts)
    DECLARE
        @Client1ID BIGINT, @Client2ID BIGINT, @Client3ID BIGINT, @Client4ID BIGINT, @Client5ID BIGINT,
        @Client6ID BIGINT, @Client7ID BIGINT, @Client8ID BIGINT, @Client9ID BIGINT, @Client10ID BIGINT;
    DECLARE
        @Freelancer1ID BIGINT, @Freelancer2ID BIGINT, @Freelancer3ID BIGINT, @Freelancer4ID BIGINT, @Freelancer5ID BIGINT,
        @Freelancer6ID BIGINT, @Freelancer7ID BIGINT, @Freelancer8ID BIGINT, @Freelancer9ID BIGINT, @Freelancer10ID BIGINT;
    DECLARE @AdminID BIGINT, @ManagerID BIGINT, @SupportID BIGINT, @AuditorID BIGINT;

    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client1ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client2.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client2ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer1ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer2.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer2ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleAdmin, N'admin.test@example.com', @DefaultPasswordHash, N'active');
    SET @AdminID = SCOPE_IDENTITY();

    -- Additional Clients (3..10)
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client3.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client3ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client4.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client4ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client5.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client5ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client6.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client6ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client7.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client7ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client8.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client8ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client9.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client9ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleClient, N'client10.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client10ID = SCOPE_IDENTITY();

    -- Additional Freelancers (3..10)
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer3.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer3ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer4.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer4ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer5.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer5ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer6.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer6ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer7.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer7ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer8.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer8ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer9.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer9ID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleFreelancer, N'freelancer10.test@example.com', @DefaultPasswordHash, N'suspended');
    SET @Freelancer10ID = SCOPE_IDENTITY();

    -- Additional Internal / Governance Users
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleManager, N'manager.test@example.com', @DefaultPasswordHash, N'active');
    SET @ManagerID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleSupport, N'support.test@example.com', @DefaultPasswordHash, N'active');
    SET @SupportID = SCOPE_IDENTITY();
    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus) VALUES (@RoleAuditor, N'auditor.test@example.com', @DefaultPasswordHash, N'closed');
    SET @AuditorID = SCOPE_IDENTITY();

    -- ClientProfiles (10 rows)
    INSERT INTO dbo.ClientProfiles (UserID, OrganizationName, ContactName, Phone, WebsiteURL, BillingAddress)
    VALUES
        (@Client1ID,  N'Nova AI Labs',          N'Alex Client',        N'+94 77 100 0001', N'https://nova-ai.example.com',          N'100 Innovation Way, Colombo 03'),
        (@Client2ID,  N'Apex Robotics',         N'Sam Client',         N'+94 77 100 0002', N'https://apex-robotics.example.com',    N'42 Tech Park Road, Colombo 07'),
        (@Client3ID,  N'LankaFin Analytics',    N'Dilshan Perera',     N'+94 77 100 0003', N'https://lankafin.example.com',         N'18 York Street, Colombo 01'),
        (@Client4ID,  N'MedScan Health AI',     N'Ayesha Fernando',    N'+94 77 100 0004', N'https://medscan.example.com',          N'55 Ward Place, Colombo 07'),
        (@Client5ID,  N'Colombo Commerce Hub',  N'Rohan Jayawardena',  N'+94 77 100 0005', N'https://colombocommerce.example.com',  N'210 Galle Road, Colombo 04'),
        (@Client6ID,  N'CeylonAgri Systems',    N'Malini de Silva',    N'+94 77 100 0006', N'https://ceylonagri.example.com',       N'14 Peradeniya Road, Kandy'),
        (@Client7ID,  N'CloudPulse Digital',    N'Tarindu Wijesinghe', N'+94 77 100 0007', N'https://cloudpulse.example.com',       N'88 Duplication Road, Colombo 03'),
        (@Client8ID,  N'EduSmart Solutions',    N'Hiruni Karunaratne', N'+94 77 100 0008', N'https://edusmart.example.com',         N'31 Reid Avenue, Colombo 07'),
        (@Client9ID,  N'LogiTrack Automation',  N'Suresh Ratnayake',   N'+94 77 100 0009', N'https://logitrack.example.com',        N'74 Baseline Road, Colombo 09'),
        (@Client10ID, N'GreenGrid Energy',      N'Nimali Bandara',     N'+94 77 100 0010', N'https://greengrid.example.com',        N'120 Nawala Road, Nugegoda');

    -- FreelancerProfiles (10 rows)
    INSERT INTO dbo.FreelancerProfiles (UserID, DisplayName, Biography, ExperienceYears, HourlyRate, CurrencyCode, AvailabilityStatus, PortfolioURL)
    VALUES
        (@Freelancer1ID,  N'Kasun Perera',       N'AI engineer focused on RAG systems, LLM fine-tuning, and FastAPI inference services.',            4.5, 45.00, 'USD', N'available',   N'https://kasun-ai.example.com'),
        (@Freelancer2ID,  N'Nethmi Silva',       N'ML and computer vision specialist building OCR pipelines and predictive analytics models.',        3.0, 35.00, 'USD', N'available',   N'https://nethmi-ml.example.com'),
        (@Freelancer3ID,  N'Thilina Rodrigo',    N'NLP architect designing multilingual enterprise chatbots and document retrieval engines.',       6.0, 60.00, 'USD', N'available',   N'https://thilina-nlp.example.com'),
        (@Freelancer4ID,  N'Hasini Wickrama',    N'Data scientist specializing in churn prediction, credit scoring, and tabular ML.',               5.0, 52.00, 'USD', N'busy',        N'https://hasini-ds.example.com'),
        (@Freelancer5ID,  N'Chamath Gunasekara', N'MLOps engineer building Dockerized inference clusters, CI/CD, and monitoring.',                5.5, 58.00, 'USD', N'available',   N'https://chamath-mlops.example.com'),
        (@Freelancer6ID,  N'Dinuki Senanayake',  N'Computer vision engineer crafting inspection and medical imaging pipelines in PyTorch.',         4.0, 48.00, 'USD', N'available',   N'https://dinuki-cv.example.com'),
        (@Freelancer7ID,  N'Ravindu Jayasinghe', N'Speech AI developer working with Whisper ASR, voice bots, and audio diarization.',             3.5, 42.00, 'USD', N'busy',        N'https://ravindu-audio.example.com'),
        (@Freelancer8ID,  N'Oshadi Herath',      N'Time-series forecasting and supply-chain optimization specialist using Prophet and XGBoost.',    4.0, 46.00, 'USD', N'available',   N'https://oshadi-ts.example.com'),
        (@Freelancer9ID,  N'Pavan Ranasinghe',   N'Full-stack AI engineer focused on LLM agents, LangChain workflows, and guardrails.',            2.5, 38.00, 'USD', N'available',   N'https://pavan-agents.example.com'),
        (@Freelancer10ID, N'Sanduni Mendis',     N'Data engineer managing Apache Spark ETL pipelines and feature stores.',                         7.0, 65.00, 'USD', N'unavailable', N'https://sanduni-data.example.com');

    -- SkillCategories (10 rows)
    DECLARE
        @SkillCatML INT, @SkillCatNLP INT, @SkillCatCV INT, @SkillCatMLOps INT, @SkillCatGenAI INT,
        @SkillCatData INT, @SkillCatRL INT, @SkillCatAudio INT, @SkillCatTS INT, @SkillCatSafety INT;

    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Machine Learning');             SET @SkillCatML = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Natural Language Processing');  SET @SkillCatNLP = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Computer Vision');              SET @SkillCatCV = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'MLOps & Deployment');           SET @SkillCatMLOps = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Generative AI & LLMs');         SET @SkillCatGenAI = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Data Engineering');             SET @SkillCatData = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Reinforcement Learning');       SET @SkillCatRL = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Speech & Audio AI');            SET @SkillCatAudio = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Time Series & Forecasting');    SET @SkillCatTS = SCOPE_IDENTITY();
    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'AI Safety & Evaluation');       SET @SkillCatSafety = SCOPE_IDENTITY();

    -- AISkills (12 rows)
    DECLARE
        @SkillPyTorch INT, @SkillScikit INT, @SkillRAG INT, @SkillLLM INT,
        @SkillOpenCV INT, @SkillYOLO INT, @SkillFastAPI INT, @SkillAgents INT,
        @SkillSpark INT, @SkillWhisper INT, @SkillProphet INT, @SkillGuardrails INT;

    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatML,     N'PyTorch',                 N'Deep learning model training and inference in PyTorch.');
    SET @SkillPyTorch = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatML,     N'Scikit-learn',            N'Classical tabular machine learning and evaluation.');
    SET @SkillScikit = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatNLP,    N'RAG Pipelines',           N'Retrieval-augmented generation with vector search.');
    SET @SkillRAG = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatNLP,    N'LLM Fine-Tuning',         N'Instruction tuning and evaluation for large language models.');
    SET @SkillLLM = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatCV,     N'OpenCV',                  N'Image preprocessing and document vision workflows.');
    SET @SkillOpenCV = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatCV,     N'YOLO Object Detection',   N'Real-time defect and object detection models.');
    SET @SkillYOLO = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatMLOps,  N'Docker & FastAPI',        N'Containerized model serving and REST endpoints.');
    SET @SkillFastAPI = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatGenAI,  N'LangChain & Agents',      N'Tool-calling AI agents and multi-step orchestration.');
    SET @SkillAgents = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatData,   N'Apache Spark',            N'Distributed ETL and large-scale feature engineering.');
    SET @SkillSpark = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatAudio,  N'Whisper ASR',             N'Automatic speech recognition and audio transcription.');
    SET @SkillWhisper = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatTS,     N'Prophet Forecasting',     N'Seasonal business demand and energy time-series forecasting.');
    SET @SkillProphet = SCOPE_IDENTITY();
    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatSafety, N'LLM Guardrails & Evals',  N'Automated hallucination, toxicity, and latency benchmarking.');
    SET @SkillGuardrails = SCOPE_IDENTITY();

    -- ServiceCategories (10 rows)
    DECLARE
        @SvcCatModels INT, @SvcCatAgents INT, @SvcCatVision INT, @SvcCatAudio INT, @SvcCatBI INT,
        @SvcCatMLOps INT, @SvcCatRecSys INT, @SvcCatTS INT, @SvcCatEvals INT, @SvcCatAuto INT;

    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Custom Model Development');    SET @SvcCatModels = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'AI Agents & Chatbots');        SET @SvcCatAgents = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Data & Vision Pipelines');     SET @SvcCatVision = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Speech & Voice Systems');      SET @SvcCatAudio = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Data Analytics & BI');         SET @SvcCatBI = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'MLOps & Cloud Hosting');       SET @SvcCatMLOps = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Recommender Systems');         SET @SvcCatRecSys = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Forecasting & Time Series');   SET @SvcCatTS = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Prompt Engineering & Evals');  SET @SvcCatEvals = SCOPE_IDENTITY();
    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Automation & Workflows');      SET @SvcCatAuto = SCOPE_IDENTITY();

    -- AIServices (10 rows)
    DECLARE
        @SvcRAGBot INT, @SvcChurn INT, @SvcOCR INT, @SvcDeploy INT, @SvcVoice INT,
        @SvcForecast INT, @SvcRecs INT, @SvcEval INT, @SvcETL INT, @SvcDocClass INT;

    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatAgents, N'RAG Chatbot Implementation',      N'Build grounded Q&A chatbots over company documents.');
    SET @SvcRAGBot = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatModels, N'Predictive Analytics Model',      N'Train and validate classification or forecasting models.');
    SET @SvcChurn = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatVision, N'Document OCR & Extraction',       N'Extract structured fields from scanned PDFs and receipts.');
    SET @SvcOCR = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatModels, N'Model Deployment & API Wrapping', N'Package ML models into production-ready API containers.');
    SET @SvcDeploy = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatAudio,  N'Voice Transcription Pipeline',    N'Real-time speech-to-text and speaker diarization API.');
    SET @SvcVoice = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatTS,     N'Demand Forecasting System',       N'Multi-horizon time-series forecasting dashboard and API.');
    SET @SvcForecast = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatRecSys, N'Personalized Recommendation API', N'Two-stage retrieval and ranking for e-commerce catalogs.');
    SET @SvcRecs = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatEvals,  N'LLM Evaluation & Safety Audit',   N'Automated RAG faithfulness and prompt regression test suite.');
    SET @SvcEval = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatBI,     N'ML Feature Store & ETL Setup',    N'Automated batch feature pipelines and data quality checks.');
    SET @SvcETL = SCOPE_IDENTITY();
    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatAuto,   N'Automated Document Triage',       N'Route incoming forms and emails using zero-shot classifiers.');
    SET @SvcDocClass = SCOPE_IDENTITY();

    -- FreelancerSkills (16 rows)
    INSERT INTO dbo.FreelancerSkills (FreelancerID, SkillID, ProficiencyLevel, YearsExperience)
    VALUES
        (@Freelancer1ID,  @SkillPyTorch,    N'expert',       4.5),
        (@Freelancer1ID,  @SkillRAG,        N'advanced',     3.0),
        (@Freelancer1ID,  @SkillFastAPI,    N'advanced',     3.5),
        (@Freelancer2ID,  @SkillOpenCV,     N'advanced',     3.0),
        (@Freelancer2ID,  @SkillYOLO,       N'intermediate', 2.0),
        (@Freelancer2ID,  @SkillScikit,     N'expert',       3.0),
        (@Freelancer3ID,  @SkillLLM,        N'expert',       5.5),
        (@Freelancer3ID,  @SkillRAG,        N'expert',       4.0),
        (@Freelancer4ID,  @SkillScikit,     N'expert',       5.0),
        (@Freelancer5ID,  @SkillFastAPI,    N'expert',       5.0),
        (@Freelancer6ID,  @SkillYOLO,       N'advanced',     4.0),
        (@Freelancer7ID,  @SkillWhisper,    N'advanced',     3.5),
        (@Freelancer8ID,  @SkillProphet,    N'advanced',     4.0),
        (@Freelancer9ID,  @SkillAgents,     N'intermediate', 2.5),
        (@Freelancer9ID,  @SkillGuardrails, N'beginner',     1.0),
        (@Freelancer10ID, @SkillSpark,      N'expert',       6.5);

    -- FreelancerServices (12 rows)
    INSERT INTO dbo.FreelancerServices (FreelancerID, ServiceID, StartingPrice, CurrencyCode)
    VALUES
        (@Freelancer1ID,  @SvcRAGBot,    800.00, 'USD'),
        (@Freelancer1ID,  @SvcDeploy,    500.00, 'USD'),
        (@Freelancer2ID,  @SvcOCR,       650.00, 'USD'),
        (@Freelancer2ID,  @SvcChurn,     700.00, 'USD'),
        (@Freelancer3ID,  @SvcRAGBot,   1100.00, 'USD'),
        (@Freelancer4ID,  @SvcChurn,     900.00, 'USD'),
        (@Freelancer5ID,  @SvcDeploy,    850.00, 'USD'),
        (@Freelancer6ID,  @SvcOCR,       780.00, 'USD'),
        (@Freelancer7ID,  @SvcVoice,     600.00, 'USD'),
        (@Freelancer8ID,  @SvcForecast,  950.00, 'USD'),
        (@Freelancer9ID,  @SvcEval,      550.00, 'USD'),
        (@Freelancer10ID, @SvcETL,      1200.00, 'USD');

    -- Projects (16 rows: Projects 1-3 remain open with 0 proposals so API proposal tests work immediately)
    DECLARE
        @ProjAcceptID BIGINT, @ProjWithdrawID BIGINT, @ProjRejectID BIGINT, @ProjInProgressID BIGINT, @ProjCompletedID BIGINT,
        @Proj6ID BIGINT, @Proj7ID BIGINT, @Proj8ID BIGINT, @Proj9ID BIGINT, @Proj10ID BIGINT,
        @Proj11ID BIGINT, @Proj12ID BIGINT, @Proj13ID BIGINT, @Proj14ID BIGINT, @Proj15ID BIGINT, @Proj16ID BIGINT;

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client1ID, N'API Accept Test - RAG Support Bot', N'Build a grounded Q&A assistant over PDF support manuals.', N'fixed', 500.00, 1500.00, 'USD', DATEADD(day, 30, CONVERT(date, GETUTCDATE())), N'open');
    SET @ProjAcceptID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client1ID, N'API Withdraw Test - Invoice OCR Pipeline', N'Extract vendor, totals, and line items from scanned invoices.', N'fixed', 300.00, 1200.00, 'USD', DATEADD(day, 30, CONVERT(date, GETUTCDATE())), N'open');
    SET @ProjWithdrawID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client1ID, N'API Reject Test - Churn Prediction Model', N'Train a customer churn classifier and expose batch scoring.', N'hourly', 25.00, 60.00, 'USD', DATEADD(day, 45, CONVERT(date, GETUTCDATE())), N'open');
    SET @ProjRejectID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client1ID, N'Customer Support LLM Assistant', N'Fine-tuned helpdesk triage assistant with FastAPI wrapper.', N'fixed', 1000.00, 2000.00, 'USD', DATEADD(day, 20, CONVERT(date, GETUTCDATE())), N'in_progress');
    SET @ProjInProgressID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client2ID, N'Warehouse Defect Detection Model', N'Computer vision pipeline for detecting damaged shipping labels.', N'fixed', 1200.00, 2500.00, 'USD', DATEADD(day, -5, CONVERT(date, GETUTCDATE())), N'completed');
    SET @ProjCompletedID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client3ID, N'SME Credit Risk Scoring Model', N'Train an explainable gradient-boosted loan default scoring pipeline.', N'fixed', 1400.00, 2800.00, 'USD', DATEADD(day, -12, CONVERT(date, GETUTCDATE())), N'completed');
    SET @Proj6ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client4ID, N'Clinical Form OCR Digitizer', N'Extract structured diagnoses and lab values from scanned clinic sheets.', N'fixed', 900.00, 1900.00, 'USD', DATEADD(day, -8, CONVERT(date, GETUTCDATE())), N'completed');
    SET @Proj7ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client5ID, N'Product Catalog Recommender API', N'Deploy real-time item-to-item embedding recommendations for storefront search.', N'fixed', 1500.00, 3000.00, 'USD', DATEADD(day, -3, CONVERT(date, GETUTCDATE())), N'completed');
    SET @Proj8ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client6ID, N'Crop Leaf Disease Detection App', N'Train mobile-friendly vision classifier for tea and rice leaf blight.', N'fixed', 800.00, 1600.00, 'USD', DATEADD(day, -15, CONVERT(date, GETUTCDATE())), N'completed');
    SET @Proj9ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client7ID, N'Kubernetes GPU Model Serving Setup', N'Autoscaling FastAPI container cluster for multi-model inference.', N'hourly', 45.00, 75.00, 'USD', DATEADD(day, 14, CONVERT(date, GETUTCDATE())), N'in_progress');
    SET @Proj10ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client8ID, N'Bilingual Lecture Transcription Service', N'Whisper-based speech transcription and timestamped lecture summaries.', N'fixed', 700.00, 1400.00, 'USD', DATEADD(day, -2, CONVERT(date, GETUTCDATE())), N'completed');
    SET @Proj11ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client9ID, N'Fleet Route ETA Forecasting Engine', N'Predict delivery arrival windows across Colombo urban traffic corridors.', N'fixed', 1100.00, 2200.00, 'USD', DATEADD(day, 10, CONVERT(date, GETUTCDATE())), N'in_progress');
    SET @Proj12ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client10ID, N'Solar Microgrid Load Forecaster', N'Hourly photovoltaic generation and battery demand prediction API.', N'fixed', 1300.00, 2400.00, 'USD', DATEADD(day, 25, CONVERT(date, GETUTCDATE())), N'in_progress');
    SET @Proj13ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client3ID, N'Automated Policy Guardrail Audit', N'Red-teaming benchmark suite for internal compliance chatbots.', N'fixed', 600.00, 1100.00, 'USD', DATEADD(day, 18, CONVERT(date, GETUTCDATE())), N'cancelled');
    SET @Proj14ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client5ID, N'Warehouse Spark ETL Modernization', N'Draft specification for migrating nightly clickstream batch jobs to Spark.', N'fixed', 1600.00, 3200.00, 'USD', DATEADD(day, 60, CONVERT(date, GETUTCDATE())), N'draft');
    SET @Proj15ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Projects (ClientID, Title, Description, BudgetType, BudgetMin, BudgetMax, CurrencyCode, Deadline, Status)
    VALUES (@Client4ID, N'Radiology Triage Pilot Scoping', N'Archived exploratory phase completed outside active contract cycle.', N'fixed', 500.00, 900.00, 'USD', DATEADD(day, -30, CONVERT(date, GETUTCDATE())), N'closed');
    SET @Proj16ID = SCOPE_IDENTITY();

    -- ProjectRequirements (14 rows)
    INSERT INTO dbo.ProjectRequirements (ProjectID, RequirementType, RequirementText, IsMandatory)
    VALUES
        (@ProjAcceptID,     N'functional',  N'Answer user questions using uploaded PDF manuals with source citations.', 1),
        (@ProjAcceptID,     N'technical',   N'Expose a REST endpoint built with FastAPI and Docker.', 1),
        (@ProjWithdrawID,   N'deliverable', N'Output JSON schema containing invoice date, vendor, and total.', 1),
        (@ProjRejectID,     N'technical',   N'Achieve at least 0.85 ROC-AUC on validation split.', 1),
        (@ProjInProgressID, N'deliverable', N'Provide Docker Compose setup and evaluation report.', 1),
        (@ProjCompletedID,  N'constraint',  N'Inference latency must stay under 150ms per frame.', 1),
        (@Proj6ID,          N'technical',   N'Include SHAP feature importance explanations per scored applicant.', 1),
        (@Proj7ID,          N'constraint',  N'All patient PII must stay processed inside local VPC storage.', 1),
        (@Proj8ID,          N'deliverable', N'Deliver OpenAPI 3.0 specification and cold-start fallback logic.', 1),
        (@Proj9ID,          N'technical',   N'Export quantized ONNX model under 25 MB for mobile devices.', 1),
        (@Proj10ID,         N'constraint',  N'Zero-downtime rolling updates with Prometheus health metrics.', 1),
        (@Proj11ID,         N'functional',  N'Support English and Sinhala code-switched audio tracks.', 0),
        (@Proj12ID,         N'deliverable', N'Weekly MAPE accuracy benchmark notebook on historical GPS logs.', 1),
        (@Proj13ID,         N'other',       N'Provide operator runbook for retraining after seasonal shifts.', 0);

    -- ProjectRequiredSkills (16 rows)
    INSERT INTO dbo.ProjectRequiredSkills (ProjectID, SkillID)
    VALUES
        (@ProjAcceptID,     @SkillRAG),
        (@ProjAcceptID,     @SkillFastAPI),
        (@ProjWithdrawID,   @SkillOpenCV),
        (@ProjRejectID,     @SkillScikit),
        (@ProjInProgressID, @SkillLLM),
        (@ProjInProgressID, @SkillFastAPI),
        (@ProjCompletedID,  @SkillYOLO),
        (@ProjCompletedID,  @SkillPyTorch),
        (@Proj6ID,          @SkillScikit),
        (@Proj7ID,          @SkillOpenCV),
        (@Proj8ID,          @SkillAgents),
        (@Proj9ID,          @SkillYOLO),
        (@Proj10ID,         @SkillFastAPI),
        (@Proj11ID,         @SkillWhisper),
        (@Proj12ID,         @SkillProphet),
        (@Proj13ID,         @SkillProphet);

    -- ProjectRequiredServices (12 rows)
    INSERT INTO dbo.ProjectRequiredServices (ProjectID, ServiceID)
    VALUES
        (@ProjAcceptID,     @SvcRAGBot),
        (@ProjWithdrawID,   @SvcOCR),
        (@ProjRejectID,     @SvcChurn),
        (@ProjInProgressID, @SvcDeploy),
        (@ProjCompletedID,  @SvcOCR),
        (@Proj6ID,          @SvcChurn),
        (@Proj7ID,          @SvcOCR),
        (@Proj8ID,          @SvcRecs),
        (@Proj9ID,          @SvcDeploy),
        (@Proj10ID,         @SvcDeploy),
        (@Proj11ID,         @SvcVoice),
        (@Proj12ID,         @SvcForecast);

    -- Proposals (16 rows across Projects 4..16; Projects 1-3 remain at 0 proposals)
    DECLARE
        @PropAccepted1ID BIGINT, @PropAccepted2ID BIGINT, @PropAccepted3ID BIGINT, @PropAccepted4ID BIGINT,
        @PropAccepted5ID BIGINT, @PropAccepted6ID BIGINT, @PropAccepted7ID BIGINT, @PropAccepted8ID BIGINT,
        @PropAccepted9ID BIGINT, @PropAccepted10ID BIGINT, @PropAccepted11ID BIGINT;

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@ProjInProgressID, @Freelancer1ID, N'I can build and containerize the helpdesk LLM triage API within 3 weeks.', 1500.00, 'USD', 21, N'accepted');
    SET @PropAccepted1ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@ProjInProgressID, @Freelancer2ID, N'I can deliver a lightweight classifier and FastAPI wrapper in 25 days.', 1650.00, 'USD', 25, N'rejected');

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@ProjCompletedID, @Freelancer2ID, N'I have prior experience training YOLO defect detection models for logistics.', 1800.00, 'USD', 18, N'accepted');
    SET @PropAccepted2ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj6ID, @Freelancer4ID, N'I have built regulatory-compliant credit risk models with full SHAP auditability.', 2100.00, 'USD', 24, N'accepted');
    SET @PropAccepted3ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj6ID, @Freelancer8ID, N'Available to develop tabular risk scoring with validation calibration.', 2300.00, 'USD', 28, N'withdrawn');

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj7ID, @Freelancer6ID, N'I specialize in medical document OCR pipelines with strict privacy controls.', 1450.00, 'USD', 16, N'accepted');
    SET @PropAccepted4ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj8ID, @Freelancer3ID, N'I will implement vector retrieval and fast ranking APIs benchmarked on your catalog.', 2250.00, 'USD', 22, N'accepted');
    SET @PropAccepted5ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj9ID, @Freelancer6ID, N'Can deliver mobile-quantized leaf disease detection models ready for field testing.', 1200.00, 'USD', 14, N'accepted');
    SET @PropAccepted6ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj10ID, @Freelancer5ID, N'I can configure Kubernetes GPU node pools, Helm charts, and Prometheus dashboards.', 1900.00, 'USD', 15, N'accepted');
    SET @PropAccepted7ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj11ID, @Freelancer7ID, N'Will fine-tune Whisper ASR and deliver timestamped transcript exports cleanly.', 1050.00, 'USD', 12, N'accepted');
    SET @PropAccepted8ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj12ID, @Freelancer8ID, N'I will train urban ETA predictors with hourly weather and traffic features.', 1650.00, 'USD', 20, N'accepted');
    SET @PropAccepted9ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj13ID, @Freelancer8ID, N'Can build solar generation and battery load models with FastAPI endpoints.', 1750.00, 'USD', 19, N'accepted');
    SET @PropAccepted10ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj14ID, @Freelancer9ID, N'I can author automated adversarial prompt tests and latency checks.', 850.00, 'USD', 10, N'accepted');
    SET @PropAccepted11ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj10ID, @Freelancer1ID, N'Happy to assist on the FastAPI model gateway container configuration.', 2050.00, 'USD', 18, N'rejected');

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj12ID, @Freelancer4ID, N'Can deliver Gradient Boosted ETA models with live monitoring.', 1850.00, 'USD', 21, N'pending');

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@Proj16ID, @Freelancer3ID, N'Offering diagnostic triage discovery workshop and pilot metrics.', 750.00, 'USD', 7, N'pending');

    -- ProjectAssignments (11 rows; requires accepted proposals via trigger)
    DECLARE
        @AssignInProgressID BIGINT, @AssignCompletedID BIGINT, @Assign3ID BIGINT, @Assign4ID BIGINT,
        @Assign5ID BIGINT, @Assign6ID BIGINT, @Assign7ID BIGINT, @Assign8ID BIGINT,
        @Assign9ID BIGINT, @Assign10ID BIGINT, @Assign11ID BIGINT;

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@ProjInProgressID, @Freelancer1ID, @PropAccepted1ID, DATEADD(day, -4, SYSUTCDATETIME()), DATEADD(day, -3, SYSUTCDATETIME()), NULL, N'in_progress');
    SET @AssignInProgressID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@ProjCompletedID, @Freelancer2ID, @PropAccepted2ID, DATEADD(day, -25, SYSUTCDATETIME()), DATEADD(day, -24, SYSUTCDATETIME()), DATEADD(day, -6, SYSUTCDATETIME()), N'completed');
    SET @AssignCompletedID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj6ID, @Freelancer4ID, @PropAccepted3ID, DATEADD(day, -40, SYSUTCDATETIME()), DATEADD(day, -39, SYSUTCDATETIME()), DATEADD(day, -13, SYSUTCDATETIME()), N'completed');
    SET @Assign3ID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj7ID, @Freelancer6ID, @PropAccepted4ID, DATEADD(day, -28, SYSUTCDATETIME()), DATEADD(day, -27, SYSUTCDATETIME()), DATEADD(day, -9, SYSUTCDATETIME()), N'completed');
    SET @Assign4ID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj8ID, @Freelancer3ID, @PropAccepted5ID, DATEADD(day, -30, SYSUTCDATETIME()), DATEADD(day, -29, SYSUTCDATETIME()), DATEADD(day, -4, SYSUTCDATETIME()), N'completed');
    SET @Assign5ID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj9ID, @Freelancer6ID, @PropAccepted6ID, DATEADD(day, -35, SYSUTCDATETIME()), DATEADD(day, -34, SYSUTCDATETIME()), DATEADD(day, -16, SYSUTCDATETIME()), N'completed');
    SET @Assign6ID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj10ID, @Freelancer5ID, @PropAccepted7ID, DATEADD(day, -7, SYSUTCDATETIME()), DATEADD(day, -6, SYSUTCDATETIME()), NULL, N'submitted');
    SET @Assign7ID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj11ID, @Freelancer7ID, @PropAccepted8ID, DATEADD(day, -18, SYSUTCDATETIME()), DATEADD(day, -17, SYSUTCDATETIME()), DATEADD(day, -2, SYSUTCDATETIME()), N'completed');
    SET @Assign8ID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj12ID, @Freelancer8ID, @PropAccepted9ID, DATEADD(day, -5, SYSUTCDATETIME()), DATEADD(day, -4, SYSUTCDATETIME()), NULL, N'in_progress');
    SET @Assign9ID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj13ID, @Freelancer8ID, @PropAccepted10ID, DATEADD(day, -1, SYSUTCDATETIME()), NULL, NULL, N'assigned');
    SET @Assign10ID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@Proj14ID, @Freelancer9ID, @PropAccepted11ID, DATEADD(day, -14, SYSUTCDATETIME()), DATEADD(day, -13, SYSUTCDATETIME()), NULL, N'cancelled');
    SET @Assign11ID = SCOPE_IDENTITY();

    -- Payments (12 rows across Assignments 1..11)
    INSERT INTO dbo.Payments (AssignmentID, Amount, CurrencyCode, PaymentStatus, PaymentMethod, TransactionRef, PaidAt)
    VALUES
        (@AssignInProgressID,  750.00, 'USD', N'pending',  N'card',          N'TXN-TEST-1001', NULL),
        (@AssignCompletedID,  1800.00, 'USD', N'paid',     N'bank_transfer', N'TXN-TEST-1002', DATEADD(day, -5,  SYSUTCDATETIME())),
        (@Assign3ID,          2100.00, 'USD', N'paid',     N'bank_transfer', N'TXN-TEST-1003', DATEADD(day, -12, SYSUTCDATETIME())),
        (@Assign4ID,          1450.00, 'USD', N'paid',     N'card',          N'TXN-TEST-1004', DATEADD(day, -8,  SYSUTCDATETIME())),
        (@Assign5ID,          1125.00, 'USD', N'paid',     N'card',          N'TXN-TEST-1005', DATEADD(day, -18, SYSUTCDATETIME())),
        (@Assign5ID,          1125.00, 'USD', N'paid',     N'bank_transfer', N'TXN-TEST-1006', DATEADD(day, -3,  SYSUTCDATETIME())),
        (@Assign6ID,          1200.00, 'USD', N'paid',     N'bank_transfer', N'TXN-TEST-1007', DATEADD(day, -15, SYSUTCDATETIME())),
        (@Assign7ID,           950.00, 'USD', N'pending',  N'card',          N'TXN-TEST-1008', NULL),
        (@Assign8ID,          1050.00, 'USD', N'paid',     N'card',          N'TXN-TEST-1009', DATEADD(day, -1,  SYSUTCDATETIME())),
        (@Assign9ID,           825.00, 'USD', N'failed',   N'card',          N'TXN-TEST-1010', NULL),
        (@Assign10ID,          500.00, 'USD', N'pending',  N'bank_transfer', NULL,             NULL),
        (@Assign11ID,          850.00, 'USD', N'refunded', N'card',          N'TXN-TEST-1011', DATEADD(day, -11, SYSUTCDATETIME()));

    -- Reviews (12 rows across completed projects; bidirectional client <-> freelancer pairs)
    INSERT INTO dbo.Reviews (ProjectID, ReviewerID, RevieweeID, Rating, Comment)
    VALUES
        (@ProjCompletedID, @Client2ID,     @Freelancer2ID, 5, N'Accurate vision model delivered on schedule.'),
        (@ProjCompletedID, @Freelancer2ID, @Client2ID,     5, N'Clear dataset specifications and prompt payment.'),
        (@Proj6ID,         @Client3ID,     @Freelancer4ID, 5, N'Excellent SHAP explanations and clean Python code.'),
        (@Proj6ID,         @Freelancer4ID, @Client3ID,     5, N'Responsive risk team and clear evaluation criteria.'),
        (@Proj7ID,         @Client4ID,     @Freelancer6ID, 4, N'Strong OCR extraction accuracy across handwritten fields.'),
        (@Proj7ID,         @Freelancer6ID, @Client4ID,     5, N'Well-prepared anonymized clinic samples and fast reviews.'),
        (@Proj8ID,         @Client5ID,     @Freelancer3ID, 5, N'Sub-40ms retrieval API boosted catalog click-through rate.'),
        (@Proj8ID,         @Freelancer3ID, @Client5ID,     4, N'Great engineering partner; brief mid-project schema tweak handled smoothly.'),
        (@Proj9ID,         @Client6ID,     @Freelancer6ID, 5, N'Compact ONNX bundle works offline on Android devices.'),
        (@Proj9ID,         @Freelancer6ID, @Client6ID,     5, N'Helpful agronomy domain guidance throughout labeling.'),
        (@Proj11ID,        @Client8ID,     @Freelancer7ID, 4, N'Accurate bilingual lecture captions with timestamps.'),
        (@Proj11ID,        @Freelancer7ID, @Client8ID,     5, N'Clear milestones and immediate milestone sign-off.');

    -- Disputes (10 rows covering open, investigating, resolved, and closed)
    INSERT INTO dbo.Disputes (ProjectID, RaisedByUserID, Subject, Description, Status, ResolvedAt)
    VALUES
        (@ProjCompletedID,  @Client2ID,     N'Initial dataset label clarification',   N'Resolved label mismatch on batch 2 images before final handoff.',                 N'resolved',      DATEADD(day, -10, SYSUTCDATETIME())),
        (@ProjInProgressID, @Client1ID,     N'Rate-limit configuration mismatch',     N'Staging endpoint lacked burst throttling documented in the sprint brief.',       N'investigating', NULL),
        (@Proj6ID,          @Freelancer4ID, N'Additional post-delivery column export', N'Clarified whether extra compliance summary CSV was part of fixed scope.',        N'closed',        DATEADD(day, -11, SYSUTCDATETIME())),
        (@Proj7ID,          @Client4ID,     N'Handwritten dosage field formatting',   N'Requested ISO numeric unit normalization on legacy prescription scans.',         N'resolved',      DATEADD(day, -9,  SYSUTCDATETIME())),
        (@Proj8ID,          @Client5ID,     N'Staging key rotation delay',            N'QA testing paused 24 hours waiting for updated vector index credentials.',       N'closed',        DATEADD(day, -6,  SYSUTCDATETIME())),
        (@Proj9ID,          @Freelancer6ID, N'Corrupted validation archive checksum', N'Client re-uploaded clean zipped validation leaf dataset cleanly.',                 N'resolved',      DATEADD(day, -18, SYSUTCDATETIME())),
        (@Proj10ID,         @Client7ID,     N'GPU node autoscaling threshold',        N'Pod scale-up triggers above 75% instead of agreed 60% utilization target.',      N'open',          NULL),
        (@Proj11ID,         @Freelancer7ID, N'Audio sample-rate variance',            N'Batch 3 recordings arrived at 8kHz mono requiring upsampling review.',           N'resolved',      DATEADD(day, -4,  SYSUTCDATETIME())),
        (@Proj12ID,         @Client9ID,     N'Missing Colombo district GPS feeds',    N'Inbound telemetry stream paused overnight during municipal sensor update.',       N'open',          NULL),
        (@Proj14ID,         @Client3ID,     N'Scope cancellation refund settlement',  N'Both parties agreed to cancel project and issue full escrow refund.',           N'closed',        DATEADD(day, -11, SYSUTCDATETIME()));

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO

-- Restore local app_user database access when that SQL login exists on the server
IF SUSER_ID(N'app_user') IS NOT NULL
BEGIN
    IF DATABASE_PRINCIPAL_ID(N'app_user') IS NULL
        CREATE USER [app_user] FOR LOGIN [app_user];

    ALTER ROLE [db_datareader] ADD MEMBER [app_user];
    ALTER ROLE [db_datawriter] ADD MEMBER [app_user];
    GRANT EXECUTE ON dbo.fn_UserAverageRating TO [app_user];
    GRANT EXECUTE ON dbo.sp_CreateUserAccount TO [app_user];
    GRANT EXECUTE ON dbo.sp_GetAccountOverview TO [app_user];
END;
GO
