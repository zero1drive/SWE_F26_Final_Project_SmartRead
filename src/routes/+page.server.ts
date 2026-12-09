import { read } from '$lib/server/db';
import { personal, popular } from '$lib/server/recommend';

export const load = ({ locals }) => {
  const books = read('books');
  const views = read('views');
  const ledger = read('ledger');
  const user = locals.user;

  const top =
    user && user.role !== 'SU'
      ? personal(user.username, books, views, ledger)
      : { books: popular(books, views, ledger), personalised: false };

  const categories = [...new Set(books.map((b) => b.category))].sort();
  const now = new Date();
  const hour = now.getHours();
  // store hours (data/store_info/hours-and-policies.md): 10 am to 8 pm, closed Mondays
  const day = now.getDay();
  const hours =
    day === 1
      ? 'Closed today, open again Tuesday at 10 am'
      : hour < 10
        ? 'Opens today at 10 am'
        : hour < 20
          ? 'Open now until 8 pm'
          : `Closed for the night, open again ${day === 0 ? 'Tuesday' : 'tomorrow'} at 10 am`;
  return {
    hours,
    greeting: hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening',
    top,
    shelves: categories.map((c) => ({ category: c, books: books.filter((b) => b.category === c) }))
  };
};
