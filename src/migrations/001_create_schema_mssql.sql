-- NEXYLO Database Schema for MSSQL
-- Run this migration to create all tables
-- Note: Database should already be selected by the migration runner

-- Drop existing tables if they exist (for dev/testing)
IF OBJECT_ID('dbo.lead_activity', 'U') IS NOT NULL DROP TABLE dbo.lead_activity;
IF OBJECT_ID('dbo.lead', 'U') IS NOT NULL DROP TABLE dbo.lead;
IF OBJECT_ID('dbo.ads_campaign', 'U') IS NOT NULL DROP TABLE dbo.ads_campaign;
IF OBJECT_ID('dbo.landing_page', 'U') IS NOT NULL DROP TABLE dbo.landing_page;
IF OBJECT_ID('dbo.client', 'U') IS NOT NULL DROP TABLE dbo.client;
IF OBJECT_ID('dbo.[user]', 'U') IS NOT NULL DROP TABLE dbo.[user];
IF OBJECT_ID('dbo.sequence_run', 'U') IS NOT NULL DROP TABLE dbo.sequence_run;
GO

-- User table (for auth - admin, client, ops)
CREATE TABLE dbo.[user] (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    email NVARCHAR(255) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    role NVARCHAR(50) NOT NULL CHECK (role IN ('admin', 'client', 'ops')),
    name NVARCHAR(255),
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    last_login_at DATETIME2,
    is_active BIT DEFAULT 1
);
GO

-- Client table (vendors/partners)
CREATE TABLE dbo.client (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(255) NOT NULL,
    contact_email NVARCHAR(255),
    contact_phone NVARCHAR(50),
    cities NVARCHAR(MAX), -- JSON array of cities
    min_budget BIGINT,
    auto_assign_allowed BIT DEFAULT 0,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    is_active BIT DEFAULT 1
);
GO

-- Landing page table
CREATE TABLE dbo.landing_page (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    title NVARCHAR(255) NOT NULL,
    seo_slug NVARCHAR(255) NOT NULL,
    city NVARCHAR(100),
    template NVARCHAR(MAX), -- JSON template structure
    min_budget BIGINT,
    enforce_min_budget BIT DEFAULT 0,
    published BIT DEFAULT 0,
    url NVARCHAR(500),
    leads_count INT DEFAULT 0,
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- Lead table
CREATE TABLE dbo.lead (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    landing_page_id UNIQUEIDENTIFIER REFERENCES dbo.landing_page(id),
    name NVARCHAR(255) NOT NULL,
    phone NVARCHAR(50) NOT NULL,
    email NVARCHAR(255),
    city NVARCHAR(100),
    property_type NVARCHAR(100),
    budget BIGINT,
    requirement NVARCHAR(MAX),
    source NVARCHAR(100) DEFAULT 'landing_page',
    phone_verified BIT DEFAULT 0,
    wa_verified BIT DEFAULT 0,
    ai_summary NVARCHAR(MAX),
    ai_pain_points NVARCHAR(MAX), -- JSON array
    ai_recommendations NVARCHAR(MAX), -- JSON array
    opportunity_score INT,
    budget_score INT,
    digital_maturity_score INT,
    requirement_quality INT,
    score INT,
    fit NVARCHAR(50) CHECK (fit IN ('High', 'Medium', 'Low')),
    stage NVARCHAR(50) DEFAULT 'Discovery' CHECK (stage IN ('Discovery', 'Verified', 'Assigned', 'Won', 'Lost', 'Disputed')),
    assigned_client_id UNIQUEIDENTIFIER REFERENCES dbo.client(id),
    virtual_call_recording_url NVARCHAR(500),
    internal_notes NVARCHAR(MAX),
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- Lead activity log
CREATE TABLE dbo.lead_activity (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    lead_id UNIQUEIDENTIFIER NOT NULL REFERENCES dbo.lead(id) ON DELETE CASCADE,
    action NVARCHAR(100) NOT NULL,
    details NVARCHAR(MAX), -- JSON
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    created_by UNIQUEIDENTIFIER REFERENCES dbo.[user](id)
);
GO

-- Ads campaign table
CREATE TABLE dbo.ads_campaign (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    platform NVARCHAR(100) NOT NULL, -- 'google', 'meta', etc.
    name NVARCHAR(255) NOT NULL,
    city NVARCHAR(100),
    landing_page_id UNIQUEIDENTIFIER REFERENCES dbo.landing_page(id),
    budget_daily DECIMAL(18,2),
    creatives NVARCHAR(MAX), -- JSON
    status NVARCHAR(50) DEFAULT 'draft',
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    updated_at DATETIME2 DEFAULT SYSUTCDATETIME()
);
GO

-- Sequence run table (for market research)
CREATE TABLE dbo.sequence_run (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    city NVARCHAR(100) NOT NULL,
    property_types NVARCHAR(MAX), -- JSON array
    results NVARCHAR(MAX), -- JSON results
    status NVARCHAR(50) DEFAULT 'pending',
    created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
    completed_at DATETIME2
);
GO

-- Indexes
CREATE INDEX IDX_lead_phone ON dbo.lead(phone);
CREATE INDEX IDX_lead_created_at ON dbo.lead(created_at);
CREATE INDEX IDX_landing_page_city ON dbo.landing_page(city);
CREATE INDEX IDX_lead_stage ON dbo.lead(stage);
CREATE INDEX IDX_lead_assigned_client ON dbo.lead(assigned_client_id);
CREATE INDEX IDX_lead_activity_lead_id ON dbo.lead_activity(lead_id);
GO

PRINT 'Schema created successfully';
GO

