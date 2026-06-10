// components/OnlineStats.tsx
import { LoadingComponent, ErrorComponent, Title, Paragrapth } from 'shared/ui';
import { useOnlineStats } from '../hooks/useOnlineStats';

import s from "./online-stats.module.scss"

import { UserCount } from './user-count';

const OnlineStats: React.FC<{ socket: any }> = ({
  socket,
}) => {
  const {
    stats,
    loading,
  } = useOnlineStats(socket);


  if (loading) {
    return <LoadingComponent text="Загрузка статистики..." className={s.loading} />;
  }

  if (!stats) {
    return <ErrorComponent className={s.error} error={new Error("Ошибка! Нет данных!")} />;
  }


  return (
    <div className={s.stats}>
      <Title className={s.stats__title} title='h1'>Статистика онлайн</Title>

      {/* Общая статистика */}
      <div className={s.stats__total}>
        <Title className={s.stats__title} size={2} title='h2'>
          Всего онлайн: <span>
            {stats.international.totalOnline + stats.national.totalOnline}
          </span>
        </Title>
      </div>
      {/* Рулетки */}
      <div className={s.stats__grid}>
        {/* Международная рулетка */}
        <div className={s.stats__card}>
          <Title size={1} title='h3'>🌍 Международная</Title>

          <Paragrapth className={s.stats__paragrapth}>
            👥 В сети: {stats.international.totalOnline}
          </Paragrapth>
          <Paragrapth className={s.stats__paragrapth}>
            ⏳ В очереди: {stats.international.waitingCount}
          </Paragrapth>
          <Paragrapth className={s.stats__paragrapth}>
            💬 В чатах: {stats.international.usersInChat}
          </Paragrapth>
          <Paragrapth className={s.stats__paragrapth}>
            🏠 Комнат: {stats.international.activeRoomsCount}
          </Paragrapth>
        </div>

        {/* Национальная рулетка */}
        <div className={s.stats__card}>
          <Title size={1} title='h3'>🏳️ Национальная</Title>

          <Paragrapth className={s.stats__paragrapth}>
            👥 В сети: {stats.national.totalOnline}
          </Paragrapth>
          <Paragrapth className={s.stats__paragrapth}>
            ⏳ В очереди: {stats.national.waitingCount}
          </Paragrapth>
          <Paragrapth className={s.stats__paragrapth}>
            💬 В чатах: {stats.national.usersInChat}
          </Paragrapth>
          <Paragrapth className={s.stats__paragrapth}>
            🏠 Комнат: {stats.national.activeRoomsCount}
          </Paragrapth>
        </div>
      </div>


      {/* Статистика для админа */}
      <UserCount />
    </div>
  );
};

export default OnlineStats;