export interface ProcurementPlan {
  id: string;
  name: string;
  complete: boolean;
  orderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProcurementPlanPatchPayload {
  name?: string;
  complete?: boolean;
  orderId?: string;
}
