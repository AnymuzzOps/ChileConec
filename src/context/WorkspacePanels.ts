import { createContext, useContext } from 'react';
import type { ActivePlatform } from '../config/brand';

export type WorkspacePanel =
  | { kind: 'welcome'; platform: ActivePlatform }
  | { kind: 'chat'; conversation?: string }
  | { kind: 'stories'; story?: string; publish?: boolean };

export const WorkspacePanels = createContext<(panel: WorkspacePanel) => void>(
  () => {},
);

export function useOpenPanel() {
  return useContext(WorkspacePanels);
}
