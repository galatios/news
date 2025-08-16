export interface Article {
  title: string;
  publisher: string;
  link: string;
  thumbnailUrl: string;
}

export interface ActionState {
  summary?: string;
  articles?: Article[];
  timestamp?: string;
  error?: string;
  input?: string;
}
