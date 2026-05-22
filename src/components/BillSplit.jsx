import React, { useState } from 'react'
import { ethers } from 'ethers'
import { sendPaymentContract } from '../utils/contract'
import { toast } from 'react-toastify'

const BillSplit = ({ account, darkMode }) => {
  const [billName, setBillName]   = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [members, setMembers]     = useState([{ name: '', address: '' }])
  const [bills, setBills]         = useState([])
  const [showForm, setShowForm]   = useState(false)
  const [settling, setSettling]   = useState(null)

  const card  = darkMode ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200 shadow'
  const inner = darkMode ? 'bg-gray-800 border-gray-600' : 'bg-gray-100 border-gray-300'
  const label = darkMode ? 'text-gray-400' : 'text-gray-500'
  const value = darkMode ? 'text-white'   : 'text-gray-900'
  const itemBg = darkMode ? 'bg-gray-800' : 'bg-gray-50 border border-gray-200'

  const addMember = () => {
    setMembers([...members, { name: '', address: '' }])
  }

  const removeMember = (index) => {
    if (members.length === 1) return
    setMembers(members.filter((_, i) => i !== index))
  }

  const updateMember = (index, field, val) => {
    const updated = [...members]
    updated[index][field] = val
    setMembers(updated)
  }

  const createBill = () => {
    if (!billName.trim()) {
      toast.error('Please enter a bill name')
      return
    }
    if (!totalAmount || parseFloat(totalAmount) <= 0) {
      toast.error('Please enter a valid amount')
      return
    }
    const validMembers = members.filter((m) => m.name.trim() && m.address.trim())
    if (validMembers.length === 0) {
      toast.error('Please add at least one member')
      return
    }
    for (const m of validMembers) {
      if (!ethers.isAddress(m.address)) {
        toast.error('Invalid address for ' + m.name)
        return
      }
    }
    const splitAmount = (parseFloat(totalAmount) / (validMembers.length + 1)).toFixed(6)
    const newBill = {
      id: Date.now(),
      name: billName,
      total: totalAmount,
      splitAmount,
      members: validMembers.map((m) => ({ ...m, settled: false })),
      timestamp: Date.now(),
    }
    setBills([newBill, ...bills])
    setBillName('')
    setTotalAmount('')
    setMembers([{ name: '', address: '' }])
    setShowForm(false)
    toast.success('Bill created!')
  }

  const settleMember = async (billId, memberIndex, address, amount) => {
    setSettling(billId + '-' + memberIndex)
    try {
      await sendPaymentContract(address, amount, 'Bill split settlement')
      setBills((prev) => prev.map((bill) => {
        if (bill.id !== billId) return bill
        const updatedMembers = [...bill.members]
        updatedMembers[memberIndex] = { ...updatedMembers[memberIndex], settled: true }
        return { ...bill, members: updatedMembers }
      }))
      toast.success('Settlement sent!')
    } catch (err) {
      if (err.code === 4001) {
        toast.error('Rejected by user')
      } else {
        toast.error('Settlement failed')
      }
    } finally {
      setSettling(null)
    }
  }

  const deleteBill = (id) => {
    setBills(bills.filter((b) => b.id !== id))
    toast.success('Bill deleted')
  }

  return (
    <div className={'border rounded-2xl p-6 mb-6 ' + card}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className={'text-lg font-semibold ' + value}>Bill Split</h2>
          <p className={label + ' text-xs'}>Split expenses with friends</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all"
        >
          {showForm ? 'Cancel' : '+ New Bill'}
        </button>
      </div>

      {showForm && (
        <div className={'border rounded-xl p-4 mb-4 ' + inner}>
          <p className={value + ' text-sm font-medium mb-3'}>New Bill</p>

          <div className="mb-3">
            <label className={label + ' text-xs mb-1 block'}>Bill name</label>
            <input
              type="text"
              placeholder="Dinner, Trip, Rent..."
              value={billName}
              onChange={(e) => setBillName(e.target.value)}
              className={'w-full border rounded-xl px-4 py-3 text-sm outline-none ' + inner + ' ' + value}
            />
          </div>

          <div className="mb-4">
            <label className={label + ' text-xs mb-1 block'}>Total amount (MATIC)</label>
            <input
              type="number"
              placeholder="0.00"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              className={'w-full border rounded-xl px-4 py-3 text-sm outline-none ' + inner + ' ' + value}
            />
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className={label + ' text-xs'}>Members (who owes you)</label>
              <button
                onClick={addMember}
                className="text-purple-400 text-xs hover:text-purple-300"
              >
                + Add member
              </button>
            </div>
            <div className="space-y-2">
              {members.map((member, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Name"
                    value={member.name}
                    onChange={(e) => updateMember(index, 'name', e.target.value)}
                    className={'border rounded-xl px-3 py-2 text-sm outline-none w-1/3 ' + inner + ' ' + value}
                  />
                  <input
                    type="text"
                    placeholder="0x..."
                    value={member.address}
                    onChange={(e) => updateMember(index, 'address', e.target.value)}
                    className={'border rounded-xl px-3 py-2 text-sm outline-none flex-1 font-mono ' + inner + ' ' + value}
                  />
                  <button
                    onClick={() => removeMember(index)}
                    className="text-red-400 hover:text-red-300 px-2 text-sm"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {totalAmount && members.filter((m) => m.name).length > 0 && (
            <div className={'p-3 rounded-xl mb-4 ' + (darkMode ? 'bg-gray-700' : 'bg-gray-200')}>
              <p className={label + ' text-xs mb-1'}>Each person owes</p>
              <p className="text-purple-400 font-bold text-lg">
                {(parseFloat(totalAmount) / (members.filter((m) => m.name).length + 1)).toFixed(6)} MATIC
              </p>
              <p className={label + ' text-xs'}>
                Split {members.filter((m) => m.name).length + 1} ways (including you)
              </p>
            </div>
          )}

          <button
            onClick={createBill}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition-all text-sm"
          >
            Create Bill
          </button>
        </div>
      )}

      {bills.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-3xl mb-2">🧾</p>
          <p className={label + ' text-sm'}>No bills yet</p>
          <p className={label + ' text-xs mt-1'}>Create a bill to split expenses</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bills.map((bill) => {
            const settledCount = bill.members.filter((m) => m.settled).length
            const allSettled = settledCount === bill.members.length
            return (
              <div key={bill.id} className={itemBg + ' rounded-xl p-4'}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className={value + ' font-semibold'}>{bill.name}</p>
                    <p className={label + ' text-xs'}>
                      Total: {bill.total} MATIC · Each: {bill.splitAmount} MATIC
                    </p>
                    <p className={label + ' text-xs'}>
                      {settledCount}/{bill.members.length} settled
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {allSettled && (
                      <span className="text-green-400 text-xs font-semibold">✅ Done</span>
                    )}
                    <button
                      onClick={() => deleteBill(bill.id)}
                      className="text-red-400 hover:text-red-300 text-xs"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {bill.members.map((member, mIndex) => (
                    <div
                      key={mIndex}
                      className={
                        'flex items-center justify-between p-2 rounded-lg ' +
                        (member.settled
                          ? (darkMode ? 'bg-green-900/30' : 'bg-green-50')
                          : (darkMode ? 'bg-gray-700' : 'bg-white border border-gray-200'))
                      }
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-purple-700 flex items-center justify-center text-white text-xs font-bold">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className={value + ' text-xs font-medium'}>{member.name}</p>
                          <p className={label + ' text-xs font-mono'}>
                            {member.address.slice(0, 6) + '...' + member.address.slice(-4)}
                          </p>
                        </div>
                      </div>
                      {member.settled ? (
                        <span className="text-green-400 text-xs font-semibold">Settled ✓</span>
                      ) : (
                        <button
                          onClick={() => settleMember(bill.id, mIndex, member.address, bill.splitAmount)}
                          disabled={settling === bill.id + '-' + mIndex}
                          className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                        >
                          {settling === bill.id + '-' + mIndex ? 'Sending...' : 'Settle ' + bill.splitAmount}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default BillSplit