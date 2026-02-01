import { apiRequest } from './client';
import type { ProcurementPlan, ProcurementPlanPatchPayload } from '../types/procurement';
import type { PaginatedResponse } from '../types/common';

export async function getProcurementPlans(page = 0, size = 10): Promise<PaginatedResponse<ProcurementPlan>> {
  return apiRequest<PaginatedResponse<ProcurementPlan>>(`/api/v1/procurement_plans?page=${page}&size=${size}`);
}

export async function getProcurementPlan(id: string): Promise<ProcurementPlan> {
  return apiRequest<ProcurementPlan>(`/api/v1/procurement_plans/${id}`);
}

export async function patchProcurementPlan(id: string, data: ProcurementPlanPatchPayload): Promise<ProcurementPlan> {
  return apiRequest<ProcurementPlan>(`/api/v1/procurement_plans/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}
