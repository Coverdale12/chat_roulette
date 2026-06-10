import Chat from "features/chat"
import { SocketProvider } from "shared/hooks"


export default function ChatPage() {
  return (
    <SocketProvider>
      <main className="content">
        <Chat />
      </main>
    </SocketProvider>
  )
}