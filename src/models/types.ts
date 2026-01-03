export interface User {
  id: number;
  name: string;
}

export interface Plan {
  id: number;
  name: string;
  monthlyQuota: number;
  extraChargePerUnit: number;
}

export interface Subscription {
  id: number;
  userId: number;
  planId: number;
  startDate: string;
  isActive: boolean;
}

export interface UsageRecord {
  id: number;
  userId: number;
  action: string;
  usedUnits: number;
  createdAt: string;
}
