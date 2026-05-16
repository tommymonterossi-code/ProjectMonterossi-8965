// ScoutID Autumn pricing config
// Plans: free (10 players, 5 matches) | pro (unlimited)
export default {
  products: [
    {
      id: "free",
      name: "Free",
      prices: [],
      features: [
        { id: "players_limit", value: 10 },
        { id: "matches_limit", value: 5 },
      ],
    },
    {
      id: "pro",
      name: "Pro",
      prices: [
        {
          id: "pro_monthly",
          billing_period: "month",
          price: 900,
          currency: "eur",
        },
      ],
      features: [
        { id: "players_limit", value: -1, unlimited: true },
        { id: "matches_limit", value: -1, unlimited: true },
      ],
    },
  ],
  features: [
    { id: "players_limit", name: "Players limit", type: "metered", consumable: false },
    { id: "matches_limit", name: "Matches limit", type: "metered", consumable: false },
  ],
};
