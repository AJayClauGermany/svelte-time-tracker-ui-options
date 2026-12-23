<script lang="ts">
  let { text }: { text: string } = $props()

  let shown = $state.raw({ now: '', before: '', n: 0 })
  $effect.pre(() => {
    if (text !== shown.now) shown = { now: text, before: shown.now || text, n: shown.n + 1 }
  })
</script>

<div class="card" aria-hidden="true">
  <div class="half top"><span>{shown.now}</span></div>
  <div class="half bottom"><span>{shown.before}</span></div>
  {#key shown.n}
    <div class="half top fall"><span>{shown.before}</span></div>
    <div class="half bottom land"><span>{shown.now}</span></div>
  {/key}
</div>

<style>
  .card {
    position: relative;
    width: 100%;
    height: 1.3em;
    perspective: 5em;
    line-height: 1.3em;
    text-align: center;
  }
  .half {
    position: absolute;
    inset-inline: 0;
    height: 50%;
    overflow: hidden;
    background: #202127;
    color: #fff;
    backface-visibility: hidden;
  }
  .top {
    top: 0;
    border-radius: 0.12em 0.12em 0 0;
    box-shadow: inset 0 -1px 0 #000;
  }
  .bottom {
    bottom: 0;
    border-radius: 0 0 0.12em 0.12em;
    background: #2a2b32;
  }
  .bottom span {
    display: block;
    margin-top: -0.65em;
  }
  .fall {
    transform-origin: bottom;
    animation: fall 0.16s ease-in forwards;
  }
  .land {
    transform-origin: top;
    transform: rotateX(90deg);
    animation: land 0.2s 0.16s ease-out forwards;
  }
  @keyframes fall {
    to {
      transform: rotateX(-90deg);
    }
  }
  @keyframes land {
    from {
      transform: rotateX(90deg);
    }
    to {
      transform: rotateX(0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .fall,
    .land {
      animation-duration: 1ms;
      animation-delay: 0s;
    }
  }
</style>
