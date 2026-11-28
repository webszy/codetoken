<template>
  <div class="font-sans text-white">
    <a href="#main" class="sr-only z-[60] rounded-xl bg-white px-4 py-2 text-sm text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
      Skip to content
    </a>
    <AppHeader />
    <div class="flex min-h-screen flex-col overflow-x-clip">
      <slot />
    </div>
    <AppFooter />
  </div>
</template>
