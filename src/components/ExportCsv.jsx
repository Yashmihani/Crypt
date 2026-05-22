import React, { useState } from 'react'
import { toast } from 'react-toastify'

const ExportCSV = ({ transactions, darkMode }) => {
  const [exporting, setExporting] = useState(false)

  const card  = darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200 shadow'
  const inner = darkMode ? 'bg-gray-800' : 'bg-gray-100'
  const label = darkMode ? 'text-gray-400' : 'text-gray-500'
  const value = darkMode ? 'text-white'   : 'text-gray-900'

  const exportCSV = () => {
    if (transactions.length === 0) {
      toast.error('No transactions to export')
      return
    }
    setExporting(true)
    try {
      const headers = ['Date', 'Time', 'Recipient', 'Amount', 'Token', 'Category', 'Message', 'TxHash', 'PolygonScan']
      const rows = transactions.map((tx) => {
        const date = new Date(tx.timestamp)
        return [
          date.toLocaleDateString(),
          date.toLocaleTimeString(),
          tx.recipient,
          tx.amount,
          tx.token || 'MATIC',
          tx.category || 'other',
          '"' + (tx.message || '').replace(/"/g, '""') + '"',
          tx.hash,
          'https://amoy.polygonscan.com/tx/' + tx.hash,
        ].join(',')
      })
      const csv = [headers.join(','), ...rows].join('\n')
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'cryptpay-transactions-' + new Date().toISOString().slice(0, 10) + '.csv'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      toast.success('Exported ' + transactions.length + ' transactions!')
    } catch (err) {
      toast.error('Export failed')
    } finally {
      setExporting(false)
    }
  }

  const stats = {
    total: transactions.length,
    totalMatic: transactions
      .filter((tx) => (tx.token || 'MATIC') === 'MATIC')
      .reduce((sum, tx) => sum + parseFloat(tx.amount), 0).toFixed(4),
    totalUsdc: transactions
      .filter((tx) => tx.token === 'USDC')
      .reduce((sum, tx) => sum + parseFloat(tx.amount), 0).toFixed(2),
    categories: [...new Set(transactions.map((tx) => tx.category || 'other'))].length,
  }

  return (
    <div className={'border rounded-2xl p-6 mb-6 ' + card}>
      <h2 className={'text-lg font-semibold mb-1 ' + value}>Export Data</h2>
      <p className={label + ' text-xs mb-4'}>Download your transaction history</p>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className={inner + ' rounded-xl p-3 text-center'}>
          <p className={label + ' text-xs mb-1'}>Total Transactions</p>
          <p className={'text-2xl font-bold ' + value}>{stats.total}</p>
        </div>
        <div className={inner + ' rounded-xl p-3 text-center'}>
          <p className={label + ' text-xs mb-1'}>Categories Used</p>
          <p className={'text-2xl font-bold ' + value}>{stats.categories}</p>
        </div>
        <div className={inner + ' rounded-xl p-3 text-center'}>
          <p className={label + ' text-xs mb-1'}>Total MATIC Sent</p>
          <p className="text-2xl font-bold text-purple-400">{stats.totalMatic}</p>
        </div>
        <div className={inner + ' rounded-xl p-3 text-center'}>
          <p className={label + ' text-xs mb-1'}>Total USDC Sent</p>
          <p className="text-2xl font-bold text-green-400">{stats.totalUsdc}</p>
        </div>
      </div>

      <div className={inner + ' rounded-xl p-4 mb-4'}>
        <p className={value + ' text-sm font-medium mb-2'}>CSV includes:</p>
        <div className="space-y-1">
          {['Date and time', 'Recipient address', 'Amount and token', 'Category and message', 'Transaction hash', 'PolygonScan link'].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <span className="text-green-400 text-xs">✓</span>
              <span className={label + ' text-xs'}>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={exportCSV}
        disabled={exporting || transactions.length === 0}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
      >
        {exporting ? (
          'Exporting...'
        ) : (
          <>
            <span>📥</span>
            <span>
              {transactions.length === 0
                ? 'No transactions yet'
                : 'Export ' + transactions.length + ' transactions to CSV'}
            </span>
          </>
        )}
      </button>

      {transactions.length > 0 && (
        <p className={label + ' text-xs text-center mt-3'}>
          Opens in Excel, Google Sheets, or any spreadsheet app
        </p>
      )}
    </div>
  )
}

export default ExportCSV