-- Add new role values to the users table
ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'user', 'enseignant', 'etudiant') NOT NULL DEFAULT 'user';
