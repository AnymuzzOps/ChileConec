export type Stream = 'gente' | 'fotogenicos' | 'copucha';
export type Scope = 'Todo Chile' | 'Mi región' | 'Mi comuna' | 'Siguiendo';
export interface Person {
  id: string;
  name: string;
  handle: string;
  region: string;
  commune: string;
  bio: string;
  avatar?: string;
  online?: boolean;
}
export interface Comment {
  id: string;
  author: string;
  text: string;
}
export interface Post {
  id: string;
  author: string;
  stream: Stream;
  region: string;
  commune: string;
  text: string;
  image?: string;
  alt?: string;
  reel?: boolean;
  time: string;
  likes: number;
  comments: Comment[];
  shares: number;
  original?: string;
}
export interface Chat {
  id: string;
  name: string;
  members: string[];
  avatar?: string;
  group?: boolean;
  messages: {
    id: string;
    from: string;
    text: string;
    time: string;
    attachment?: boolean;
    storyId?: string;
  }[];
}

export type StoryAudience = 'comunidad' | 'contactos' | 'privada';

export interface Story {
  id: string;
  author: string;
  text: string;
  image?: string;
  audience: StoryAudience;
  createdAt: number;
  viewedBy: string[];
}
