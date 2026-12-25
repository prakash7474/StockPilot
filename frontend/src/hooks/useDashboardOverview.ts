import { useCallback, useEffect, useRef, useState } from 'react';
import type { DashboardOverview } from '@/types';
import { dashboardService } from '@/services/dashboardService';

export type DashboardStatus = 'loading' | 'success' | 'error';

export interface DashboardState {
  status: DashboardStatus;
  data: DashboardOverview | null;
  error: string | null;
}

/**
 * Loads the dashboard overview through the service abstraction.
 * Supports cancellation and manual retry for the error state.
 */
export function useDashboardOverview() {
  const [state, setState] = useState<DashboardState>({
    status: 'loading',
    data: null,
    error: null,
  });
  const requestIdRef = useRef(0);

  const load = useCallback(() => {
    const requestId = ++requestIdRef.current;
    const controller = new AbortController();

    setState((previous) => ({
      status: 'loading',
      data: previous.data,
      error: null,
    }));

    dashboardService
      .getOverview(controller.signal)
      .then((data) => {
        if (requestId !== requestIdRef.current) return;
        setState({ status: 'success', data, error: null });
      })
      .catch((error: unknown) => {
        if (requestId !== requestIdRef.current) return;
        if (error instanceof DOMException && error.name === 'AbortError') return;
        const message =
          error instanceof Error ? error.message : 'The dashboard could not be loaded.';
        setState({ status: 'error', data: null, error: message });
      });

    return () => controller.abort();
  }, []);

  useEffect(() => load(), [load]);

  return { ...state, reload: load };
}
