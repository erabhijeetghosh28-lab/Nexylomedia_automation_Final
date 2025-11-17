-- Seed admin user
-- Password: Test@123 (bcrypt hash)
USE Nexyloautomation;
GO

-- Insert admin user if not exists
IF NOT EXISTS (SELECT 1 FROM dbo.[user] WHERE email = 'owner@nexylomedia.com')
BEGIN
    INSERT INTO dbo.[user] (id, email, password_hash, role, name, is_active)
    VALUES (
        NEWID(),
        'owner@nexylomedia.com',
        '$2b$10$rOzJ8K5qX5qX5qX5qX5qXe5qX5qX5qX5qX5qX5qX5qX5qX5qX5q', -- Placeholder - will be hashed by app
        'admin',
        'Admin User',
        1
    );
    PRINT 'Admin user created';
END
ELSE
BEGIN
    PRINT 'Admin user already exists';
END
GO

