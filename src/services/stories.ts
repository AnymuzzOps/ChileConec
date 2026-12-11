import { stories as samples } from '../data/demo';
import type { Story, StoryAudience } from '../types';

export const storyLifetime = 24 * 60 * 60 * 1000;
export const storyAudiences: Record<StoryAudience, string> = {
  comunidad: 'Comunidad',
  contactos: 'Contactos',
  privada: 'Solo yo',
};

export function seedStories(now: number): Story[] {
  return samples.map(({ person, image, title }) => ({
    id: 'historia-' + person,
    author: person,
    image,
    text: title,
    audience: 'comunidad',
    createdAt: now,
    viewedBy: [],
  }));
}

export function storyIsActive(story: Story, now: number): boolean {
  return story.createdAt <= now && now < story.createdAt + storyLifetime;
}

export interface StoryViewer {
  id: string;
  contacts: readonly string[];
  blocked: readonly string[];
}

export function storyIsVisible(
  story: Story,
  viewer: StoryViewer,
  now: number,
): boolean {
  if (!storyIsActive(story, now) || viewer.blocked.includes(story.author))
    return false;
  return (
    story.author === viewer.id ||
    story.audience === 'comunidad' ||
    (story.audience === 'contactos' && viewer.contacts.includes(story.author))
  );
}

export function replaceAuthorStory(stories: Story[], story: Story): Story[] {
  return [story, ...stories.filter(({ author }) => author !== story.author)];
}

export function markStoryViewed(
  stories: Story[],
  id: string,
  viewer: StoryViewer,
  now: number,
): Story[] {
  const target = stories.find((story) => story.id === id);
  if (
    !target ||
    !storyIsVisible(target, viewer, now) ||
    target.author === viewer.id ||
    target.viewedBy.includes(viewer.id)
  )
    return stories;
  return stories.map((story) =>
    story === target
      ? { ...story, viewedBy: [...story.viewedBy, viewer.id] }
      : story,
  );
}

export function nextStoryExpiry(stories: Story[], now: number) {
  return stories
    .filter((story) => storyIsActive(story, now))
    .reduce(
      (next, story) => Math.min(next, story.createdAt + storyLifetime),
      Infinity,
    );
}
