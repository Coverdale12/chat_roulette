// components/OnlineStats.tsx
import { useOnlineStats } from '../hooks/useOnlineStats';


interface OnlineStatsProps {
  socket: any;
}

const OnlineStats: React.FC<OnlineStatsProps> = ({
  socket,
}) => {
  const {
    stats,
    loading,
  } = useOnlineStats(socket);


  if (loading) {
    return <div className="stats-loading">Загрузка статистики...</div>;
  }

  if (!stats) {
    return <div className="stats-error">Нет данных</div>;
  }
  

  return (
    <div className="online-stats">
      <h3>Статистика онлайн</h3>

      {/* Общая статистика */}
      <div className="stats-total">
        <span className="stat-value">{stats.international.totalOnline + stats.national.totalOnline }</span>
        <span className="stat-label">всего онлайн</span>
      </div>

      <div className="stats-grid">
        {/* Международная рулетка */}
        <div className="stat-card">
          <h4>🌍 Международная</h4>
          <div className="stat-row">
            <span>👥 В сети:</span>
            <strong>{stats.international.totalOnline}</strong>
          </div>
          <div className="stat-row">
            <span>⏳ В очереди:</span>
            <strong>{stats.international.waitingCount}</strong>
          </div>
          <div className="stat-row">
            <span>💬 В чатах:</span>
            <strong>{stats.international.usersInChat}</strong>
          </div>
          <div className="stat-row">
            <span>🏠 Комнат:</span>
            <strong>{stats.international.activeRoomsCount}</strong>
          </div>
        </div>

        {/* Национальная рулетка */}
        <div className="stat-card">
          <h4>🏳️ Национальная</h4>
          <div className="stat-row">
            <span>👥 В сети:</span>
            <strong>{stats.national.totalOnline}</strong>
          </div>
          <div className="stat-row">
            <span>⏳ В очереди:</span>
            <strong>{stats.national.waitingCount}</strong>
          </div>
          <div className="stat-row">
            <span>💬 В чатах:</span>
            <strong>{stats.national.usersInChat}</strong>
          </div>
          <div className="stat-row">
            <span>🏠 Комнат:</span>
            <strong>{stats.national.activeRoomsCount}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnlineStats;