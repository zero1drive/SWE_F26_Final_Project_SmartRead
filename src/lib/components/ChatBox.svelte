<script lang="ts">
  // "Ask the clerk": the chat box on every page. Each reply says where it came from.
  import { tick } from 'svelte';

  type Msg = { from: 'you' | 'clerk'; text: string; source?: string; files?: string[]; score?: number; accountData?: boolean };
  let open = $state(false);
  let question = $state('');
  let busy = $state(false);
  let messages = $state<Msg[]>([]);
  let log: HTMLElement | undefined = $state();
  let input: HTMLTextAreaElement | undefined = $state();
  $effect(() => { if (open) input?.focus(); });

  const label: Record<string, string> = {
    rag: 'Answered from store files (RAG)',
    llm: 'Answered by the LLM',
    declined: 'Declined: not permitted for your account',
    error: 'Something went wrong'
  };

  async function ask(e: SubmitEvent) {
    e.preventDefault();
    const q = question.trim();
    if (!q) {
      messages.push({ from: 'clerk', text: 'Please type a question first.', source: 'error' });
      return;
    }
    messages.push({ from: 'you', text: q });
    question = '';
    busy = true;
    await scroll();
    try {
      const res = await fetch('/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: q }) });
      if (!res.ok) throw new Error(String(res.status));
      const r = await res.json();
      messages.push({ from: 'clerk', text: r.answer, source: r.source, files: r.files, score: r.score, accountData: r.accountData });
    } catch {
      messages.push({ from: 'clerk', text: 'The store server did not answer. Is it still running?', source: 'error' });
    }
    busy = false;
    await scroll();
  }

  async function scroll() {
    await tick();
    log?.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
  }
</script>

<aside class="chat" class:open aria-label="Ask the clerk">
  {#if open}
    <div class="panel">
      <header>
        <h2>Ask the clerk</h2>
        <button class="close" onclick={() => (open = false)} aria-label="Close chat">×</button>
      </header>
      <div class="log" bind:this={log} aria-live="polite">
        {#if messages.length === 0}
          <p class="muted small">Ask about the store, your account, or books in general. Store questions are answered from our own files; anything else goes to the AI model.</p>
        {/if}
        {#each messages as m}
          <div class="msg {m.from}">
            <p>{m.text}</p>
            {#if m.source}
              <p class="source {m.source}">
                {label[m.source]}{#if m.accountData}, using your account records{/if}{#if m.files?.length} · {m.files.join(', ')}{/if}{#if m.score !== undefined} · best match {m.score}{/if}
              </p>
            {/if}
          </div>
        {/each}
        {#if busy}<p class="muted small thinking">the clerk is thinking… (small models can take 10 to 30 seconds)</p>{/if}
      </div>
      <form onsubmit={ask}>
        <label for="chat-q" class="visually-hidden">Your question</label>
        <textarea
          id="chat-q"
          bind:this={input}
          rows="2"
          bind:value={question}
          placeholder="What are your opening hours?"
          onkeydown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); (e.currentTarget.form as HTMLFormElement).requestSubmit(); } }}
        ></textarea>
        <button class="primary" disabled={busy}>Ask</button>
      </form>
    </div>
  {:else}
    <button class="tab dark" onclick={() => (open = true)}>
      <span class="spark" aria-hidden="true"></span>Ask the clerk
    </button>
  {/if}
</aside>

<style>
  .chat { position: fixed; right: 20px; bottom: 20px; z-index: 20; }
  .tab {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.8em 1.4em;
    font-size: 0.95rem;
    box-shadow: 0 14px 30px -12px rgba(31, 26, 23, 0.55);
  }
  .spark { width: 8px; height: 8px; border-radius: 50%; background: var(--honey); box-shadow: 0 0 0 4px rgba(232, 180, 96, 0.25); }
  .panel {
    width: min(390px, calc(100vw - 40px));
    height: min(540px, calc(100vh - 100px));
    display: flex;
    flex-direction: column;
    background: var(--card);
    border: 1px solid var(--rule);
    border-radius: 20px;
    box-shadow: 0 2px 4px rgba(74, 52, 36, 0.06), 0 30px 60px -20px rgba(74, 52, 36, 0.35);
    overflow: hidden;
    animation: open 0.2s ease-out;
    transform-origin: bottom right;
  }
  @keyframes open { from { opacity: 0; transform: translateY(8px) scale(0.98); } }
  header { display: flex; justify-content: space-between; align-items: center; padding: 0.9rem 1rem 0.8rem 1.2rem; border-bottom: 1px solid var(--rule); }
  h2 { margin: 0; font-size: 1.05rem; }
  .close { border: 0; background: none; font-size: 1.4rem; line-height: 1; padding: 0.15rem 0.5rem; color: var(--ink-soft); border-radius: var(--pill); }
  .close:hover { background: var(--paper-deep); color: var(--ink); }
  .log { flex: 1; overflow-y: auto; padding: 1rem 1.1rem; font-size: 0.95rem; }
  .msg { margin: 0 0 1rem; }
  .msg p { margin: 0; white-space: pre-wrap; }
  .msg.clerk > p:first-child { background: var(--paper); padding: 0.6em 0.85em; border-radius: 4px 14px 14px 14px; }
  .msg.you { text-align: right; }
  .msg.you p { display: inline-block; background: var(--ink); color: var(--card); padding: 0.55em 0.85em; border-radius: 14px 4px 14px 14px; text-align: left; }
  .source { font-size: 0.75rem; margin-top: 0.35rem !important; padding-left: 0.3rem; color: var(--ink-soft); }
  .source.rag { color: var(--ok); }
  .source.llm { color: var(--honey-deep); }
  .source.declined, .source.error { color: var(--bad); }
  .thinking { font-style: italic; }
  form { display: flex; gap: 0.5rem; align-items: flex-end; padding: 0.75rem; border-top: 1px solid var(--rule); }
  textarea { flex: 1; resize: none; }
</style>
