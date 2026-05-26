import React, { useState } from 'react'
import { shortenAddress } from '../utils/ethereum'
import { toast } from 'react-toastify'
import { QRCodeSVG } from 'qrcode.react'

const WalletInfo = ({ account, balance, onDisconnect, onRefresh, darkMode, onNavigate }) => {
  const [showQR, setShowQR] = useState(false)

  const copyAddress = () => {
    navigator.clipboard.writeText(account)
    toast.success('Address copied!')
  }

  const card  = darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200 shadow'
  const inner = darkMode ? 'bg-gray-800' : 'bg-gray-100'
  const label = darkMode ? 'text-gray-400' : 'text-gray-500'
  const value = darkMode ? 'text-white'   : 'text-gray-900'

  return (
    <div className={'border rounded-2xl p-6 mb-6 ' + card}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400 text-sm font-medium">Connected</span>
          <span className={label + ' text-xs'}>· Polygon Amoy</span>
        </div>
        <button
          onClick={onDisconnect}
          className={label + ' hover:text-red-400 text-xs transition-colors'}
        >
          Disconnect
        </button>
      </div>

      <div className="text-center my-6">
        <p className={label + ' text-sm mb-1'}>Your balance</p>
        <div className="flex items-center justify-center gap-2">
          <p className={'text-5xl font-bold ' + value}>{balance ?? '0.0000'}</p>
          <span className="text-purple-400 text-xl font-semibold">MATIC</span>
        </div>
        <button
          onClick={onRefresh}
          className={label + ' hover:text-purple-400 transition-colors text-xs mt-2 block mx-auto'}
        >
          Refresh balance
        </button>
      </div>

      <div className={inner + ' rounded-xl p-3 flex items-center justify-between mb-4'}>
        <div>
          <p className={label + ' text-xs mb-0.5'}>Wallet address</p>
          <p className={value + ' font-mono text-sm'}>{shortenAddress(account)}</p>
        </div>
        <button
          onClick={copyAddress}
          className={label + ' hover:text-purple-400 transition-colors p-2 text-sm'}
        >
          Copy
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className={inner + ' rounded-xl p-3 text-center'}>
          <p className={label + ' text-xs'}>Network</p>
          <p className={value + ' text-sm font-medium mt-1'}>Polygon Amoy</p>
        </div>
        <div className={inner + ' rounded-xl p-3 text-center'}>
          <p className={label + ' text-xs'}>Status</p>
          <p className="text-green-400 text-sm font-medium mt-1">Active</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <button
          onClick={() => setShowQR(!showQR)}
          className={
            'flex flex-col items-center gap-1 py-3 rounded-xl border text-xs font-medium transition-all ' +
            (showQR
              ? 'border-purple-500 bg-purple-900 text-purple-300'
              : (darkMode ? 'border-gray-600 bg-gray-800 text-gray-400 hover:border-gray-500' : 'border-gray-300 bg-gray-100 text-gray-500'))
          }
        >
          <span className="text-xl">📷</span>
          <span>My QR</span>
        </button>
        <button
          onClick={() => onNavigate('request')}
          className={
            'flex flex-col items-center gap-1 py-3 rounded-xl border text-xs font-medium transition-all ' +
            (darkMode ? 'border-gray-600 bg-gray-800 text-gray-400 hover:border-gray-500' : 'border-gray-300 bg-gray-100 text-gray-500')
          }
        >
          <span className="text-xl">🔗</span>
          <span>Request</span>
        </button>
        <button
          onClick={() => onNavigate('contacts')}
          className={
            'flex flex-col items-center gap-1 py-3 rounded-xl border text-xs font-medium transition-all ' +
            (darkMode ? 'border-gray-600 bg-gray-800 text-gray-400 hover:border-gray-500' : 'border-gray-300 bg-gray-100 text-gray-500')
          }
        >
          <span className="text-xl">👥</span>
          <span>Contacts</span>
        </button>
      </div>

      {showQR && (
        <div className={'border rounded-xl p-4 ' + (darkMode ? 'border-gray-700' : 'border-gray-200')}>
          <p className={label + ' text-xs text-center mb-3'}>Scan to send MATIC to your wallet</p>
          <div className="flex justify-center mb-3">
            <div className="bg-white p-3 rounded-xl">
              <QRCodeSVG
                value={account}
                size={160}
                bgColor="#ffffff"
                fgColor="#000000"
                level="H"
                includeMargin={true}
              />
            </div>
          </div>
          <div className={inner + ' rounded-xl p-2 text-center'}>
            <p className={value + ' font-mono text-xs break-all'}>{account}</p>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(account)
              toast.success('Address copied!')
            }}
            className="w-full mt-3 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-all"
          >
            Copy Address
          </button>
        </div>
      )}
    </div>
  )
}

export default WalletInfo