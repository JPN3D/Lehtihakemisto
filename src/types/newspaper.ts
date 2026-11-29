export type NewspaperCategory =
  | 'National'
  | 'Regional'
  | 'Business & Tech'
  | 'Culture'
  | 'International';

export type TabView = 'all' | 'favorites' | 'recent';

export type SortMode = 'alpha' | 'custom' | 'visits' | 'recent';

export type ViewLayout = 'list' | 'grid';

export interface NewspaperLink {
  id: string;
  name: string;
  url: string;
  category: NewspaperCategory;
  isFavorite: boolean;
  visitCount: number;
  lastVisitedAt: number | null;
  createdAt: number;
  notes?: string;
}

export interface NewspaperDraft {
  name: string;
  url: string;
  category: NewspaperCategory;
  isFavorite: boolean;
  notes?: string;
}
