<script lang="ts">
  // What the two numbers and the circles on the progress page mean. Behind the
  // ? next to them. The intuition comes first, then how we count. In a course
  // for a parent and a child, the parent reads it and the child is the learner.
  let { sounds = false, pair = false }: { sounds?: boolean; pair?: boolean } = $props()
  const who = $derived(pair ? 'Your child has' : "You've")
</script>

<div class="measure">
  {#if pair}
    <p>It helps to think of the two numbers as two kinds of memory.</p>
    <p><strong>The big number is short-term memory.</strong> Your child has worked these concepts out and used them lately, and could probably use them again tomorrow. If you both stopped here, though, many of them would be gone in a few weeks.</p>
    <p><strong>The small number is long-term memory.</strong> Your child still got these right a month after first using them, so they're likely to stay.</p>
    <h3>How a concept gets from one to the other</h3>
    <p>Children learn a concept by working it out themselves, and they keep it by using it again on later days. Each time they have to bring it back to mind, it stays with them a little longer.</p>
    <p>That's why old concepts keep turning up in new games and questions. Your tutor can see which ones your child hasn't used in a while and brings them back, so you don't have to set aside time for review.</p>
    <p>The small number stays at zero for the whole first month, even when everything is going well. Nobody can know what lasts a month until a month has passed.</p>
  {:else}
    <p>It helps to think of the two numbers as two kinds of memory.</p>
    <p><strong>The big number is your short-term memory.</strong> You've worked these concepts out and used them lately, and you could probably use them again tomorrow. If you stopped here, though, you'd forget many of them in a few weeks.</p>
    <p><strong>The small number is your long-term memory.</strong> You still got these right a month after you first used them, so they're likely to stay with you.</p>
    <h3>How a concept gets from one to the other</h3>
    <p>You learn a concept by working it out yourself, and you keep it by using it again on later days. Each time you have to bring it back to mind, it stays with you a little longer.</p>
    <p>That's why old concepts keep turning up in your lessons. Your tutor can see which ones you haven't used in a while and brings them back along with the new ones, so you don't have to set aside time for review.</p>
    <p>The small number stays at zero for your whole first month, even when everything is going well. Nobody can know what lasts a month until a month has passed.</p>
  {/if}

  <h3>What the circles mean</h3>
  <ul>
    <li><i class="dot"></i><span>{pair ? "Your child hasn't" : "You haven't"} used this concept in a lesson yet. {pair ? 'They' : 'You'} may still know it.</span></li>
    <li><i class="dot some"></i><span>{who} used it on one day. That's a good start, but it's easy to forget something by the next morning, so it counts as half.</span></li>
    <li><i class="dot full"></i><span>{who} used it on two days or more, so it has lasted at least overnight.</span></li>
    <li><i class="dot full kept"></i><span>{who} used it correctly a month or more after the first time. If {pair ? 'they' : 'you'} get it wrong after that, it goes back to blue until {pair ? 'they' : 'you'} get it right again.</span></li>
  </ul>
  {#if sounds}
    <p>Sounds are counted a little differently, because your tutor can't hear you. The circle for a sound fills in on the days it comes up in a lesson. It turns green only when you show that you know it, for example by working out how to say a word you haven't seen before. Some sounds may never turn green, even if you say them well.</p>
  {/if}
</div>

<style>
  .measure { min-height: 0; overflow-y: auto; user-select: text; font-size: 0.95rem; line-height: 1.5; }
  p { margin: 0 0 12px; }
  h3 { margin: 20px 0 8px; font-size: 1rem; font-weight: 600; }
  strong { font-weight: 600; }
  ul { list-style: none; margin: 0 0 14px; padding: 0; }
  li { display: flex; gap: 12px; margin-bottom: 10px; }
  .dot { margin-top: 5px; }
</style>
