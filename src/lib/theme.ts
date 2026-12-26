export type Theme = 'light' | 'dark'

const systemDark = () => matchMedia('(prefers-color-scheme: dark)')

export function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme
  if (chosen === 'light' || chosen === 'dark') return chosen
  return systemDark().matches ? 'dark' : 'light'
}

/** Going back to what the system uses drops the override, so it follows again. */
export function toggleTheme() {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark'
  const followsSystem = systemDark().matches === (next === 'dark')
  if (followsSystem) delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = next
  try {
    if (followsSystem) localStorage.removeItem('theme')
    else localStorage.setItem('theme', next)
  } catch {}
}

export function onThemeChange(listener: () => void) {
  systemDark().addEventListener('change', listener)
  new MutationObserver(listener).observe(document.documentElement, {
    attributeFilter: ['data-theme'],
  })
}
