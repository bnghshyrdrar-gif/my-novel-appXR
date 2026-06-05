/*
  # Personal E-Reader Database Schema

  1. New Tables
    - `novels` - Main novels table with metadata
      - `id` (uuid, primary key)
      - `title` (text) - English title: "Lord of the Mysteries", "Shadow Slave", "Reverend Insanity"
      - `slug` (text, unique) - URL-safe identifier
      - `cover_image` (text) - Base64 encoded cover image
      - `created_at` (timestamp)
    
    - `chapters` - Chapter content storage
      - `id` (uuid, primary key)
      - `novel_id` (uuid, foreign key to novels)
      - `chapter_number` (integer)
      - `title` (text)
      - `content` (text) - Full chapter text content
      - `created_at` (timestamp)
    
    - `reading_progress` - Track which chapters have been read
      - `id` (uuid, primary key)
      - `chapter_id` (uuid, foreign key to chapters)
      - `read_at` (timestamp)
    
    - `bookmarks` - Favorite chapters
      - `id` (uuid, primary key)
      - `chapter_id` (uuid, foreign key to chapters)
      - `bookmarked_at` (timestamp)

  2. Security
    - Enable RLS on all tables (local-only storage, minimal policies)
    - All data is local/personal
*/

CREATE TABLE IF NOT EXISTS novels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  cover_image text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  novel_id uuid NOT NULL REFERENCES novels(id) ON DELETE CASCADE,
  chapter_number integer NOT NULL,
  title text,
  content text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(novel_id, chapter_number)
);

CREATE TABLE IF NOT EXISTS reading_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  read_at timestamptz DEFAULT now(),
  UNIQUE(chapter_id)
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id uuid NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
  bookmarked_at timestamptz DEFAULT now(),
  UNIQUE(chapter_id)
);

ALTER TABLE novels ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to novels" ON novels FOR ALL USING (true);
CREATE POLICY "Allow all access to chapters" ON chapters FOR ALL USING (true);
CREATE POLICY "Allow all access to reading_progress" ON reading_progress FOR ALL USING (true);
CREATE POLICY "Allow all access to bookmarks" ON bookmarks FOR ALL USING (true);

INSERT INTO novels (title, slug) VALUES
  ('Lord of the Mysteries', 'lord-of-the-mysteries'),
  ('Shadow Slave', 'shadow-slave'),
  ('Reverend Insanity', 'reverend-insanity')
ON CONFLICT (slug) DO NOTHING;
