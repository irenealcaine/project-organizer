-- Migration: Add completed_tasks column
-- Run this if you already created the projects table

ALTER TABLE projects ADD COLUMN completed_tasks INTEGER[] DEFAULT '{}';
