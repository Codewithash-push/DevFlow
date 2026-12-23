
import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
  } from "react";
  
  import { getMyWorkspaces } from "../services/api";
  import { WorkspaceContext } from "./WorkspaceContextStore";
  
  interface WorkspaceProviderProps {
    children: ReactNode;
  }
  
  const STORAGE_KEY = "devflow_active_workspace_id";
  
  export function WorkspaceProvider({
    children,
  }: WorkspaceProviderProps) {
    const [workspaces, setWorkspaces] = useState<
      Awaited<ReturnType<typeof getMyWorkspaces>>["data"]
    >([]);
  
    const [activeWorkspaceId, setActiveWorkspaceIdState] =
      useState<number | null>(null);
  
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
  
    // Select active workspace
    const setActiveWorkspaceId = useCallback((id: number) => {
      setActiveWorkspaceIdState(id);
      sessionStorage.setItem(STORAGE_KEY, String(id));
    }, []);
  
    // Load or refresh workspaces
    const refreshWorkspaces = useCallback(
      async (preferredId?: number) => {
        setLoading(true);
        setError(null);
  
        try {
          const response = await getMyWorkspaces();
          const workspaceList = response.data;
  
          setWorkspaces(workspaceList);
  
          const savedId = Number(
            sessionStorage.getItem(STORAGE_KEY),
          );
  
          const selectedWorkspace = workspaceList.find(
            (workspace) => workspace.id === preferredId,
          );
  
          const savedWorkspace = workspaceList.find(
            (workspace) => workspace.id === savedId,
          );
  
          const nextWorkspace =
            selectedWorkspace ||
            savedWorkspace ||
            workspaceList[0] ||
            null;
  
          if (nextWorkspace) {
            setActiveWorkspaceIdState(nextWorkspace.id);
  
            sessionStorage.setItem(
              STORAGE_KEY,
              String(nextWorkspace.id),
            );
          } else {
            setActiveWorkspaceIdState(null);
            sessionStorage.removeItem(STORAGE_KEY);
          }
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load workspaces.",
          );
        } finally {
          setLoading(false);
        }
      },
      [],
    );
  
    // Initial workspace loading
    useEffect(() => {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void refreshWorkspaces();
    }, [refreshWorkspaces]);
  
    // Currently selected workspace
    const activeWorkspace = useMemo(
      () =>
        workspaces.find(
          (workspace) => workspace.id === activeWorkspaceId,
        ) || null,
      [workspaces, activeWorkspaceId],
    );
  
    // Context value
    const value = useMemo(
      () => ({
        workspaces,
        activeWorkspace,
        activeWorkspaceId,
        setActiveWorkspaceId,
        refreshWorkspaces,
        loading,
        error,
      }),
      [
        workspaces,
        activeWorkspace,
        activeWorkspaceId,
        setActiveWorkspaceId,
        refreshWorkspaces,
        loading,
        error,
      ],
    );
  
    return (
      <WorkspaceContext.Provider value={value}>
        {children}
      </WorkspaceContext.Provider>
    );
  }
  