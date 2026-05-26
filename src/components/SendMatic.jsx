import React, { useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import { sendPaymentContract } from '../utils/contract'
import { getProviderAndSigner } from '../utils/ethereum'
import { toast } from 'react-toastify'

const CATEGORIES = [
  { id: 'food',     label: 'Food',     icon: '🍕' },
  { id: 'rent',     label: 'Rent',     icon: '🏠' },
  { id: 'work',     label: 'Work',     icon: '💼' },
  { id: 'personal', label: 'Personal', icon: '👤' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️' },
  { id: 'other',    label: 'Other',    icon: '📦' },
]

const SPEEDS = [
  { id: 'slow',   label: 'Slow',   icon: '⚡', multiplier: 0.8, time: '~30s' },
  { id: 'normal', label: 'Normal', icon: '🚀', multiplier: 1.0, time: '~15s' },
  { id: 'fast',   label: 'Fast',   icon: '🔥', multiplier: 1.5, time: '~5s'  },
]

const TOKENS = [
  { id: 'matic', label: 'MATIC', icon: '🟣', symbol: 'MATIC', isNative: true  },
  { id: 'usdc',  label: 'USDC',  icon: '💵', symbol: 'USDC',  isNative: false,
    address: '0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582' },
]

const USDC_ABI = [
  'function transfer(address to, uint256 amount) returns (bool)',
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
]

const SendMatic = ({ onTransactionSent, darkMode, selectedContact, onClearContact }) => {
  const [recipient, setRecipient]       = useState('')
  const [resolvedAddress, setResolvedAddress] = useState('')
  const [ensName, setEnsName]           = useState('')
  const [ensStatus, setEnsStatus]       = useState('')
  const [amount, setAmount]             = useState('')
  const [message, setMessage]           = useState('')
  const [category, setCategory]         = useState('other')
  const [speed, setSpeed]               = useState('normal')
  const [token, setToken]               = useState('matic')
  const [gasFee, setGasFee]             = useState(null)
  const [usdcBalance, setUsdcBalance]   = useState(null)
  const [isSending, setIsSending]       = useState(false)
  const [txHash, setTxHash]             = useState(null)

  const card  = darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200 shadow'
  const inner = darkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'
  const label = darkMode ? 'text-gray-400' : 'text-gray-500'
  const value = darkMode ? 'text-white'   : 'text-gray-900'

  useEffect(() => {
    if (selectedContact) {
      setRecipient(selectedContact.address)
      setMessage('Payment to ' + selectedContact.name)
      setResolvedAddress(selectedContact.address)
    }
  }, [selectedContact])

  useEffect(() => {
    const fetchUsdcBalance = async () => {
      try {
        const { signer } = await getProviderAndSigner()
        const usdc = new ethers.Contract(TOKENS[1].address, USDC_ABI, signer)
        const bal = await usdc.balanceOf(await signer.getAddress())
        setUsdcBalance(parseFloat(ethers.formatUnits(bal, 6)).toFixed(2))
      } catch (err) {
        setUsdcBalance('0.00')
      }
    }
    fetchUsdcBalance()
  }, [])

  const resolveENS = useCallback(async (input) => {
    if (!input || !input.endsWith('.eth')) {
      setResolvedAddress(input)
      setEnsName('')
      setEnsStatus('')
      return
    }
    setEnsStatus('resolving')
    try {
      const mainnetProvider = new ethers.JsonRpcProvider(
        'https://eth-mainnet.g.alchemy.com/v2/demo'
      )
      const address = await mainnetProvider.resolveName(input)
      if (address) {
        setResolvedAddress(address)
        setEnsName(input)
        setEnsStatus('resolved')
        toast.success('ENS resolved: ' + address.slice(0, 6) + '...' + address.slice(-4))
      } else {
        setResolvedAddress('')
        setEnsStatus('not_found')
        toast.error('ENS name not found')
      }
    } catch (err) {
      setResolvedAddress('')
      setEnsStatus('error')
      toast.error('ENS resolution failed')
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (recipient) resolveENS(recipient)
    }, 800)
    return () => clearTimeout(timer)
  }, [recipient, resolveENS])

  useEffect(() => {
    const estimateGas = async () => {
      const addr = resolvedAddress || recipient
      if (!addr || !amount || !ethers.isAddress(addr)) {
        setGasFee(null)
        return
      }
      try {
        const { provider } = await getProviderAndSigner()
        const feeData = await provider.getFeeData()
        const gasLimit = BigInt(token === 'matic' ? 100000 : 100000)
        const selectedSpd = SPEEDS.find((s) => s.id === speed)
        const multiplier = BigInt(Math.round(selectedSpd.multiplier * 100))
        const fee = (feeData.gasPrice * gasLimit * multiplier) / BigInt(100)
        setGasFee(parseFloat(ethers.formatEther(fee)).toFixed(6))
      } catch (err) {
        setGasFee(null)
      }
    }
    estimateGas()
  }, [recipient, resolvedAddress, amount, speed, token])

  const sendToken = async () => {
    const finalAddress = resolvedAddress || recipient
    if (!finalAddress || !amount) {
      toast.error('Please fill in all fields')
      return
    }
    if (!ethers.isAddress(finalAddress)) {
      toast.error('Invalid wallet address or ENS name')
      return
    }
    if (parseFloat(amount) <= 0) {
      toast.error('Amount must be greater than 0')
      return
    }
    setIsSending(true)
    setTxHash(null)
    try {
      const { signer, provider } = await getProviderAndSigner()
      const feeData = await provider.getFeeData()
      const selectedSpd = SPEEDS.find((s) => s.id === speed)
      const gasPrice = BigInt(Math.round(Number(feeData.gasPrice) * selectedSpd.multiplier))
      let tx

      if (token === 'matic') {
        tx = await sendPaymentContract(finalAddress, amount, message || 'Payment', gasPrice)
      } else {
        const usdc = new ethers.Contract(TOKENS[1].address, USDC_ABI, signer)
        tx = await usdc.transfer(finalAddress, ethers.parseUnits(amount, 6), { gasPrice })
        await tx.wait(1)
      }

      toast.success('Payment confirmed!')
      setTxHash(tx.hash)
      onTransactionSent(tx.hash, finalAddress, amount, message || 'Payment', category, token.toUpperCase())
      setRecipient('')
      setResolvedAddress('')
      setEnsName('')
      setEnsStatus('')
      setAmount('')
      setMessage('')
      setCategory('other')
      setSpeed('normal')
      if (onClearContact) onClearContact()
    } catch (err) {
      if (err.code === 4001) {
        toast.error('Rejected by user')
      } else {
        toast.error('Transaction failed')
      }
    } finally {
      setIsSending(false)
    }
  }

  const selectedToken = TOKENS.find((t) => t.id === token)

  const getENSIndicator = () => {
    if (ensStatus === 'resolving') return <span className="text-yellow-400 text-xs">🔍 Resolving...</span>
    if (ensStatus === 'resolved')  return <span className="text-green-400 text-xs">✅ {resolvedAddress.slice(0, 6) + '...' + resolvedAddress.slice(-4)}</span>
    if (ensStatus === 'not_found') return <span className="text-red-400 text-xs">❌ ENS not found</span>
    return null
  }

  return (
    <div className={'border rounded-2xl p-6 mb-6 ' + card}>
      <h2 className={'text-lg font-semibold mb-4 ' + value}>Send</h2>

      {selectedContact && (
        <div className="bg-purple-900 border border-purple-700 rounded-xl p-3 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-xs">
              {selectedContact.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-white text-sm font-medium">{selectedContact.name}</p>
              <p className="text-purple-300 text-xs font-mono">
                {selectedContact.address.slice(0, 6) + '...' + selectedContact.address.slice(-4)}
              </p>
            </div>
          </div>
          <button onClick={onClearContact} className="text-purple-400 hover:text-white text-xs">Clear</button>
        </div>
      )}

      <div className="mb-4">
        <label className={label + ' text-xs mb-2 block'}>Select token</label>
        <div className="grid grid-cols-2 gap-2">
          {TOKENS.map((t) => (
            <button
              key={t.id}
              onClick={() => setToken(t.id)}
              className={
                'flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all ' +
                (token === t.id
                  ? 'border-purple-500 bg-purple-900 text-purple-300'
                  : (darkMode ? 'border-gray-600 bg-gray-800 text-gray-400' : 'border-gray-300 bg-gray-100 text-gray-500'))
              }
            >
              <span className="text-xl">{t.icon}</span>
              <div className="text-left">
                <p className="font-semibold">{t.label}</p>
                {t.id === 'usdc' && usdcBalance && (
                  <p className="text-xs opacity-70">{usdcBalance} USDC</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <label className={label + ' text-xs'}>Recipient address or ENS</label>
          {getENSIndicator()}
        </div>
        <input
          type="text"
          placeholder="0x... or vitalik.eth"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          className={'w-full border rounded-xl px-4 py-3 text-sm outline-none font-mono ' + inner + ' ' + value}
        />
        <p className={label + ' text-xs mt-1'}>
          Supports ENS names like vitalik.eth
        </p>
      </div>

      <div className="mb-4">
        <label className={label + ' text-xs mb-1 block'}>Amount ({selectedToken.symbol})</label>
        <input
          type="number"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={'w-full border rounded-xl px-4 py-3 text-sm outline-none ' + inner + ' ' + value}
        />
      </div>

      <div className="mb-4">
        <label className={label + ' text-xs mb-1 block'}>Message (optional)</label>
        <input
          type="text"
          placeholder="Payment for..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={'w-full border rounded-xl px-4 py-3 text-sm outline-none ' + inner + ' ' + value}
        />
      </div>

      <div className="mb-4">
        <label className={label + ' text-xs mb-2 block'}>Category</label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={
                'flex flex-col items-center gap-1 py-2 px-3 rounded-xl border text-xs font-medium transition-all ' +
                (category === cat.id
                  ? 'border-purple-500 bg-purple-900 text-purple-300'
                  : (darkMode ? 'border-gray-600 bg-gray-800 text-gray-400' : 'border-gray-300 bg-gray-100 text-gray-500'))
              }
            >
              <span className="text-lg">{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label className={label + ' text-xs mb-2 block'}>Transaction speed</label>
        <div className="grid grid-cols-3 gap-2">
          {SPEEDS.map((spd) => (
            <button
              key={spd.id}
              onClick={() => setSpeed(spd.id)}
              className={
                'flex flex-col items-center gap-1 py-3 px-2 rounded-xl border text-xs font-medium transition-all ' +
                (speed === spd.id
                  ? 'border-purple-500 bg-purple-900 text-purple-300'
                  : (darkMode ? 'border-gray-600 bg-gray-800 text-gray-400' : 'border-gray-300 bg-gray-100 text-gray-500'))
              }
            >
              <span className="text-lg">{spd.icon}</span>
              <span className="font-semibold">{spd.label}</span>
              <span>{spd.time}</span>
            </button>
          ))}
        </div>
        {gasFee && (
          <div className={'mt-3 p-3 rounded-xl flex items-center justify-between ' + (darkMode ? 'bg-gray-800' : 'bg-gray-100')}>
            <div className="flex items-center gap-2">
              <span className="text-sm">⛽</span>
              <span className={label + ' text-xs'}>Estimated gas fee</span>
            </div>
            <span className={value + ' text-xs font-mono'}>{gasFee} MATIC</span>
          </div>
        )}
      </div>

      <button
        onClick={sendToken}
        disabled={isSending || ensStatus === 'resolving'}
        className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900 text-white font-semibold py-4 rounded-xl transition-all"
      >
        {isSending ? 'Sending...' : ensStatus === 'resolving' ? 'Resolving ENS...' : 'Send ' + selectedToken.symbol}
      </button>

      {txHash && (
        <div className={'mt-4 p-3 rounded-xl ' + (darkMode ? 'bg-gray-800' : 'bg-gray-100')}>
          <p className={label + ' text-xs mb-1'}>Transaction hash</p>
          <a
            href={'https://amoy.polygonscan.com/tx/' + txHash}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 text-xs font-mono hover:underline break-all"
          >
            {txHash}
          </a>
        </div>
      )}
    </div>
  )
}

export default SendMatic