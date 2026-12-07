import { describe, expect, it } from 'vitest';
import type { Fine, PublicFine, PublicPlayer } from '../types';
import { pastryNames, pendingPastries, publicFineList } from './publicFines';

const at = (iso: string) => ({ toMillis: () => Date.parse(iso) }) as Fine['date'];
const fine = (id: string, iso: string, extra: Partial<Fine> = {}) => ({
  id, playerId: 'p1', playerName: 'Mario Rossi', category: 'PHONE_RING', baseAmount: 2, multiplier: 1, finalAmount: 2,
  date: at(iso), isMatchDay: false, paidAmount: 0, remainingAmount: 2, status: 'UNPAID', createdAt: at(iso), updatedAt: at(iso), ...extra,
}) as Fine;

describe('storico multe pubblico', () => {
  it('esclude le multe annullate e ordina dalla più recente', () => {
    const list = publicFineList([fine('a', '2026-10-01'), fine('b', '2026-11-01'), fine('c', '2026-12-01', { voidedAt: at('2026-12-02') })]);
    expect(list.map((item) => item.id)).toEqual(['b', 'a']);
  });
  it('pubblica nota e importo deciso, omette i campi assenti', () => {
    const [entry, plain] = publicFineList([
      fine('a', '2026-10-02', { description: '  arrivato a fine riscaldamento ', category: 'TRAINING_DELAY', minutes: 12, finalAmount: 3, amountAdjusted: true }),
      fine('b', '2026-10-01', { description: '  ' }),
    ]);
    expect(entry.description).toBe('arrivato a fine riscaldamento');
    expect(entry.amountAdjusted).toBe(true);
    expect(entry.finalAmount).toBe(3);
    expect(plain).not.toHaveProperty('description');
    expect(plain).not.toHaveProperty('amountAdjusted');
    expect(entry).not.toHaveProperty('pastryMode');
    expect(entry).not.toHaveProperty('playerName');
    expect(entry.minutes).toBe(12);
    expect(Object.values(entry)).not.toContain(undefined);
  });
  it('elenca le paste da portare dalla più vecchia e chi deve portarle', () => {
    const player = (id: string, surname: string, fines?: PublicFine[]) => ({ id, name: 'X', surname, active: true, fineTotal: 0, paidTotal: 0, remainingTotal: 0, fineCount: 0, ...(fines ? { fines } : {}) }) as PublicPlayer;
    const paste = (id: string, iso: string, extra: Partial<Fine> = {}) => fine(id, iso, { category: 'PASTRY_EVENT', finalAmount: 0, remainingAmount: 0, pastryRequired: true, ...extra });
    const list = pendingPastries([
      player('p1', 'Conte', publicFineList([paste('a', '2026-11-03'), paste('b', '2026-11-10', { pastryDelivered: true }), fine('c', '2026-11-11')])),
      player('p2', 'Tommasi', publicFineList([paste('d', '2026-10-01'), paste('e', '2026-12-01')])),
      player('p3', 'Savina'),
    ]);
    expect(list.map((item) => item.fine.id)).toEqual(['d', 'a', 'e']);
    expect(pastryNames(list)).toBe('Tommasi ×2, Conte');
    expect(pastryNames([])).toBe('');
  });
});
