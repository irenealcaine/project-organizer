-- Project Organizer Database Schema for Supabase

-- Create custom enum for categories
CREATE TYPE project_category AS ENUM (
  'portfolio',
  'published',
  'ai',
  'in_progress',
  'ideas',
  'abandoned'
);

-- Projects table
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  repo_url TEXT NOT NULL,
  description TEXT NOT NULL,
  pending_tasks TEXT[] DEFAULT '{}',
  completed_tasks INTEGER[] DEFAULT '{}',
  category project_category DEFAULT 'ideas',
  env_example TEXT,
  web_screenshot TEXT,
  mobile_screenshot TEXT,
  url TEXT,
  technologies TEXT[] DEFAULT '{}',
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT projects_slug_unique UNIQUE (slug)
);

-- Enable Row Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);

-- Storage bucket for screenshots
INSERT INTO storage.buckets (id, name, public)
VALUES ('screenshots', 'screenshots', true);

-- Storage policies
CREATE POLICY "Authenticated users can upload screenshots"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'screenshots');

CREATE POLICY "Anyone can view screenshots"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'screenshots');

CREATE POLICY "Users can update their own screenshots"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'screenshots' AND auth.uid() = owner);

CREATE POLICY "Users can delete their own screenshots"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'screenshots' AND auth.uid() = owner);

-- Index for faster queries
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_category ON projects(category);
CREATE INDEX idx_projects_slug ON projects(slug);
