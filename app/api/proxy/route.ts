// app/api/proxy/route.ts - Proxy API pour contourner Mixed Content
import { NextRequest, NextResponse } from 'next/server'

const VPS_API = 'http://82.25.112.179:3003/api'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || '/health'
  
  try {
    const res = await fetch(`${VPS_API}${path}`)
    const data = await res.json()
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json({ error: 'VPS unreachable' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const path = searchParams.get('path') || '/'
  const body = await request.json()
  
  try {
    const res = await fetch(`${VPS_API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    const data = await res.json()
    return NextResponse.json(data)
  } catch (e) {
    return NextResponse.json({ error: 'VPS unreachable' }, { status: 500 })
  }
}
