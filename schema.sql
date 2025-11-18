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
  role TEXT DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  push_token TEXT,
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

-- User seen questions table (for tracking which questions a user has encountered)
CREATE TABLE user_seen_questions (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  question_id INT REFERENCES questions(id) ON DELETE CASCADE,
  seen_at TIMESTAMPTZ DEFAULT NOW(), -- When the question was first presented in a daily set
  answered_at TIMESTAMPTZ, -- When the user submitted an answer for this question (nullable)
  PRIMARY KEY (user_id, question_id)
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
CREATE INDEX idx_user_seen_questions_user_id ON user_seen_questions(user_id);
CREATE INDEX idx_user_seen_questions_question_id ON user_seen_questions(question_id);

-- Function to handle streak logic
CREATE OR REPLACE FUNCTION increment_streak(user_id_param UUID)
RETURNS void AS $$
DECLARE
  last_active_date DATE;
  today_date DATE := CURRENT_DATE;
BEGIN
  -- Get the last active date for the user
  SELECT last_active INTO last_active_date FROM users WHERE id = user_id_param;

  -- If the user has never been active or last active is not today
  IF last_active_date IS NULL OR last_active_date != today_date THEN
    
    -- If last active was yesterday, increment streak. Otherwise, reset to 1.
    IF last_active_date = today_date - INTERVAL '1 day' THEN
      UPDATE users
      SET 
        streak = streak + 1,
        last_active = today_date
      WHERE id = user_id_param;
    ELSE
      UPDATE users
      SET 
        streak = 1,
        last_active = today_date
      WHERE id = user_id_param;
    END IF;
    
  END IF;
END;
$$ LANGUAGE plpgsql;


-- Note: The recommendations from project-details.md (e.g., changing daily_sets.questions to an array of IDs)
-- have not been applied in this schema to strictly adhere to the initial spec.
-- They are highly recommended for a production system.