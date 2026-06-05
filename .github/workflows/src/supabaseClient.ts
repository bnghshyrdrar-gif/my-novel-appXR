import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Novel {
  id: string;
  title: string;
  slug: string;
  cover_image: string | null;
  created_at: string;
}

export interface Chapter {
  id: string;
  novel_id: string;
  chapter_number: number;
  title: string | null;
  content: string | null;
  created_at: string;
}

export interface ReadingProgress {
  id: string;
  chapter_id: string;
  read_at: string;
}

export interface Bookmark {
  id: string;
  chapter_id: string;
  bookmarked_at: string;
}

export async function getNovels(): Promise<Novel[]> {
  const { data, error } = await supabase
    .from('novels')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching novels:', error);
    return [];
  }
  return data || [];
}

export async function getNovelById(id: string): Promise<Novel | null> {
  const { data, error } = await supabase
    .from('novels')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching novel:', error);
    return null;
  }
  return data;
}

export async function getChapters(novelId: string): Promise<Chapter[]> {
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('novel_id', novelId)
    .order('chapter_number', { ascending: true });

  if (error) {
    console.error('Error fetching chapters:', error);
    return [];
  }
  return data || [];
}

export async function getChapterById(id: string): Promise<Chapter | null> {
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching chapter:', error);
    return null;
  }
  return data;
}

export async function saveChapter(
  novelId: string,
  chapterNumber: number,
  title: string,
  content: string
): Promise<Chapter | null> {
  const { data, error } = await supabase
    .from('chapters')
    .upsert({
      novel_id: novelId,
      chapter_number: chapterNumber,
      title,
      content,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error saving chapter:', error);
    return null;
  }
  return data;
}

export async function markChapterAsRead(chapterId: string): Promise<boolean> {
  const { error } = await supabase
    .from('reading_progress')
    .upsert({
      chapter_id: chapterId,
    });

  if (error) {
    console.error('Error marking chapter as read:', error);
    return false;
  }
  return true;
}

export async function getReadChapters(novelId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('reading_progress')
    .select('chapters!inner(id)')
    .eq('chapters.novel_id', novelId);

  if (error) {
    console.error('Error fetching read chapters:', error);
    return [];
  }

  return data?.map(item => (item as any).chapters?.id).filter(Boolean) || [];
}

export async function toggleBookmark(chapterId: string): Promise<boolean> {
  const { data: existing } = await supabase
    .from('bookmarks')
    .select('id')
    .eq('chapter_id', chapterId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('chapter_id', chapterId);

    if (error) {
      console.error('Error removing bookmark:', error);
      return false;
    }
    return false;
  } else {
    const { error } = await supabase
      .from('bookmarks')
      .insert({ chapter_id: chapterId });

    if (error) {
      console.error('Error adding bookmark:', error);
      return false;
    }
    return true;
  }
}

export async function getBookmarks(novelId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('bookmarks')
    .select('chapters!inner(id)')
    .eq('chapters.novel_id', novelId);

  if (error) {
    console.error('Error fetching bookmarks:', error);
    return [];
  }

  return data?.map(item => (item as any).chapters?.id).filter(Boolean) || [];
}

export async function updateNovelCover(novelId: string, coverImage: string): Promise<boolean> {
  const { error } = await supabase
    .from('novels')
    .update({ cover_image: coverImage })
    .eq('id', novelId);

  if (error) {
    console.error('Error updating cover:', error);
    return false;
  }
  return true;
}
