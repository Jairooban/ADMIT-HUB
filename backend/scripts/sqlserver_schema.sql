-- =============================================================================
-- ADMIT HUB - Microsoft SQL Server Relational Database Schema
-- =============================================================================
-- Run this script in SQL Server Management Studio (SSMS) or sqlcmd
-- after creating and selecting the AdmitHubDB database:
--   CREATE DATABASE AdmitHubDB;
--   GO
--   USE AdmitHubDB;
--   GO
-- =============================================================================

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = N'AdmitHubDB')
BEGIN
    CREATE DATABASE AdmitHubDB;
END
GO

USE AdmitHubDB;
GO

-- 1. Users Table
IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Users (
        id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        full_name NVARCHAR(120) NOT NULL,
        email NVARCHAR(255) NOT NULL,
        password_hash NVARCHAR(255) NOT NULL,
        role NVARCHAR(20) NOT NULL CONSTRAINT DF_Users_Role DEFAULT N'student',
        is_active BIT NOT NULL CONSTRAINT DF_Users_IsActive DEFAULT 1,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL CONSTRAINT DF_Users_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_Users_Email UNIQUE (email),
        CONSTRAINT CK_Users_Role CHECK (role IN (N'student', N'admin'))
    );
    CREATE INDEX IX_Users_Role ON dbo.Users (role);
END
GO

-- 2. StudentProfiles Table (One-to-One with Users)
IF OBJECT_ID(N'dbo.StudentProfiles', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StudentProfiles (
        id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        user_id INT NOT NULL,
        gre_score INT NULL,
        toefl_score INT NULL,
        university_rating INT NULL,
        sop FLOAT NULL,
        lor FLOAT NULL,
        cgpa FLOAT NULL,
        research BIT NULL,
        target_degree NVARCHAR(100) NULL,
        preferred_country NVARCHAR(100) NULL,
        bio NVARCHAR(500) NULL,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_StudentProfiles_CreatedAt DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL CONSTRAINT DF_StudentProfiles_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_StudentProfiles_UserId UNIQUE (user_id),
        CONSTRAINT FK_StudentProfiles_Users FOREIGN KEY (user_id) REFERENCES dbo.Users(id) ON DELETE CASCADE,
        CONSTRAINT CK_StudentProfiles_GRE CHECK (gre_score IS NULL OR (gre_score >= 260 AND gre_score <= 340)),
        CONSTRAINT CK_StudentProfiles_TOEFL CHECK (toefl_score IS NULL OR (toefl_score >= 0 AND toefl_score <= 120)),
        CONSTRAINT CK_StudentProfiles_UnivRating CHECK (university_rating IS NULL OR (university_rating >= 1 AND university_rating <= 5)),
        CONSTRAINT CK_StudentProfiles_SOP CHECK (sop IS NULL OR (sop >= 1.0 AND sop <= 5.0)),
        CONSTRAINT CK_StudentProfiles_LOR CHECK (lor IS NULL OR (lor >= 1.0 AND lor <= 5.0)),
        CONSTRAINT CK_StudentProfiles_CGPA CHECK (cgpa IS NULL OR (cgpa >= 0.0 AND cgpa <= 10.0))
    );
END
GO

-- 3. Predictions Table (Many-to-One with Users)
IF OBJECT_ID(N'dbo.Predictions', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Predictions (
        id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        student_id INT NOT NULL,
        gre_score INT NOT NULL,
        toefl_score INT NOT NULL,
        university_rating INT NOT NULL,
        sop FLOAT NOT NULL,
        lor FLOAT NOT NULL,
        cgpa FLOAT NOT NULL,
        research BIT NOT NULL,
        predicted_probability FLOAT NOT NULL,
        chance_category NVARCHAR(50) NOT NULL,
        explanation NVARCHAR(MAX) NOT NULL,
        recommendations_text NVARCHAR(MAX) NOT NULL,
        model_version NVARCHAR(50) NOT NULL,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_Predictions_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_Predictions_Users FOREIGN KEY (student_id) REFERENCES dbo.Users(id) ON DELETE CASCADE,
        CONSTRAINT CK_Predictions_Prob CHECK (predicted_probability >= 0.0 AND predicted_probability <= 1.0)
    );
    CREATE INDEX IX_Predictions_StudentId_CreatedAt ON dbo.Predictions (student_id, created_at DESC);
END
GO

-- 4. Colleges Table
IF OBJECT_ID(N'dbo.Colleges', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Colleges (
        id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        name NVARCHAR(200) NOT NULL,
        location NVARCHAR(150) NOT NULL,
        country NVARCHAR(100) NOT NULL,
        website NVARCHAR(255) NOT NULL,
        description NVARCHAR(MAX) NULL,
        tuition_fee_usd INT NULL,
        tuition_notes NVARCHAR(255) NULL,
        min_gre INT NOT NULL,
        min_toefl INT NOT NULL,
        min_cgpa FLOAT NOT NULL,
        min_university_rating INT NOT NULL CONSTRAINT DF_Colleges_MinUnivRating DEFAULT 3,
        acceptance_rate FLOAT NULL,
        data_source_label NVARCHAR(100) NOT NULL CONSTRAINT DF_Colleges_DataSource DEFAULT N'Sample Dataset (Admin Editable)',
        is_verified BIT NOT NULL CONSTRAINT DF_Colleges_IsVerified DEFAULT 0,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_Colleges_CreatedAt DEFAULT SYSUTCDATETIME(),
        updated_at DATETIME2 NOT NULL CONSTRAINT DF_Colleges_UpdatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_Colleges_Name UNIQUE (name)
    );
    CREATE INDEX IX_Colleges_Country ON dbo.Colleges (country);
END
GO

-- 5. Courses Table (Many-to-One with Colleges)
IF OBJECT_ID(N'dbo.Courses', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Courses (
        id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        college_id INT NOT NULL,
        name NVARCHAR(150) NOT NULL,
        degree_level NVARCHAR(50) NOT NULL CONSTRAINT DF_Courses_DegreeLevel DEFAULT N'MS',
        duration_months INT NOT NULL CONSTRAINT DF_Courses_Duration DEFAULT 24,
        tuition_fee_usd INT NULL,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_Courses_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_Courses_Colleges FOREIGN KEY (college_id) REFERENCES dbo.Colleges(id) ON DELETE CASCADE
    );
    CREATE INDEX IX_Courses_CollegeId ON dbo.Courses (college_id);
END
GO

-- 6. SavedColleges Table (Join table between Users and Colleges)
IF OBJECT_ID(N'dbo.SavedColleges', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.SavedColleges (
        id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        student_id INT NOT NULL,
        college_id INT NOT NULL,
        notes NVARCHAR(500) NULL,
        created_at DATETIME2 NOT NULL CONSTRAINT DF_SavedColleges_CreatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_SavedColleges_Users FOREIGN KEY (student_id) REFERENCES dbo.Users(id) ON DELETE CASCADE,
        CONSTRAINT FK_SavedColleges_Colleges FOREIGN KEY (college_id) REFERENCES dbo.Colleges(id) ON DELETE CASCADE,
        CONSTRAINT UQ_SavedColleges_StudentCollege UNIQUE (student_id, college_id)
    );
    CREATE INDEX IX_SavedColleges_StudentId ON dbo.SavedColleges (student_id);
END
GO
