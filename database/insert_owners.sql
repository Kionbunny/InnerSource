-- Batch insert for project_owners table
-- Assumes all owner_id values are emails, and user_id is looked up from users table by email
-- If multiple owner_ids, each is inserted separately

INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 13548, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'deepakkumar.ranjan@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 388076746, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 9457, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 725574347, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 725166947, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 699790518, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 647884155, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 11866, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 11870, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 11867, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 11852, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 11851, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 11850, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 13740, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'subhag.sharan@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 13971, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'vishal.rajaput@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14030, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'brindha.m@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14094, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'vishal.rajaput@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14094, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'swapna.b@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14094, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'atul.sing@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14495, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'subhag.sharan@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 13908, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'ankur.chandra@hcl.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 13908, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'raminder.kaur@hcl.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 13908, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'gaurav.pratap@hcl.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 8788, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 8789, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'jason.gary@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14786, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'nandishku@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14911, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'srinivas.sesham@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14910, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'srinivas.sesham@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14964, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'keertana.s@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14964, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'vijaylaxmi.ummarji@hcl-software.com';
INSERT INTO [dbo].[project_owners] ([project_id], [user_id])
SELECT 14965, u.[user_id] FROM [dbo].[users] u WHERE u.[email] = 'vishal.rajaput@hcl-software.com';
