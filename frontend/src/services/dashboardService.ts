import type { DashboardOverview } from '@/types';
import { getDemoDashboardOverview } from '@/data/dashboard';
import { apiRequest } from './apiClient';

/**
 * Contract for dashboard data. UI components depend on this interface,
 * not on fixtures, so Sprint 2+ can switch to the real API safely.
 */
export interface DashboardService {
  getOverview(signal?: AbortSignal): Promise<DashboardOverview>;
}

/** Default Sprint 1 implementation backed by local demo fixtures. */
export class DemoDashboardService implements DashboardService {
  async getOverview(signal?: AbortSignal): Promise<DashboardOverview> {
    if (signal?.aborted) {
      throw new DOMException('Request aborted', 'AbortError');
    }
    return getDemoDashboardOverview();
  }
}

/**
 * Prepared for the FastAPI backend. It is only selected when
 * VITE_DATA_SOURCE=api is set; the backend endpoint is not built yet.
 */
export class ApiDashboardService implements DashboardService {
  getOverview(signal?: AbortSignal): Promise<DashboardOverview> {
    return apiRequest<DashboardOverview>('/dashboard/overview', { signal });
  }
}

const dataSource = import.meta.env.VITE_DATA_SOURCE as string | undefined;

export const dashboardService: DashboardService =
  dataSource === 'api' ? new ApiDashboardService() : new DemoDashboardService();
