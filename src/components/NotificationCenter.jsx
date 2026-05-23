import React, { useState } from 'react'

const NotificationCenter = ({ notifications, unreadCount, permission, onRequestPermission, onMarkAllRead, onClearAll, darkMode }) => {
  const [open, setOpen] = useState(false)

  const card  = darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200 shadow-xl'
  const inner = darkMode ? 'bg-gray-800' : 'bg-gray-100'
  const label = darkMode ? 'text-gray-400' : 'text-gray-500'
  const value = darkMode ? 'text-white'   : 'text-gray-900'

  return (
    <div className="relative">
      <button
        onClick={() => { setOpen(!open); if (!open) onMarkAllRead() }}
        className={
          'w-10 h-10 rounded-full flex items-center justify-center text-xl transition-all relative ' +
          (darkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-200 shadow')
        }
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={'absolute right-0 top-12 w-80 border rounded-2xl shadow-2xl z-50 overflow-hidden ' + card}>
          <div className={'flex items-center justify-between p-4 border-b ' + (darkMode ? 'border-gray-700' : 'border-gray-200')}>
            <h3 className={value + ' font-semibold'}>Notifications</h3>
            <div className="flex gap-2">
              {notifications.length > 0 && (
                <button
                  onClick={onClearAll}
                  className={label + ' text-xs hover:text-red-400 transition-colors'}
                >
                  Clear all
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className={label + ' text-xs hover:text-white transition-colors'}
              >
                ✕
              </button>
            </div>
          </div>

          {permission !== 'granted' && (
            <div className="p-4">
              <p className={label + ' text-xs mb-3 text-center'}>
                Enable notifications to get alerted when you receive payments
              </p>
              <button
                onClick={onRequestPermission}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-all"
              >
                Enable Notifications
              </button>
            </div>
          )}

          {permission === 'granted' && notifications.length === 0 && (
            <div className="p-6 text-center">
              <p className="text-2xl mb-2">🔔</p>
              <p className={label + ' text-sm'}>No notifications yet</p>
              <p className={label + ' text-xs mt-1'}>
                You will be notified when you receive MATIC
              </p>
            </div>
          )}

          {permission === 'granted' && notifications.length > 0 && (
            <div className="max-h-80 overflow-y-auto">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={
                    'p-4 border-b transition-colors ' +
                    (darkMode ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-100 hover:bg-gray-50') +
                    (!n.read ? (darkMode ? ' bg-purple-900/20' : ' bg-purple-50') : '')
                  }
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl mt-0.5">💰</span>
                    <div className="flex-1 min-w-0">
                      <p className={value + ' text-sm font-medium'}>{n.title}</p>
                      <p className={label + ' text-xs mt-0.5 break-words'}>{n.body}</p>
                      <p className={label + ' text-xs mt-1'}>
                        {new Date(n.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    {!n.read && (
                      <div className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 flex-shrink-0" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default NotificationCenter