// Issue #5: rapid Buy clicks must never spend more than the balance.
// Part 1 proves serialize() keeps a read-modify-write atomic even when the section awaits.
// Part 2 drives the real buy action many times concurrently, each call handed the same
// stale request-start account (exactly what hooks.server.ts used to hand every tab), and
// checks the ledger invariant the issue asks for: balance == start - purchases - fines.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { read, serialize } from './db';
import { actions } from '../../routes/book/[id]/+page.server';
import { priceFor } from './rules';

describe('serialize (issue #5)', () => {
  it('does not let two sections read the same balance', async () => {
    let balance = 30;
    const spend = () =>
      serialize(async () => {
        const snapshot = balance;
        await Promise.resolve(); // an await inside the critical section: without the queue this interleaves
        if (snapshot < 10) return false;
        balance = snapshot - 10;
        return true;
      });
    const results = await Promise.all([spend(), spend(), spend(), spend(), spend()]);
    expect(results).toEqual([true, true, true, false, false]);
    expect(balance).toBe(0);
  });

  it('keeps going after a section throws', async () => {
    await expect(
      serialize(() => {
        throw new Error('boom');
      })
    ).rejects.toThrow('boom');
    expect(await serialize(() => 7)).toBe(7);
  });
});

describe('concurrent buys spend only real money', () => {
  const files = ['users.json', 'ledger.json'].map((f) => path.resolve('data', f));
  let backup: string[];
  let staleVictor: Record<string, unknown>;
  let bookIds: string[];
  let startBalance: number;
  let ledgerBefore: number;

  beforeAll(() => {
    backup = files.map((f) => fs.readFileSync(f, 'utf8'));
    const victor = read('users').find((u) => u.username === 'victor');
    if (!victor || victor.role !== 'VC' || victor.suspended) throw new Error('run npm run seed first: victor must be an active VIP');
    startBalance = victor.balance;
    ledgerBefore = read('ledger').length;
    // every concurrent request starts from this same snapshot, as hooks.server.ts hands out
    staleVictor = JSON.parse(JSON.stringify(victor));
    bookIds = read('books').map((b) => b.id);
    const total = read('books').reduce((s, b) => s + priceFor('VC', b.price), 0);
    expect(total).toBeGreaterThan(startBalance);
  });

  afterAll(() => {
    files.forEach((f, i) => fs.writeFileSync(f, backup[i]));
  });

  it('charges accepted purchases, fines the failures, stops a suspended account', async () => {
    // direct action calls return the raw object: { bought } on success, fail() gives { status, data }
    type BuyResult = { bought?: string; status?: number; data?: Record<string, unknown> };
    const buy = actions.buy as unknown as (input: { params: { id: string }; locals: { user: Record<string, unknown> } }) => Promise<BuyResult>;
    const results = await Promise.all(bookIds.map((id) => buy({ params: { id }, locals: { user: staleVictor } })));

    // every rejection is an explained stop, never a silent loss of money
    for (const r of results) {
      if (!r.bought) expect(String(r.data?.buyError ?? '')).toMatch(/Not enough funds|suspended/);
    }
    expect(results.filter((r) => r.bought).length).toBeLessThan(bookIds.length); // he cannot buy everything

    // the invariant the issue demands, over the rows this test actually appended
    const added = read('ledger').slice(ledgerBefore);
    expect(added.length).toBeLessThanOrEqual(bookIds.length);
    expect(added.every((e) => e.username === 'victor')).toBe(true);
    const charged = added.filter((e) => e.type === 'purchase').reduce((s, e) => s + e.amount, 0);
    const fines = added.filter((e) => e.type === 'fine').reduce((s, e) => s + e.amount, 0);
    expect(charged).toBeGreaterThan(0);
    const victor = read('users').find((u) => u.username === 'victor')!;
    expect(victor.balance).toBeCloseTo(startBalance - charged - fines, 2);
    expect(charged).toBeLessThanOrEqual(startBalance + 1e-9); // never spent more than the balance
    if (victor.balance < 0) expect(victor.suspended).toBe(true);
  });
});
