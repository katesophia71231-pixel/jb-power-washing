import { useEffect } from 'react'

const icons = { success: '✓', error: '!', warning: '!', info: 'i' }

function NotificationItem({ notification, onDismiss }) {
  useEffect(() => {
    if (notification.duration <= 0) return undefined
    const timeout = window.setTimeout(() => onDismiss(notification.id), notification.duration)
    return () => window.clearTimeout(timeout)
  }, [notification, onDismiss])

  return (
    <div className={`notification notification--${notification.type}`} role={notification.type === 'error' ? 'alert' : 'status'}>
      <span className="notification__icon" aria-hidden="true">{icons[notification.type]}</span>
      <p>{notification.message}</p>
      <button className="notification__close" type="button" onClick={() => onDismiss(notification.id)} aria-label="Dismiss notification">×</button>
    </div>
  )
}

export function NotificationViewport({ notifications, onDismiss }) {
  return (
    <div className="notification-viewport" aria-label="Notifications">
      {notifications.map(notification => (
        <NotificationItem key={notification.id} notification={notification} onDismiss={onDismiss} />
      ))}
    </div>
  )
}
