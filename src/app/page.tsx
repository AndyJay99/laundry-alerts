'use client'

import { FormEvent, useState } from 'react'

const machines = [
  'Washer 1',
  'Washer 2',
  'Washer 3',
  'Washer 4',
  'Washer 5',
  'Washer 6',
  'Washer 7',
  'Washer 8',
  'Washer 9',
  'Washer 10',
  'Dryer 1',
  'Dryer 2',
  'Dryer 3',
  'Dryer 4',
  'Dryer 5',
  'Dryer 6',
  'Dryer 7',
  'Dryer 8',
  'Dryer 9',
  'Dog Wash',
  'Coin Machine',
]

export default function Home() {
  const [machineNumber, setMachineNumber] = useState('')
  const [issue, setIssue] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setIsError(false)

    try {
      const res = await fetch('/api/report-fault', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          machineNumber,
          issue,
        }),
      })

      const text = await res.text()
      let data: { error?: string; success?: boolean } = {}

      try {
        data = JSON.parse(text)
      } catch {
        throw new Error('Server returned an unexpected response.')
      }

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong.')
      }

      setMessage('Thanks. Your report has been sent to our team.')
      setMachineNumber('')
      setIssue('')
    } catch (error) {
      setIsError(true)
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-white px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-lg">
        <div className="mb-8 text-center">
          <img
            src="/logo.svg"
            alt="Love2Laundry"
            className="mx-auto mb-6 h-12 w-auto"
          />

          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Report a Machine Issue
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Self Service Laundry • Moorabbin
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-slate-50 px-6 py-4">
            <p className="text-sm font-medium text-slate-800">Quick fault report</p>
            <p className="mt-1 text-sm text-slate-500">
              Let us know which machine has a problem and what happened.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
            <div>
              <label htmlFor="machine" className="mb-2 block text-sm font-medium text-slate-800">
                Machine
              </label>
              <select
                id="machine"
                value={machineNumber}
                onChange={(e) => setMachineNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              >
                <option value="">Select a machine</option>
                {machines.map((machine) => (
                  <option key={machine} value={machine}>
                    {machine}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="issue" className="mb-2 block text-sm font-medium text-slate-800">
                What is the issue?
              </label>
              <textarea
                id="issue"
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                className="min-h-[140px] w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Example: Machine took payment but did not start."
                required
              />
              <p className="mt-2 text-xs text-slate-500">
                Please include anything helpful, like a payment issue, unusual noise, leak, or error
                message.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Submitting...' : 'Submit Report'}
            </button>

            {message ? (
              <div
                className={`rounded-2xl border px-4 py-3 text-sm ${
                  isError
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                {message}
              </div>
            ) : null}
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          Thank you for letting us know. Our team will review the issue as soon as possible.
        </p>
      </div>
    </main>
  )
}