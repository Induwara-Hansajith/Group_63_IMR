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
VALUES (N'freelancer'), (N'client'), (N'admin'), (N'manager');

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
   Development Seed Data & Default Accounts
   bcrypt (cost 12) hash below corresponds to: TestPass!2026
============================================================================ */
SET NOCOUNT ON;

BEGIN TRY
    BEGIN TRANSACTION;

    DECLARE @DefaultPasswordHash NVARCHAR(255) = N'$2b$12$MvgFQRwSVPWK/osc0f5Ve.J6bfls4fjmxYVJYkOt1o/swsVkUL4Ia';

    DECLARE @RoleFreelancer TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'freelancer');
    DECLARE @RoleClient     TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'client');
    DECLARE @RoleAdmin      TINYINT = (SELECT RoleID FROM dbo.Roles WHERE RoleName = N'admin');

    -- Default Users
    DECLARE @Client1ID BIGINT;
    DECLARE @Client2ID BIGINT;
    DECLARE @Freelancer1ID BIGINT;
    DECLARE @Freelancer2ID BIGINT;
    DECLARE @AdminID BIGINT;

    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus)
    VALUES (@RoleClient, N'client.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client1ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus)
    VALUES (@RoleClient, N'client2.test@example.com', @DefaultPasswordHash, N'active');
    SET @Client2ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus)
    VALUES (@RoleFreelancer, N'freelancer.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer1ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus)
    VALUES (@RoleFreelancer, N'freelancer2.test@example.com', @DefaultPasswordHash, N'active');
    SET @Freelancer2ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Users (RoleID, Email, PasswordHash, AccountStatus)
    VALUES (@RoleAdmin, N'admin.test@example.com', @DefaultPasswordHash, N'active');
    SET @AdminID = SCOPE_IDENTITY();

    -- Profiles
    INSERT INTO dbo.ClientProfiles (UserID, OrganizationName, ContactName, Phone, WebsiteURL, BillingAddress)
    VALUES
        (@Client1ID, N'Nova AI Labs', N'Alex Client', N'+94 77 100 0001', N'https://nova-ai.example.com', N'100 Innovation Way, Colombo 03'),
        (@Client2ID, N'Apex Robotics', N'Sam Client', N'+94 77 100 0002', N'https://apex-robotics.example.com', N'42 Tech Park Road, Colombo 07');

    INSERT INTO dbo.FreelancerProfiles (UserID, DisplayName, Biography, ExperienceYears, HourlyRate, CurrencyCode, AvailabilityStatus, PortfolioURL)
    VALUES
        (@Freelancer1ID, N'Kasun Perera', N'AI engineer focused on RAG systems, LLM fine-tuning, and FastAPI inference services.', 4.5, 45.00, 'USD', N'available', N'https://kasun-ai.example.com'),
        (@Freelancer2ID, N'Nethmi Silva', N'ML and computer vision specialist building OCR pipelines and predictive analytics models.', 3.0, 35.00, 'USD', N'available', N'https://nethmi-ml.example.com');

    -- Skill Categories & AI Skills
    DECLARE @SkillCatML INT, @SkillCatNLP INT, @SkillCatCV INT, @SkillCatMLOps INT;

    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Machine Learning');
    SET @SkillCatML = SCOPE_IDENTITY();

    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Natural Language Processing');
    SET @SkillCatNLP = SCOPE_IDENTITY();

    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'Computer Vision');
    SET @SkillCatCV = SCOPE_IDENTITY();

    INSERT INTO dbo.SkillCategories (CategoryName) VALUES (N'MLOps & Deployment');
    SET @SkillCatMLOps = SCOPE_IDENTITY();

    DECLARE @SkillPyTorch INT, @SkillScikit INT, @SkillRAG INT, @SkillLLM INT, @SkillOpenCV INT, @SkillYOLO INT, @SkillFastAPI INT;

    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatML, N'PyTorch', N'Deep learning model training and inference in PyTorch.');
    SET @SkillPyTorch = SCOPE_IDENTITY();

    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatML, N'Scikit-learn', N'Classical tabular machine learning and evaluation.');
    SET @SkillScikit = SCOPE_IDENTITY();

    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatNLP, N'RAG Pipelines', N'Retrieval-augmented generation with vector search.');
    SET @SkillRAG = SCOPE_IDENTITY();

    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatNLP, N'LLM Fine-Tuning', N'Instruction tuning and evaluation for large language models.');
    SET @SkillLLM = SCOPE_IDENTITY();

    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatCV, N'OpenCV', N'Image preprocessing and document vision workflows.');
    SET @SkillOpenCV = SCOPE_IDENTITY();

    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatCV, N'YOLO Object Detection', N'Real-time defect and object detection models.');
    SET @SkillYOLO = SCOPE_IDENTITY();

    INSERT INTO dbo.AISkills (SkillCategoryID, SkillName, Description) VALUES (@SkillCatMLOps, N'Docker & FastAPI', N'Containerized model serving and REST endpoints.');
    SET @SkillFastAPI = SCOPE_IDENTITY();

    -- Service Categories & AI Services
    DECLARE @SvcCatModels INT, @SvcCatAgents INT, @SvcCatVision INT;

    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Custom Model Development');
    SET @SvcCatModels = SCOPE_IDENTITY();

    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'AI Agents & Chatbots');
    SET @SvcCatAgents = SCOPE_IDENTITY();

    INSERT INTO dbo.ServiceCategories (CategoryName) VALUES (N'Data & Vision Pipelines');
    SET @SvcCatVision = SCOPE_IDENTITY();

    DECLARE @SvcRAGBot INT, @SvcChurn INT, @SvcOCR INT, @SvcDeploy INT;

    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatAgents, N'RAG Chatbot Implementation', N'Build grounded Q&A chatbots over company documents.');
    SET @SvcRAGBot = SCOPE_IDENTITY();

    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatModels, N'Predictive Analytics Model', N'Train and validate classification or forecasting models.');
    SET @SvcChurn = SCOPE_IDENTITY();

    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatVision, N'Document OCR & Extraction', N'Extract structured fields from scanned PDFs and receipts.');
    SET @SvcOCR = SCOPE_IDENTITY();

    INSERT INTO dbo.AIServices (ServiceCategoryID, ServiceName, Description) VALUES (@SvcCatModels, N'Model Deployment & API Wrapping', N'Package ML models into production-ready API containers.');
    SET @SvcDeploy = SCOPE_IDENTITY();

    -- Freelancer Skills & Services
    INSERT INTO dbo.FreelancerSkills (FreelancerID, SkillID, ProficiencyLevel, YearsExperience)
    VALUES
        (@Freelancer1ID, @SkillPyTorch, N'expert', 4.5),
        (@Freelancer1ID, @SkillRAG, N'advanced', 3.0),
        (@Freelancer1ID, @SkillFastAPI, N'advanced', 3.5),
        (@Freelancer2ID, @SkillOpenCV, N'advanced', 3.0),
        (@Freelancer2ID, @SkillYOLO, N'intermediate', 2.0),
        (@Freelancer2ID, @SkillScikit, N'expert', 3.0);

    INSERT INTO dbo.FreelancerServices (FreelancerID, ServiceID, StartingPrice, CurrencyCode)
    VALUES
        (@Freelancer1ID, @SvcRAGBot, 800.00, 'USD'),
        (@Freelancer1ID, @SvcDeploy, 500.00, 'USD'),
        (@Freelancer2ID, @SvcOCR, 650.00, 'USD'),
        (@Freelancer2ID, @SvcChurn, 700.00, 'USD');

    -- Projects (Projects 1-3 are open with 0 proposals so API proposal tests work immediately)
    DECLARE @ProjAcceptID BIGINT, @ProjWithdrawID BIGINT, @ProjRejectID BIGINT, @ProjInProgressID BIGINT, @ProjCompletedID BIGINT;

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

    -- Project Requirements
    INSERT INTO dbo.ProjectRequirements (ProjectID, RequirementType, RequirementText, IsMandatory)
    VALUES
        (@ProjAcceptID, N'functional', N'Answer user questions using uploaded PDF manuals with source citations.', 1),
        (@ProjAcceptID, N'technical', N'Expose a REST endpoint built with FastAPI and Docker.', 1),
        (@ProjWithdrawID, N'deliverable', N'Output JSON schema containing invoice date, vendor, and total.', 1),
        (@ProjRejectID, N'technical', N'Achieve at least 0.85 ROC-AUC on validation split.', 1),
        (@ProjInProgressID, N'deliverable', N'Provide Docker Compose setup and evaluation report.', 1),
        (@ProjCompletedID, N'constraint', N'Inference latency must stay under 150ms per frame.', 1);

    -- Project Required Skills & Services
    INSERT INTO dbo.ProjectRequiredSkills (ProjectID, SkillID)
    VALUES
        (@ProjAcceptID, @SkillRAG),
        (@ProjAcceptID, @SkillFastAPI),
        (@ProjWithdrawID, @SkillOpenCV),
        (@ProjRejectID, @SkillScikit),
        (@ProjInProgressID, @SkillLLM),
        (@ProjInProgressID, @SkillFastAPI),
        (@ProjCompletedID, @SkillYOLO),
        (@ProjCompletedID, @SkillPyTorch);

    INSERT INTO dbo.ProjectRequiredServices (ProjectID, ServiceID)
    VALUES
        (@ProjAcceptID, @SvcRAGBot),
        (@ProjWithdrawID, @SvcOCR),
        (@ProjRejectID, @SvcChurn),
        (@ProjInProgressID, @SvcDeploy),
        (@ProjCompletedID, @SvcOCR);

    -- Proposals (seeded for in-progress and completed projects only)
    DECLARE @PropAccepted1ID BIGINT, @PropAccepted2ID BIGINT;

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@ProjInProgressID, @Freelancer1ID, N'I can build and containerize the helpdesk LLM triage API within 3 weeks.', 1500.00, 'USD', 21, N'accepted');
    SET @PropAccepted1ID = SCOPE_IDENTITY();

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@ProjInProgressID, @Freelancer2ID, N'I can deliver a lightweight classifier and FastAPI wrapper in 25 days.', 1650.00, 'USD', 25, N'rejected');

    INSERT INTO dbo.Proposals (ProjectID, FreelancerID, CoverLetter, ProposedAmount, CurrencyCode, EstimatedDays, Status)
    VALUES (@ProjCompletedID, @Freelancer2ID, N'I have prior experience training YOLO defect detection models for logistics.', 1800.00, 'USD', 18, N'accepted');
    SET @PropAccepted2ID = SCOPE_IDENTITY();

    -- Project Assignments (requires accepted proposals via trigger)
    DECLARE @AssignInProgressID BIGINT, @AssignCompletedID BIGINT;

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@ProjInProgressID, @Freelancer1ID, @PropAccepted1ID, DATEADD(day, -4, SYSUTCDATETIME()), DATEADD(day, -3, SYSUTCDATETIME()), NULL, N'in_progress');
    SET @AssignInProgressID = SCOPE_IDENTITY();

    INSERT INTO dbo.ProjectAssignments (ProjectID, FreelancerID, ProposalID, AssignedAt, StartedAt, CompletedAt, Status)
    VALUES (@ProjCompletedID, @Freelancer2ID, @PropAccepted2ID, DATEADD(day, -25, SYSUTCDATETIME()), DATEADD(day, -24, SYSUTCDATETIME()), DATEADD(day, -6, SYSUTCDATETIME()), N'completed');
    SET @AssignCompletedID = SCOPE_IDENTITY();

    -- Payments
    INSERT INTO dbo.Payments (AssignmentID, Amount, CurrencyCode, PaymentStatus, PaymentMethod, TransactionRef, PaidAt)
    VALUES
        (@AssignInProgressID, 750.00, 'USD', N'pending', N'card', N'TXN-TEST-1001', NULL),
        (@AssignCompletedID, 1800.00, 'USD', N'paid', N'bank_transfer', N'TXN-TEST-1002', DATEADD(day, -5, SYSUTCDATETIME()));

    -- Reviews
    INSERT INTO dbo.Reviews (ProjectID, ReviewerID, RevieweeID, Rating, Comment)
    VALUES
        (@ProjCompletedID, @Client2ID, @Freelancer2ID, 5, N'Accurate vision model delivered on schedule.'),
        (@ProjCompletedID, @Freelancer2ID, @Client2ID, 5, N'Clear dataset specifications and prompt payment.');

    -- Disputes
    INSERT INTO dbo.Disputes (ProjectID, RaisedByUserID, Subject, Description, Status, ResolvedAt)
    VALUES
        (@ProjCompletedID, @Client2ID, N'Initial dataset label clarification', N'Resolved label mismatch on batch 2 images before final handoff.', N'resolved', DATEADD(day, -10, SYSUTCDATETIME()));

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
