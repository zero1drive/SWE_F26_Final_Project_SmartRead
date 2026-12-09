<script lang="ts">
  import '@fontsource-variable/bricolage-grotesque';
  import '@fontsource/literata/400.css';
  import '@fontsource/literata/400-italic.css';
  import '@fontsource/literata/600.css';
  import '@fontsource/gaegu/400.css';
  import '../app.css';
  import Logo from '$lib/components/Logo.svelte';
  import ChatBox from '$lib/components/ChatBox.svelte';
  import { page } from '$app/state';

  let { data, children } = $props();
  const roleName = { SU: 'Manager', RC: 'Member', VC: 'VIP' } as const;

  const links = $derived([
    { href: '/catalog', label: 'Catalog' },
    { href: '/shelf', label: 'My shelf' },
    ...(data.user && data.user.role !== 'SU' ? [{ href: '/account', label: 'Account' }] : []),
    ...(data.user?.role === 'SU' ? [{ href: '/admin', label: 'Manage store' }] : [])
  ]);
</script>

<svelte:head><title>smartread</title></svelte:head>

<header>
  <div class="bar">
    <Logo />
    <nav aria-label="Main">
      {#each links as l}
        <a href={l.href} class:current={page.url.pathname.startsWith(l.href)}>{l.label}</a>
      {/each}
    </nav>
    <div class="you">
      {#if data.user}
        <span class="who">
          {data.user.name.split(' ')[0]}
          <span class="role" class:vip={data.user.role === 'VC'}>{roleName[data.user.role]}</span>
        </span>
        <form method="POST" action="/login?/logout"><button class="link">Log out</button></form>
      {:else}
        <a href="/login" class="button dark">Log in</a>
      {/if}
    </div>
  </div>
</header>

<main>
  {@render children()}
</main>

<!-- a fresh conversation for each person who logs in -->
{#key data.user?.username}<ChatBox />{/key}

<footer>
  <p class="small muted">
    smartread is a small bookstore run by Group Z, open 10 am to 8 pm, Tuesday to Sunday.
    Books come from <a href="https://www.gutenberg.org">Project Gutenberg</a>.
  </p>
</footer>

<style>
  header { position: relative; margin-bottom: 3rem; }
  /* a hairline that fades out at both ends */
  header::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: 0;
    width: min(1100px, 90%);
    height: 1px;
    transform: translateX(-50%);
    background: linear-gradient(90deg, transparent, var(--rule) 20%, var(--rule) 80%, transparent);
  }
  .bar {
    max-width: 1180px;
    margin: 0 auto;
    padding: 1.2rem var(--gutter);
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 1rem 2.5rem;
  }
  nav { display: flex; justify-content: flex-end; gap: 0.25rem; flex-wrap: wrap; }
  nav a {
    color: var(--ink);
    text-decoration: none;
    font-weight: 500;
    font-size: 0.95rem;
    padding: 0.45em 0.9em;
    border-radius: var(--pill);
    transition: background-color 0.15s ease;
  }
  nav a:hover { background: var(--paper-deep); color: var(--ink); }
  nav a.current { background: var(--card); box-shadow: inset 0 0 0 1px var(--rule); }
  .you { display: flex; align-items: center; gap: 0.9rem; }
  .who { display: inline-flex; align-items: center; gap: 0.5rem; font-weight: 500; }
  .role {
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.2em 0.65em;
    border-radius: var(--pill);
    background: var(--paper-deep);
    color: var(--ink-soft);
  }
  .role.vip { background: var(--honey-light); color: #5c3f0f; }
  .you form { margin: 0; }
  button.link {
    border: 0; padding: 0; background: none; color: var(--ink-soft);
    text-decoration: underline; text-underline-offset: 3px; font-size: 0.9rem; font-weight: 400;
  }
  button.link:hover { color: var(--ink); }
  .you .button { font-size: 0.9rem; padding: 0.55em 1.2em; }
  main { max-width: 1180px; margin: 0 auto; padding: 0 var(--gutter) 5rem; overflow-x: clip; } /* the lamplight glow may spill past the edges */
  footer { max-width: 1180px; margin: 0 auto; padding: 1.5rem var(--gutter) 2.5rem; border-top: 1px solid var(--rule); }
  footer p { max-width: 70ch; margin: 0; }
  @media (max-width: 760px) {
    header { margin-bottom: 2rem; }
    .bar { grid-template-columns: minmax(0, 1fr) auto; gap: 0.6rem 1rem; padding-top: 1rem; padding-bottom: 0.8rem; }
    .bar :global(.logo) { font-size: 1.35rem !important; }
    nav { grid-column: 1 / -1; grid-row: 2; justify-content: flex-start; margin-left: -0.9em; }
    .role { display: none; }
  }
</style>
