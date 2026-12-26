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
  const media = systemDark()
  const observer = new MutationObserver(listener)
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme'],
  })
  media.addEventListener('change', listener)
  return () => {
    observer.disconnect()
    media.removeEventListener('change', listener)
  }
}

/** Runs in <head> before paint, so a saved choice never flashes. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`
