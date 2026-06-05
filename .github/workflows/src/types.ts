export type Theme = 'dark' | 'light';

export type View =
  | { type: 'library' }
  | { type: 'novel'; novelId: string }
  | { type: 'reader'; novelId: string; chapterId: string }
  | { type: 'favorites' }
  | { type: 'editor'; novelId: string; chapterId?: string };

export interface AppState {
  theme: Theme;
}
