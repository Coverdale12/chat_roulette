import OnlineStats from "features/onlineStats"
import { useSocket } from "shared/hooks/useSocket"

export default function StatsPage() {
  const { socket } = useSocket()

  return (
    <main className="content">
      <OnlineStats socket={socket} />
    </main>
  )
}
