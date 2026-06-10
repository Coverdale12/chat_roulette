import OnlineStats from "features/online-stats"
import { useSocket } from "shared/hooks"

export default function StatsPage() {
  const { socket } = useSocket()

  return (
    <main className="content">
      <OnlineStats socket={socket} />
    </main>
  )
}
