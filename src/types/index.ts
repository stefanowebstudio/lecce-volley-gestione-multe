import type { Timestamp } from 'firebase/firestore';

export type FineStatus = 'UNPAID' | 'PARTIAL' | 'PAID';
export type PastryMode = 'SINGOLARMENTE' | 'IN_COPPIA';

export interface Player {
  id: string;
  seasonId?: string;
  name: string;
  surname: string;
  shirtNumber?: number;
  active: boolean;
  createdAt: Timestamp;
}

export interface PublicPlayer {
  id: string;
  seasonId?: string;
  name: string;
  surname: string;
  shirtNumber?: number;
  active: boolean;
  fineTotal: number;
  paidTotal: number;
  remainingTotal: number;
  fineCount: number;
  /** Public projection of the player's fines; see lib/publicFines. */
  fines?: PublicFine[];
}

export interface PublicFine {
  id: string;
  category: string;
  date: Timestamp;
  baseAmount: number;
  multiplier: number;
  finalAmount: number;
  isMatchDay: boolean;
  remainingAmount: number;
  status: FineStatus;
  pastryRequired?: boolean;
  pastryMode?: PastryMode;
  pastryDelivered?: boolean;
  minutes?: number;
  description?: string;
  amountAdjusted?: boolean;
}

export interface Fine {
  id: string;
  seasonId?: string;
  playerId: string;
  playerName: string;
  category: string;
  description?: string;
  baseAmount: number;
  multiplier: number;
  finalAmount: number;
  date: Timestamp;
  isMatchDay: boolean;
  paidAmount: number;
  remainingAmount: number;
  status: FineStatus;
  pastryRequired?: boolean;
  pastryMode?: PastryMode;
  /** The player has already brought the pastries. */
  pastryDelivered?: boolean;
  minutes?: number;
  /** The team agreed an amount different from the regulation one (finalAmount holds it). */
  amountAdjusted?: boolean;
  voidedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface PaymentAllocation {
  fineId: string;
  amount: number;
}

export interface Payment {
  id: string;
  seasonId?: string;
  playerId: string;
  playerName: string;
  amount: number;
  date: Timestamp;
  note?: string;
  allocations: PaymentAllocation[];
  canceledAt?: Timestamp;
  createdAt: Timestamp;
}

export interface PublicSummary {
  fineTotal: number;
  paidTotal: number;
  remainingTotal: number;
  fineCount: number;
  updatedAt?: Timestamp;
}

export interface CreateFineInput {
  playerId: string;
  category: string;
  description?: string;
  baseAmount: number;
  isMatchDay: boolean;
  date: Date;
  pastryRequired?: boolean;
  pastryMode?: PastryMode;
  pastryDelivered?: boolean;
  minutes?: number;
  communicatedInAdvance?: boolean;
  /** Amount agreed by the team; replaces the regulation total. */
  customAmount?: number;
}
