-- =============================
-- Table: projects
-- Stores metadata for all projects onboarded to the portal
-- =============================
CREATE TABLE [dbo].[projects] (
    [project_id]         BIGINT         IDENTITY (1, 1) NOT NULL, -- Unique project identifier
    [title]              NVARCHAR (200) NOT NULL,                -- Project title
    [about]              NVARCHAR (MAX) NULL,                    -- Project description
    [stars_count]        INT            DEFAULT ((0)) NULL,      -- GitHub stars
    [fork_count]         INT            DEFAULT ((0)) NULL,      -- GitHub forks
    [commit_count]       INT            DEFAULT ((0)) NULL,      -- Total commits
    [open_issues_count]  INT            DEFAULT ((0)) NULL,      -- Open issues
    [open_pull_requests] INT            DEFAULT ((0)) NULL,      -- Open PRs
    [subscriber_count]   INT            DEFAULT ((0)) NULL,      -- Watchers/subscribers
    [repo_url]           NVARCHAR (255) NULL,                    -- Repository URL
    [doc_url]            NVARCHAR (500) NULL,                    -- Documentation URL
    [project_logo_url]   NVARCHAR (500) NULL,                    -- Logo image URL
    [default_branch]     NVARCHAR (100) NULL,                    -- Default branch name
    [tech_stack]         NVARCHAR (255) NULL,                    -- Technology stack
    [source_host]        NVARCHAR (100) NULL,                    -- Source host (e.g., GitHub)
    [last_updated_at]    DATETIME2 (7)  NULL,                    -- Last update timestamp
    [created_at]         DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Creation timestamp
    [updated_at]         DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Last update timestamp
    PRIMARY KEY CLUSTERED ([project_id] ASC)
);
GO
-- Full-text index for fast search on title/about
CREATE FULLTEXT INDEX ON [dbo].[projects]
    ([title] LANGUAGE 1033, [about] LANGUAGE 1033)
    KEY INDEX [UX_projects_project_id]
    ON [ftCatalog];
GO
-- Indexes for project popularity and fast lookup
CREATE NONCLUSTERED INDEX [IX_projects_popularity]
    ON [dbo].[projects]([stars_count] DESC, [fork_count] DESC, [commit_count] DESC, [last_updated_at] DESC);
GO
CREATE NONCLUSTERED INDEX [IX_projects_title]
    ON [dbo].[projects]([title] ASC);
GO
CREATE UNIQUE NONCLUSTERED INDEX [UX_projects_project_id]
    ON [dbo].[projects]([project_id] ASC);
------------------------------------------------------------
-- =============================
-- Table: project_access_requests
-- Tracks user requests to access or contribute to projects
-- =============================
CREATE TABLE [dbo].[project_access_requests] (
    [request_id]   INT            IDENTITY (1, 1) NOT NULL, -- Unique request identifier
    [project_id]   BIGINT         NOT NULL,                 -- FK to projects
    [user_id]      INT            NOT NULL,                 -- FK to users
    [request_type] NVARCHAR (50)  NOT NULL,                 -- 'contribute' or 'use'
    [status]       NVARCHAR (50)  DEFAULT ('pending') NULL, -- Request status
    [requested_on] DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Request timestamp
    [resolved_on]  DATETIME2 (7)  NULL,                     -- Resolution timestamp
    [remarks]      NVARCHAR (500) NULL,                     -- Admin remarks
    [created_at]   DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Creation timestamp
    [updated_at]   DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Last update timestamp
    PRIMARY KEY CLUSTERED ([request_id] ASC),
    CHECK ([request_type]='contribute' OR [request_type]='use'),
    CHECK ([status]='rejected' OR [status]='approved' OR [status]='pending'),
    FOREIGN KEY ([project_id]) REFERENCES [dbo].[projects] ([project_id]) ON DELETE CASCADE,
    FOREIGN KEY ([user_id]) REFERENCES [dbo].[users] ([user_id]) ON DELETE CASCADE
);
GO
------------------------------------------------------------
-- =============================
-- Table: project_contributors
-- Maps users to projects they contribute to
-- =============================
CREATE TABLE [dbo].[project_contributors] (
    [contributor_id]    INT            IDENTITY (1, 1) NOT NULL, -- Unique contributor record
    [project_id]        BIGINT         NOT NULL,                 -- FK to projects
    [user_id]           INT            NOT NULL,                 -- FK to users
    [contribution_role] NVARCHAR (100) NULL,                     -- Role (e.g., maintainer)
    [commit_count]      INT            DEFAULT ((0)) NULL,       -- Number of commits
    [last_commit_date]  DATETIME2 (7)  NULL,                     -- Last commit timestamp
    [active_status]     BIT            DEFAULT ((1)) NULL,       -- 1=active, 0=inactive
    [created_at]        DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Creation timestamp
    [updated_at]        DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Last update timestamp
    PRIMARY KEY CLUSTERED ([contributor_id] ASC),
    FOREIGN KEY ([project_id]) REFERENCES [dbo].[projects] ([project_id]) ON DELETE CASCADE,
    FOREIGN KEY ([user_id]) REFERENCES [dbo].[users] ([user_id]) ON DELETE CASCADE
);
GO
-- Index for fast lookup of contributors by project/user
CREATE NONCLUSTERED INDEX [IX_contributors_project_user]
    ON [dbo].[project_contributors]([project_id] ASC, [user_id] ASC);
------------------------------------------------------------
-- =============================
-- Table: project_onboard_requests
-- Stores requests to onboard new projects to the portal
-- =============================
CREATE TABLE [dbo].[project_onboard_requests] (
    [onboard_request_id]     INT            IDENTITY (1, 1) NOT NULL, -- Unique onboard request
    [requested_by_user_id]   INT            NOT NULL,                 -- FK to users (requester)
    [reviewed_by_admin_id]   INT            NULL,                     -- FK to users (admin)
    [project_title]          NVARCHAR (200) NOT NULL,                 -- Proposed project title
    [project_source_host]    NVARCHAR (100) NOT NULL,                 -- Source host (e.g., GitHub)
    [project_repo_url]       NVARCHAR (500) NOT NULL,                 -- Repository URL
    [project_default_branch] NVARCHAR (100) NULL,                     -- Default branch
    [about]                  NVARCHAR (MAX) NULL,                     -- Project description
    [project_logo_url]       NVARCHAR (500) NULL,                     -- Logo image URL
    [tech_stack]             NVARCHAR (255) NULL,                     -- Technology stack
    [doc_url]                NVARCHAR (500) NULL,                     -- Documentation URL
    [owner_git_ids]          NVARCHAR (500) NULL,                     -- Owner GitHub IDs
    [project_tags]           NVARCHAR (500) NULL,                     -- Project tags
    [status]                 NVARCHAR (50)  DEFAULT ('pending') NULL, -- Request status
    [submitted_on]           DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Submission timestamp
    [reviewed_on]            DATETIME2 (7)  NULL,                     -- Review timestamp
    [admin_remarks]          NVARCHAR (500) NULL,                     -- Admin remarks
    [created_at]             DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Creation timestamp
    [updated_at]             DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Last update timestamp
    PRIMARY KEY CLUSTERED ([onboard_request_id] ASC),
    CHECK ([status]='rejected' OR [status]='approved' OR [status]='pending'),
    FOREIGN KEY ([requested_by_user_id]) REFERENCES [dbo].[users] ([user_id]) ON DELETE CASCADE,
    FOREIGN KEY ([reviewed_by_admin_id]) REFERENCES [dbo].[users] ([user_id])
);
------------------------------------------------------------
-- =============================
-- Table: project_owners
-- Maps users to projects they own
-- =============================
CREATE TABLE [dbo].[project_owners] (
    [owner_id]    INT           IDENTITY (1, 1) NOT NULL, -- Unique owner record
    [project_id]  BIGINT        NOT NULL,                 -- FK to projects
    [user_id]     INT           NOT NULL,                 -- FK to users
    [assigned_on] DATETIME2 (7) DEFAULT (sysutcdatetime()) NULL, -- Assignment timestamp
    PRIMARY KEY CLUSTERED ([owner_id] ASC),
    FOREIGN KEY ([project_id]) REFERENCES [dbo].[projects] ([project_id]) ON DELETE CASCADE,
    FOREIGN KEY ([user_id]) REFERENCES [dbo].[users] ([user_id]) ON DELETE CASCADE
);
------------------------------------------------------------
-- =============================
-- Table: project_views
-- Tracks user views of project pages
-- =============================
CREATE TABLE [dbo].[project_views] (
    [view_id]    INT           IDENTITY (1, 1) NOT NULL, -- Unique view record
    [project_id] BIGINT        NOT NULL,                 -- FK to projects
    [user_id]    INT           NULL,                     -- FK to users (nullable for anonymous)
    [viewed_on]  DATETIME2 (7) DEFAULT (sysutcdatetime()) NULL, -- View timestamp
    PRIMARY KEY CLUSTERED ([view_id] ASC),
    FOREIGN KEY ([project_id]) REFERENCES [dbo].[projects] ([project_id]) ON DELETE CASCADE,
    FOREIGN KEY ([user_id]) REFERENCES [dbo].[users] ([user_id]) ON DELETE CASCADE
);
------------------------------------------------------------
-- =============================
-- Table: users
-- Stores user information for portal access
-- =============================
CREATE TABLE [dbo].[users] (
    [user_id]      INT            IDENTITY (1, 1) NOT NULL, -- Unique user identifier
    [name]         NVARCHAR (150) NOT NULL,                 -- User's full name
    [email]        NVARCHAR (255) NOT NULL,                 -- User's email (unique)
    [role]         NVARCHAR (50)  DEFAULT ('user') NOT NULL,-- 'user' or 'admin'
    [git_username] NVARCHAR (100) NULL,                     -- GitHub username
    [created_at]   DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Creation timestamp
    [updated_at]   DATETIME2 (7)  DEFAULT (sysutcdatetime()) NULL, -- Last update timestamp
    PRIMARY KEY CLUSTERED ([user_id] ASC),
    CHECK ([role]='user' OR [role]='admin'),
    UNIQUE NONCLUSTERED ([email] ASC)
);
------------------------------------------------------------