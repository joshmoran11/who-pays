
import { Product } from './types';

export const SWEEPSTAKES = {
  winnersCount: 5,
  prizePerWinnerUsd: 100,
  drawingDateUtc: '2026-02-01T00:00:00Z',
};

export const sweepstakesPrizeLabel = () =>
  `${SWEEPSTAKES.winnersCount} winners of $${SWEEPSTAKES.prizePerWinnerUsd}`;

export const STORE_PRODUCTS: Product[] = [
  {
    id: "quick-entry-25",
    title: "Quick Entry Bundle",
    priceUsd: 25,
    tickets: 500,
    multiplier: 20,
    image: "https://picsum.photos/seed/entries1/400/400",
    gallery: ["https://picsum.photos/seed/entries1/400/400", "https://picsum.photos/seed/digital1/400/400"],
    category: "bundle",
    description: "Includes digital downloads and discount code.",
    bullets: ["6 digital posters", "High resolution", "10% off discount code"],
    notes: ["No refunds on digital products.", "Discount code not valid on other quick entry products."],
  },
  {
    id: "pro-pack-100",
    title: "Pro Entry Pack",
    priceUsd: 100,
    tickets: 3000,
    multiplier: 30,
    image: "https://picsum.photos/seed/entries2/400/400",
    category: "bundle",
    description: "Our most popular bundle for serious collectors.",
    bullets: ["Premium digital set", "Early access to next drop", "3,000 Entries"],
  },
  {
    id: "wp-hoodie",
    title: "WP Hoodie",
    priceUsd: 45,
    tickets: 3600,
    multiplier: 80,
    image: "https://picsum.photos/seed/hoodie/400/400",
    gallery: ["https://picsum.photos/seed/hoodie/400/400", "https://picsum.photos/seed/hoodieback/400/400"],
    category: "merch",
    description: "Our flagship premium heavyweight cotton hoodie.",
    bullets: ["Heavyweight 400GSM", "Puff print logo", "Oversized fit"],
    notes: ["Ships in 3-5 days.", "Limited edition."],
  },
  {
    id: "wp-cap",
    title: "WP Cap",
    priceUsd: 25,
    tickets: 1000,
    multiplier: 40,
    image: "https://picsum.photos/seed/cap/400/400",
    category: "merch",
    description: "The classic 6-panel fit in midnight navy.",
    bullets: ["Adjustable strap", "Embroidered logo", "100% Cotton"],
  }
];

export const VIP_TIERS = [
  {
    id: 'vip-bronze',
    name: 'Bronze',
    price: 19,
    tickets: 250,
    benefits: [
      '250 sweepstakes tickets per month',
      'Cannot be redeemed for merchandise',
      'Included in every drawing'
    ]
  },
  {
    id: 'vip-silver',
    name: 'Silver',
    price: 39,
    tickets: 700,
    benefits: [
      '700 sweepstakes tickets per month',
      'Cannot be redeemed for merchandise',
      '5% off merch',
      'Included in every drawing'
    ]
  },
  {
    id: 'vip-gold',
    name: 'Gold',
    price: 79,
    tickets: 1800,
    benefits: [
      '1,800 sweepstakes tickets per month',
      'Cannot be redeemed for merchandise',
      '10% off merch',
      'Early access to limited drops',
      'Included in every drawing'
    ]
  }
];
