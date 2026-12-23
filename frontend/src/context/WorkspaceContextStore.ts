
import { createContext } from "react";
import type { Workspace } from "../services/api";

export interface WorkspaceContextType {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  activeWorkspaceId: number | null;
  setActiveWorkspaceId: (id: number) => void;
  refreshWorkspaces: (preferredId?: number) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export const WorkspaceContext =
  createContext<WorkspaceContextType | undefined>(undefined);
