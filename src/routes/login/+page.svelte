<script lang="ts">
  import { tick } from 'svelte';
  import { enhance, deserialize } from '$app/forms';
  import { goto, invalidateAll } from '$app/navigation';
  import { grabFrame, sleep, startCamera, stopCamera } from '$lib/camera';
  let { data, form } = $props();
  const roleName = { SU: 'manager', RC: 'member', VC: 'VIP' } as const;

  // face login: open the camera, take one frame, ask the server who it is
  let video: HTMLVideoElement | undefined = $state();
  let faceState = $state<'idle' | 'looking' | 'checking'>('idle');
  let faceMsg = $state<{ text: string; bad?: boolean } | null>(null);

  async function faceLogin() {
    faceMsg = null;
    faceState = 'looking';
    await tick();
    let stream: MediaStream | null = null;
    try {
      stream = await startCamera(video!);
      await sleep(1200); // let the camera adjust its exposure
      const image = grabFrame(video!);
      faceState = 'checking';
      const body = new FormData();
      body.append('image', image);
      const res = await fetch('?/face', { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
      const r = deserialize(await res.text());
      if (r.type === 'success') {
        faceMsg = { text: String(r.data?.faceOk) };
        await invalidateAll();
        await goto('/');
      } else {
        faceMsg = { text: r.type === 'failure' ? String(r.data?.faceError) : 'Face login failed.', bad: true };
      }
    } catch (e) {
      faceMsg = { text: (e as Error).message, bad: true };
    } finally {
      stopCamera(stream);
      faceState = 'idle';
    }
  }
</script>

<svelte:head><title>Log in · smartread</title></svelte:head>

<div class="cols">
  <section class="panel">
    <h1>Log in</h1>
    {#if form?.error}<p class="notice bad">{form.error}</p>{/if}
    <form method="POST" action="?/login" class="stack">
      <label>Username <input name="username" autocomplete="username" value={form?.username ?? ''} required /></label>
      <label>Password <input name="password" type="password" autocomplete="current-password" required /></label>
      <button class="primary">Log in</button>
    </form>

    <div class="face">
      <p class="or"><span>or</span></p>
      {#if faceMsg}<p class="notice" class:bad={faceMsg.bad}>{faceMsg.text}</p>{/if}
      {#if faceState !== 'idle'}
        <!-- svelte-ignore a11y_media_has_caption -->
        <video bind:this={video} playsinline muted></video>
        <p class="looking">{faceState === 'looking' ? 'look at the camera…' : 'checking…'}</p>
      {:else}
        <button onclick={faceLogin}>Log in with my face</button>
        <p class="small muted">Enrol your face first from your account page.</p>
      {/if}
    </div>

    {#if data.demoAccounts.length}
      <div class="demo-box">
        <p class="demo-label">Demo accounts</p>
        <div class="demo">
          {#each data.demoAccounts as a}
            <form method="POST" action="?/demo" use:enhance>
              <input type="hidden" name="username" value={a.username} />
              <button>
                {a.username}
                <span class="muted small">{a.suspended ? 'suspended' : roleName[a.role]}</span>
              </button>
            </form>
          {/each}
        </div>
      </div>
    {/if}
  </section>

  <section class="register panel">
    <h2>New here?</h2>
    <p class="muted">Open an account to buy books. You start as a member with $0; add funds from your account page.</p>
    {#if form?.regError}<p class="notice bad">{form.regError}</p>{/if}
    <form method="POST" action="?/register" class="stack">
      <label>Your name <input name="name" value={form?.regName ?? ''} required /></label>
      <label>Username <input name="username" value={form?.regUsername ?? ''} required /></label>
      <label>Password <input name="password" type="password" autocomplete="new-password" required minlength="6" /></label>
      <button>Open an account</button>
    </form>
  </section>
</div>

<style>
  .cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 3rem; max-width: 900px; }
  .stack { display: grid; gap: 0.9rem; max-width: 340px; }
  .stack input { width: 100%; margin-top: 0.2rem; }
  .stack button { justify-self: start; }
  .cols { align-items: start; }
  .cols section { padding: 2rem; }
  h1 { font-size: 2rem; }
  .register { background: transparent; box-shadow: none; border-style: dashed; }
  .face, .demo-box { margin-top: 1.75rem; }
  .demo-box { padding-top: 1.5rem; border-top: 1px solid var(--rule); }
  .or { display: flex; align-items: center; gap: 0.8rem; color: var(--ink-soft); font-size: 0.85rem; margin: 0 0 1rem; max-width: 340px; }
  .or::before, .or::after { content: ''; flex: 1; height: 1px; background: var(--rule); }
  .face video { width: 240px; aspect-ratio: 4/3; background: var(--ink); display: block; transform: scaleX(-1); border-radius: var(--radius); }
  .looking { font-weight: 500; color: var(--honey-deep); margin-top: 0.6rem; }
  .demo-label { font-size: 0.875rem; font-weight: 500; color: var(--ink-soft); margin: 0 0 0.6rem; }
  .demo { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .demo form { margin: 0; }
  .demo button { font-size: 0.875rem; padding: 0.4em 0.9em; }
  @media (max-width: 720px) {
    .cols { grid-template-columns: 1fr; }
  }
</style>
