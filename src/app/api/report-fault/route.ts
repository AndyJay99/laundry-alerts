import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createClient } from '@supabase/supabase-js'

const resend = new Resend(process.env.RESEND_API_KEY)

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const { machineNumber, issue } = await req.json()

    if (!machineNumber || !issue) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const businessName = 'Love2Laundry Moorabbin'

    // Save to Supabase
    const { error } = await supabase.from('fault_reports').insert([
      {
        machine_number: machineNumber,
        issue,
        status: 'OPEN',
      },
    ])

    if (error) {
      console.error(error)
      return NextResponse.json({ error: 'Database error' }, { status: 500 })
    }

    // Email recipients
    const recipients =
      process.env.ALERT_EMAIL_TO?.split(',').map((e) => e.trim()) || []

    // Send email
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: recipients,
      subject: `🚨 ${machineNumber} issue reported`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111;">
          <h2 style="margin-bottom: 8px;">🚨 Machine Fault Reported</h2>

          <p style="margin: 0 0 16px 0; color: #555;">
            ${businessName}
          </p>

          <div style="border: 1px solid #eee; border-radius: 8px; padding: 16px;">
            <p><strong>Machine:</strong> ${machineNumber}</p>
            <p><strong>Issue:</strong> ${issue}</p>
            <p><strong>Reported:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Status:</strong> OPEN</p>
          </div>

          <p style="margin-top: 16px; font-size: 12px; color: #888;">
            This alert was generated automatically.
          </p>
        </div>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}