import { fail, redirect } from '@sveltejs/kit';
import { read, write, freshUser, serialize } from '$lib/server/db';
import {
  FACE_FRAMES, PROMOTE_AFTER_PURCHASES, PROMOTE_AFTER_SPENT, VC_DISCOUNT, WARNINGS_LIMIT, money, purchaseHistory, validateDeposit
} from '$lib/server/rules';

export const load = ({ locals, url }) => {
  const me = locals.user;
  if (!me) redirect(303, '/login');
  if (me.role === 'SU') redirect(303, '/admin');
  const ledger = read('ledger');
  const books = read('books');
  const history = purchaseHistory(ledger, me.username);
  const sinceDemotion = purchaseHistory(ledger, me.username, me.demotedAt); // what counts toward VIP
  const mine = ledger
    .filter((e) => e.username === me.username)
    .reverse()
    .map((e) => ({ ...e, title: books.find((b) => b.id === e.bookId)?.title }));
  const purchases = mine.filter((e) => e.type === 'purchase');
  return {
    me: { name: me.name, role: me.role, balance: me.balance, warnings: me.warnings },
    history,
    entries: mine,
    savings: money(
      purchases.reduce((s, e) => {
        const list = books.find((b) => b.id === e.bookId)?.price ?? e.amount;
        return s + Math.max(0, list - e.amount);
      }, 0)
    ),
    rules: {
      purchasesLeft: Math.max(0, PROMOTE_AFTER_PURCHASES + 1 - sinceDemotion.count),
      spendLeft: money(Math.max(0, PROMOTE_AFTER_SPENT - sinceDemotion.spent)),
      discount: VC_DISCOUNT * 100,
      warningsLimit: WARNINGS_LIMIT
    },
    welcome: url.searchParams.has('welcome'),
    faceFrames: FACE_FRAMES
  };
};

export const actions = {
  deposit: async ({ request, locals }) => {
    const me = locals.user;
    if (!me || me.role === 'SU') return fail(401, { error: 'Log in as a customer to deposit funds.' });
    const raw = String((await request.formData()).get('amount') ?? '').trim();
    const v = validateDeposit(raw);
    if (!v.ok) return fail(400, { error: v.error, amount: raw });
    // Issue #5: add to the balance on disk, not the one from page load, and let no other
    // money change slip between the read and the write.
    return serialize(() => {
      const acct = freshUser(me.username);
      if (!acct) return fail(401, { error: 'That account no longer exists.' });
      const balance = money(acct.balance + v.amount);
      write('users', read('users').map((u) => (u.username === acct.username ? { ...u, balance } : u)));
      write('ledger', [...read('ledger'), { at: new Date().toISOString(), username: me.username, type: 'deposit', amount: v.amount }]);
      return { ok: `Deposited $${v.amount.toFixed(2)}. Your balance is now $${balance.toFixed(2)}.` };
    });
  }
};
