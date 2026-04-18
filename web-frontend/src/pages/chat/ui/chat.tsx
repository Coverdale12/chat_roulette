import Chat from "features/chat"
import { SocketProvider } from "shared/hooks/useSocket/context/SocketContext"


export default function ChatPage() {
  return (
    <SocketProvider>
      <main className="content">
        <Chat />
      </main>
    </SocketProvider>
  )
}