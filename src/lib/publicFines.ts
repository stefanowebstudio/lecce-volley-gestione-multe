import type { Fine, PublicFine } from '../types';

type FineSource = Pick<Fine, 'id' | 'category' | 'date' | 'baseAmount' | 'multiplier' | 'finalAmount' | 'isMatchDay' | 'remainingAmount' | 'status' | 'pastryRequired' | 'pastryMode' | 'minutes' | 'description' | 'amountAdjusted' | 'voidedAt'>;

/**
 * Public projection of one player's fines, stored on publicPlayers/{id}.
 * It carries the type, date, amounts and the admin note shown to players;
 * voided fines are left out. Optional fields are omitted rather than set to
 * undefined, which Firestore rejects.
 */
export function publicFineList(fines: FineSource[]): PublicFine[] {
  return fines
    .filter((fine) => !fine.voidedAt)
    .toSorted((a, b) => b.date.toMillis() - a.date.toMillis())
    .map((fine) => {
      const entry: PublicFine = {
        id: fine.id, category: fine.category, date: fine.date,
        baseAmount: fine.baseAmount, multiplier: fine.multiplier, finalAmount: fine.finalAmount,
        isMatchDay: fine.isMatchDay, remainingAmount: fine.remainingAmount, status: fine.status,
      };
      if (fine.pastryRequired) entry.pastryRequired = true;
      if (fine.pastryMode) entry.pastryMode = fine.pastryMode;
      if (typeof fine.minutes === 'number') entry.minutes = fine.minutes;
      if (fine.description?.trim()) entry.description = fine.description.trim();
      if (fine.amountAdjusted) entry.amountAdjusted = true;
      return entry;
    });
}
