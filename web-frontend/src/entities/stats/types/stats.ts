

export interface RouletteStats {
  international: {
    totalOnline: number;
    waitingCount: number;
    usersInChat: number;
    activeRoomsCount: number;
  };
  national: {
    totalOnline: number;
    waitingCount: number;
    usersInChat: number;
    activeRoomsCount: number;
  };
}