import type { Fine, PublicFine, PublicPlayer } from '../types';

type FineSource = Pick<Fine, 'id' | 'category' | 'date' | 'baseAmount' | 'multiplier' | 'finalAmount' | 'isMatchDay' | 'remainingAmount' | 'status' | 'pastryRequired' | 'pastryMode' | 'pastryDelivered' | 'minutes' | 'description' | 'amountAdjusted' | 'voidedAt'>;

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
      if (fine.pastryDelivered) entry.pastryDelivered = true;
      if (typeof fine.minutes === 'number') entry.minutes = fine.minutes;
      if (fine.description?.trim()) entry.description = fine.description.trim();
      if (fine.amountAdjusted) entry.amountAdjusted = true;
      return entry;
    });
}

export type PendingPastry = { player: PublicPlayer; fine: PublicFine };

/** Pastries still to bring, across the whole team, oldest first. */
export function pendingPastries(players: PublicPlayer[]): PendingPastry[] {
  return players
    .flatMap((player) => (player.fines ?? []).filter((fine) => fine.pastryRequired && !fine.pastryDelivered).map((fine) => ({ player, fine })))
    .toSorted((a, b) => a.fine.date.toMillis() - b.fine.date.toMillis());
}

/** Who has to bring them, e.g. "Tommasi ×2, Conte". */
export function pastryNames(items: PendingPastry[]): string {
  const byPlayer = new Map<string, { surname: string; count: number }>();
  for (const { player } of items) {
    const entry = byPlayer.get(player.id) ?? { surname: player.surname, count: 0 };
    byPlayer.set(player.id, { ...entry, count: entry.count + 1 });
  }
  return [...byPlayer.values()].map(({ surname, count }) => count > 1 ? `${surname} ×${count}` : surname).join(', ');
}
