-- Seed sample clients
USE Nexyloautomation;
GO

-- Insert Kiara Interiors client
IF NOT EXISTS (SELECT 1 FROM dbo.client WHERE name = 'Kiara Interiors')
BEGIN
    INSERT INTO dbo.client (id, name, contact_email, contact_phone, cities, min_budget, auto_assign_allowed, is_active)
    VALUES (
        NEWID(),
        'Kiara Interiors',
        'contact@kiarainteriors.com',
        '+91-9876543210',
        '["Noida", "Delhi", "Gurgaon"]',
        3500000,
        1,
        1
    );
    PRINT 'Kiara Interiors client created';
END
ELSE
BEGIN
    PRINT 'Kiara Interiors client already exists';
END
GO

