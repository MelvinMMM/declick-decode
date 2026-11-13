ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(16) NOT NULL DEFAULT 'student';

DO $$
BEGIN
    ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'student'));
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;
