import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'

const ThemeContext = createContext(null)
const STORAGE_KEY = 'jb-power-washing-theme'

function getInitialPreference() {
  if (typeof window === 'undefined') return 'system'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return ['light', 'dark', 'system'].includes(saved) ? saved : 'system'
  } catch {
    return 'system'
  }
}

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(getInitialPreference)
  const { pathname } = useLocation()
  const defaultTheme = pathname.startsWith('/dashboard') ? 'dark' : 'light'
  const theme = preference === 'system' ? defaultTheme : preference

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    try { window.localStorage.setItem(STORAGE_KEY, preference) } catch { /* Storage may be unavailable in restricted browser contexts. */ }
  }, [theme, preference])

  const setTheme = useCallback((nextTheme) => {
    if (['light', 'dark', 'system'].includes(nextTheme)) setPreference(nextTheme)
  }, [])

  const toggleTheme = useCallback(() => {
    setPreference(theme === 'dark' ? 'light' : 'dark')
  }, [theme])

  const value = useMemo(() => ({ theme, preference, setTheme, toggleTheme, isDark: theme === 'dark' }), [theme, preference, setTheme, toggleTheme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
