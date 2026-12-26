<script lang="ts">
  // A widget that needs more room than a message has: the message holds a
  // button, and the button opens this. On a phone it fills the screen, with
  // the controls at the bottom, near the thumb; on a computer it's a card in
  // the middle. What's inside gets the height that's left and has to fit
  // it: nothing here scrolls while they work. It opens when it's mounted;
  // closing (the button, Escape) is the widget's to handle, since it may have
  // something to send. Drill.svelte is the first to use it. `tall` is for
  // something to read: on a computer the card is as tall as what's in it, and
  // that can scroll if the window is short (Keys.svelte).
  import type { Snippet } from 'svelte'
  let { label, status = '', close = 'Close', tall = false, onclose, onkeydown, children }: { label: string; status?: string; close?: string; tall?: boolean; onclose: () => void; onkeydown?: (e: KeyboardEvent) => void; children: Snippet } = $props()

  let el = $state<HTMLDialogElement>()
  $effect(() => {
    const d = el
    d?.showModal()
    d?.focus() // not the Close button, where a space would close it
    return () => d?.close()
  })
</script>

<!-- On the document: when a tapped button goes away, the focus leaves the
     dialog with it, and the keys would stop working. -->
<svelte:document {onkeydown} />

<dialog bind:this={el} class:tall tabindex="-1" aria-label={label} oncancel={(e) => (e.preventDefault(), onclose())}>
  <div class="top">
    <span>{status}</span>
    <button onclick={onclose}>{close}</button>
  </div>
  <div class="inside">{@render children()}</div>
</dialog>

<style>
  dialog {
    position: fixed;
    inset: 0;
    margin: 0;
    width: 100%;
    max-width: none;
    height: 100dvh;
    max-height: none;
    box-sizing: border-box;
    padding: calc(12px + env(safe-area-inset-top)) calc(16px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) calc(16px + env(safe-area-inset-left));
    border: none;
    background: var(--bg-surface);
    color: var(--text-primary);
    flex-direction: column;
    user-select: none;
  }
  dialog[open] { display: flex; }
  dialog:focus { outline: none; }
  dialog::backdrop { background: rgb(0 0 0 / 0.45); }
  .top { flex: none; display: flex; justify-content: space-between; align-items: center; color: var(--text-secondary); font-size: 0.88rem; }
  .top button { padding: 10px 12px; margin-inline-end: -12px; color: var(--text-secondary); font: inherit; }
  .inside { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  @media (min-width: 600px) and (min-height: 540px) {
    dialog { margin: auto; width: 380px; height: 500px; padding: 16px; border: 1px solid var(--border); border-radius: 16px; }
    dialog.tall { width: 460px; height: fit-content; max-height: calc(100dvh - 48px); }
  }
</style>
