<script lang="ts">
  import Shelf from '$lib/components/Shelf.svelte';
  import Arrow from '$lib/components/Arrow.svelte';
  let { data } = $props();
  const topNote = $derived(data.top.personalised ? 'picked for you' : 'most read this month');
  const open = $derived(data.hours.startsWith('Open now'));
</script>

<section class="hero">
  <p class="hours" class:open><span class="dot" aria-hidden="true"></span>{data.hours}</p>
  <h1>{data.greeting}, {data.user ? data.user.name.split(' ')[0] : 'reader'}.</h1>
  <p class="lede reading">
    Old books, a warm lamp, and a shopkeeper who remembers what you liked last time.
    Browse the shelves, ask the clerk a question, or keep a journal of what you're reading.
  </p>

  <div class="lamplit">
    <p class="note hand"><Arrow width={90} flip /> {topNote}</p>
    <Shelf books={data.top.books} size="lg" captions />
  </div>
</section>

<section class="shelves">
  <h2>On the shelves</h2>
  {#each data.shelves as s}
    <div class="category">
      <div class="label">
        <h3>{s.category}</h3>
        <span class="count">{s.books.length} {s.books.length === 1 ? 'book' : 'books'}</span>
        <a href="/catalog?category={encodeURIComponent(s.category)}">See all</a>
      </div>
      <Shelf books={s.books} />
    </div>
  {/each}
</section>

<style>
  .hero { text-align: center; padding: 1rem 0 2rem; }
  .hours {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    margin: 0 0 1.75rem;
    padding: 0.4em 1em;
    font-size: 0.875rem;
    font-weight: 500;
    background: var(--card);
    border: 1px solid var(--rule);
    border-radius: var(--pill);
    box-shadow: 0 1px 2px rgba(74, 52, 36, 0.05);
  }
  .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--ink-soft); opacity: 0.5; }
  .open .dot { background: #5d9a5f; opacity: 1; box-shadow: 0 0 0 3px rgba(93, 154, 95, 0.18); }
  h1 {
    font-size: clamp(2.6rem, 7vw, 5rem);
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1;
    margin: 0 auto 1.25rem;
    max-width: 14ch;
  }
  .lede { max-width: 50ch; margin: 0 auto; font-size: 1.1rem; color: var(--ink-soft); }

  /* the one bold moment: the top three books under a pool of lamplight */
  .lamplit {
    isolation: isolate;
    position: relative;
    max-width: 680px;
    margin: 3.5rem auto 0;
    padding: 2.5rem 2rem 0;
  }
  .lamplit::before {
    content: '';
    position: absolute;
    inset: -30% -30% -5%;
    z-index: -1;
    background: radial-gradient(
      ellipse 50% 50% at 50% 55%,
      rgba(242, 180, 85, 0.55),
      rgba(246, 205, 135, 0.3) 45%,
      rgba(246, 213, 149, 0.1) 70%,
      transparent
    );
    pointer-events: none;
  }
  .note {
    position: absolute;
    z-index: 1;
    left: calc(100% - 1rem);
    top: 1.5rem;
    white-space: nowrap;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: 0;
    font-size: 1.45rem;
    color: var(--honey-deep);
    transform: rotate(-3deg);
  }

  .shelves { margin-top: 4rem; }
  .shelves > h2 { font-size: clamp(1.6rem, 3vw, 2.1rem); margin-bottom: 1.75rem; }
  .label { display: flex; align-items: baseline; gap: 0.75rem; margin: 0 0 0.9rem 18px; }
  .label h3 { margin: 0; font-size: 1.2rem; }
  .count { font-size: 0.85rem; color: var(--ink-soft); }
  .label a { margin-left: auto; margin-right: 18px; font-size: 0.875rem; font-weight: 500; color: var(--ink-soft); }
  .label a:hover { color: var(--ink); }

  @media (max-width: 1000px) {
    .note { position: static; justify-content: center; margin-bottom: 1rem; transform: rotate(-2deg); }
  }
</style>
