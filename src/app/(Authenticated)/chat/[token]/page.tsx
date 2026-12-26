'use client'

import { useParams } from 'next/navigation'

export default function ChatPage() {
  const { token } = useParams<{ token: string }>()

  return (
    <div>
      <h1>Chat</h1>
      <p>Token recebido: {token}</p>
    </div>
  )
}
