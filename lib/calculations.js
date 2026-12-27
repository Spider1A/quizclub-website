export function getTot(player) {
  return (player.r1 ?? 0) + (player.r2 ?? 0);
}

export function medaille(total) {
  if (total >= 35) return 'goud';
  if (total >= 30) return 'zilver';
  if (total >= 25) return 'brons';
  return '';
}

export function winnaar(players) {
  return players.reduce((winner, player) => {
    if (!winner) return player;
    const total = getTot(player);
    const winnerTotal = getTot(winner);
    if (total > winnerTotal || (total === winnerTotal && (player.r2 ?? 0) > (winner.r2 ?? 0))) {
      return player;
    }
    return winner;
  }, null);
}

export function gemiddelde(players) {
  if (players.length === 0) return 0;
  return players.reduce((sum, player) => sum + getTot(player), 0) / players.length;
}

export function aantalGeslaagden(players) {
  return players.filter((player) => getTot(player) >= 20).length;
}
