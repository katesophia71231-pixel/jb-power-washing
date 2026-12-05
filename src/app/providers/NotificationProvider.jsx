import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { NotificationViewport } from '../../components/feedback/NotificationViewport.jsx'

const NotificationContext = createContext(null)
let nextId = 0

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])

  const dismiss = useCallback((id) => {
    setNotifications(current => current.filter(item => item.id !== id))
  }, [])

  const notify = useCallback((message, options = {}) => {
    const id = ++nextId
    const notification = {
      id,
      message: String(message),
      type: options.type || 'info',
      duration: Number.isFinite(options.duration) ? options.duration : 4500,
    }
    setNotifications(current => [...current, notification])
    return id
  }, [])

  const value = useMemo(() => ({
    notify,
    dismiss,
    success: (message, options) => notify(message, { ...options, type: 'success' }),
    error: (message, options) => notify(message, { ...options, type: 'error' }),
    warning: (message, options) => notify(message, { ...options, type: 'warning' }),
    info: (message, options) => notify(message, { ...options, type: 'info' }),
  }), [notify, dismiss])

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <NotificationViewport notifications={notifications} onDismiss={dismiss} />
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (!context) throw new Error('useNotifications must be used within NotificationProvider')
  return context
}
