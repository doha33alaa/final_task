import { RequestStatus } from '../types/request-status.type';

export interface WasteRequest {
  id: number;
  userId: number;
  collectorId?: number;

  wasteType: string;

  requestedQuantity: number;
  actualQuantity?: number;

  pickupAddress: string;
  preferredDate: string;
  notes?: string;

  status: RequestStatus;

  points: number;

  createdAt: string;
}