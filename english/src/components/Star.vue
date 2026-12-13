<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" :fill="on ? '#FFC93C' : '#FFFFFF'" stroke="#F4A100" stroke-width="1.2" stroke-linejoin="round" />
  </svg>
</template>
<script>
  export default { name: 'Star', props: { on: { type: Boolean, default: true }, size: { type: String, default: '1.6rem' } } };
</script>
