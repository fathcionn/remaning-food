export interface ImpactInput {
  deals: number;
  money: number;
}

export interface Badge {
  id: 'firstDeal' | 'tenDeals' | 'saver' | 'regular';
  emoji: string;
  earned: boolean;
}

// Earned badges derived from the user's buying activity. Labels live in i18n (badges.<id>).
export function computeBadges(i: ImpactInput): Badge[] {
  return [
    { id: 'firstDeal', emoji: '🥇', earned: i.deals >= 1 },
    { id: 'tenDeals', emoji: '🏅', earned: i.deals >= 10 },
    { id: 'saver', emoji: '💰', earned: i.money >= 100 },
    { id: 'regular', emoji: '⭐', earned: i.deals >= 25 },
  ];
}
