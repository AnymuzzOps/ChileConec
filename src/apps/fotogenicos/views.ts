export const photoViews = ['grid', 'feed', 'reels'] as const;
export type PhotoView = (typeof photoViews)[number];

export function photoView(value: string | null): PhotoView {
  return photoViews.find((view) => view === value) ?? 'grid';
}
