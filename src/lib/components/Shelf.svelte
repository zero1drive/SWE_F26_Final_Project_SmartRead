<script lang="ts">
  // Books standing on a wooden shelf. Covers, not cards.
  import type { Book } from '$lib/server/db';
  let {
    books,
    size = 'md',
    captions = false
  }: { books: Pick<Book, 'id' | 'title' | 'author' | 'cover'>[]; size?: 'md' | 'lg'; captions?: boolean } = $props();
</script>

<div class="shelf {size}">
  <ul class="row">
    {#each books as book, i (book.id)}
      <li class:lean={i === books.length - 1 && books.length > 3} style="--i: {i}">
        <a href="/book/{book.id}" title="{book.title} by {book.author}">
          <img src={book.cover} alt="Cover of {book.title}" loading="lazy" />
        </a>
      </li>
    {/each}
  </ul>
  <div class="plank" aria-hidden="true"></div>
  {#if captions}
    <ul class="captions">
      {#each books as book (book.id)}
        <li><a href="/book/{book.id}">{book.title}</a><span>{book.author}</span></li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .shelf { --h: 168px; margin: 0 0 2.75rem; }
  .shelf.lg { --h: 260px; margin: 0; }
  .row {
    list-style: none;
    margin: 0;
    padding: 14px 18px 0;
    display: flex;
    align-items: flex-end;
    gap: 16px;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }
  li { flex: 0 0 auto; transform-origin: bottom left; }
  li.lean { transform: rotate(5deg); margin-left: 8px; }
  a { display: block; }
  img {
    display: block;
    height: var(--h);
    width: auto;
    aspect-ratio: 2 / 3;
    object-fit: cover;
    border-radius: 2px 4px 4px 2px;
    box-shadow:
      inset 3px 0 0 rgba(0, 0, 0, 0.14),
      0 1px 1px rgba(60, 40, 25, 0.15),
      0 10px 18px -10px rgba(60, 40, 25, 0.45);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  a:hover img, a:focus-visible img {
    transform: translateY(-8px);
    box-shadow: inset 3px 0 0 rgba(0, 0, 0, 0.14), 0 18px 26px -14px rgba(60, 40, 25, 0.5);
  }

  /* the top-3 shelf: covers share the width and rise into place once, on load */
  .lg .row { overflow: visible; justify-content: center; gap: clamp(14px, 3vw, 28px); padding-top: 18px; }
  .lg li { flex: 1 1 0; max-width: 190px; animation: rise 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: calc(var(--i) * 90ms + 120ms); }
  .lg img { height: auto; width: 100%; }
  @keyframes rise { from { opacity: 0; transform: translateY(18px); } }

  .plank {
    height: 12px;
    border-radius: var(--pill);
    background: linear-gradient(180deg, var(--wood-light), var(--wood) 60%, #46301f);
    box-shadow: 0 1px 0 rgba(255, 255, 255, 0.25) inset, 0 10px 16px -10px rgba(60, 40, 25, 0.55);
  }
  .lg .plank { height: 14px; margin: 0 -8px; }

  .captions {
    list-style: none;
    margin: 1.1rem 0 0;
    padding: 0 18px;
    display: flex;
    justify-content: center;
    gap: clamp(14px, 3vw, 28px);
  }
  .captions li { flex: 1 1 0; max-width: 190px; display: grid; gap: 0.1rem; font-size: 0.875rem; line-height: 1.3; }
  .captions a { color: var(--ink); font-weight: 500; text-decoration: none; }
  .captions a:hover { text-decoration: underline; }
  .captions span { color: var(--ink-soft); }
</style>
