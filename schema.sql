-- WAEC Beast Mode - PostgreSQL Schema
-- From project-details.md

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Subjects table
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL -- e.g., 'Core', 'Elective'
);

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone TEXT UNIQUE NOT NULL,
  name TEXT,
  school TEXT,
  programme TEXT CHECK (programme IN ('WASSCE 2026', 'NovDec 2026', 'WASSCE 2027')),
  -- subjects TEXT[] DEFAULT '{English,Core Maths,Integrated Science,Social Studies}', -- Removed
  streak INT DEFAULT 0,
  last_active DATE,
  paid BOOLEAN DEFAULT false,
  payment_ref TEXT,
  refund_requested BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Join table for users and subjects (many-to-many relationship)
CREATE TABLE user_subjects (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, subject_id)
);

-- Questions table
CREATE TABLE questions (
  id SERIAL PRIMARY KEY,
  -- subject TEXT NOT NULL, -- Removed
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE, -- New foreign key
  year INT NOT NULL,
  question_number TEXT,
  question_text TEXT NOT NULL,
  image_url TEXT,
  options JSONB,
  correct_answer TEXT NOT NULL,
  explanation TEXT NOT NULL,
  difficulty INT CHECK (difficulty BETWEEN 1 AND 5),
  used_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily sets table
CREATE TABLE daily_sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE DEFAULT CURRENT_DATE,
  questions JSONB NOT NULL, -- Recommendation: Change to question_ids INT[] (future improvement)
  answers JSONB DEFAULT '[]',
  score INT DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments table
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  amount DECIMAL(10,2) NOT NULL,
  status TEXT DEFAULT 'pending',
  momo_phone TEXT,
  network TEXT,
  hubtel_ref TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_daily_sets_user_id ON daily_sets(user_id);
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_questions_subject_id ON questions(subject_id);
CREATE INDEX idx_user_subjects_user_id ON user_subjects(user_id);
CREATE INDEX idx_user_subjects_subject_id ON user_subjects(subject_id);

-- Note: The recommendations from project-details.md (e.g., changing daily_sets.questions to an array of IDs)
-- have not been applied in this schema to strictly adhere to the initial spec.
-- They are highly recommended for a production system.