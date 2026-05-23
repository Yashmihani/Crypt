import { useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../utils/contract'

const useNotifications = (account) => {
  const [permission, setPermission] = useState(Notification.permission)
  const [notifications, setNotifications] = useState([])

  const requestPermission = async () => {
    const result = await Notification.requestPermission()
    setPermission(result)
    return result
  }

  const showNotification = useCallback((title, body, icon) => {
    if (permission !== 'granted') return
    const n = new Notification(title, {
      body,
      icon: icon || '/icons.svg',
      badge: '/icons.svg',
      vibrate: [200, 100, 200],
    })
    n.onclick = () => window.focus()
    setNotifications((prev) => [
      { id: Date.now(), title, body, timestamp: Date.now(), read: false },
      ...prev,
    ])
  }, [permission])

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const clearAll = () => setNotifications([])

  useEffect(() => {
    if (!account || permission !== 'granted') return

    const listenForPayments = async () => {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)

        contract.on('PaymentSent', (sender, recipient, amount, message, timestamp) => {
          if (recipient.toLowerCase() === account.toLowerCase()) {
            const matic = parseFloat(ethers.formatEther(amount)).toFixed(4)
            const from  = sender.slice(0, 6) + '...' + sender.slice(-4)
            showNotification(
              '💰 Payment Received!',
              'You received ' + matic + ' MATIC from ' + from + (message ? ' · ' + message : '')
            )
          }
        })

        return () => contract.removeAllListeners('PaymentSent')
      } catch (err) {
        console.error('Notification listener failed:', err)
      }
    }

    listenForPayments()
  }, [account, permission, showNotification])

  return {
    permission,
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
    requestPermission,
    showNotification,
    markAllRead,
    clearAll,
  }
}

export default useNotifications