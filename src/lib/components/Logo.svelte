<script lang="ts">
  // The team's open book with stars, sitting above "smartread" in thin monoline
  // handwriting. Each letter gets its own small nudge and tilt so the baseline
  // wobbles like pen on paper.
  let { size = 1.6 }: { size?: number } = $props();
  const letters = 'smartread'.split('');
  const lift = [0.02, -0.05, 0.04, -0.02, 0.07, -0.03, 0.03, -0.06, 0.02]; // em
  const tilt = [-4, 3, -2, 5, -6, 2, -3, 4, -2]; // degrees
</script>

<a href="/" class="logo" style="font-size: {size}rem" aria-label="smartread home">
  <!-- decorative: the link has its own label -->
  <img src="/logo.png" alt="" class="mark" width="400" height="264" />
  <span class="word">
    {#each letters as ch, i}
      <span style="transform: translateY({lift[i]}em) rotate({tilt[i]}deg)">{ch}</span>
    {/each}
  </span>
</a>

<style>
  .logo {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 0;
    color: var(--ink);
    text-decoration: none;
    line-height: 1;
  }
  .mark {
    height: 2.6em;
    width: auto;
    transition: transform 0.25s ease;
  }
  .word {
    display: inline-flex;
    font-family: var(--hand);
    font-weight: 400;
    letter-spacing: 0.22em;
    margin-right: -0.22em; /* the last letter's spacing would push the word off centre */
    white-space: nowrap;
  }
  .word span { display: inline-block; }
  .logo:hover { color: var(--honey-deep); }
  .logo:hover .mark { transform: translateY(-2px) rotate(-2deg); }
</style>
