try {
  if (
    !location.hash &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !sessionStorage.getItem('garv-desktop-boot')
  ) {
    sessionStorage.setItem('garv-desktop-boot', '1')
    document.documentElement.classList.add('booting')
    window.bootTimer = setTimeout(() => document.documentElement.classList.remove('booting'), 4600)
  }
} catch {}
