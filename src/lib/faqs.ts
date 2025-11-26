export type FAQ = { question: string; answer: string; tags: string[] }

export const FAQS: FAQ[] = [
  {
    question: 'Shipping speed and options',
    answer: 'Fast shipping with free standard delivery. Orders typically ship within 1–2 business days when in stock. Expedited options are available at checkout.',
    tags: ['shipping', 'delivery', 'speed']
  },
  {
    question: 'Returns and exchanges',
    answer: '45‑day returns with full refunds to the original payment method when items are in original condition. Exchanges are supported; contact support for assistance.',
    tags: ['returns', 'refund', 'exchange', 'policy']
  },
  {
    question: 'In‑stock items and availability',
    answer: 'If a product shows “In Stock”, it ships in 1–2 business days. Some colors may have short lead times; you will see a notice on the product page.',
    tags: ['stock', 'availability']
  },
  {
    question: 'Human hair vs synthetic',
    answer: 'Human hair wigs offer premium feel, heat styling, and longevity. Synthetic wigs are lightweight, affordable, and hold style well. Lace front provides a natural hairline for either type.',
    tags: ['material', 'human hair', 'synthetic', 'lace front']
  },
  {
    question: 'Sizing and length',
    answer: 'Lengths are generally short, medium, or long. Cap sizes typically fit most heads; adjustable straps help with fit. Use the size selector and length filters on the catalog page.',
    tags: ['size', 'length', 'fit']
  },
  {
    question: 'Payments',
    answer: 'We accept major cards and support Apple Pay and Google Pay on compatible devices. All payments are processed securely.',
    tags: ['payment', 'apple pay', 'google pay']
  }
]

export function findFaq(query: string): FAQ | null {
  const q = query.toLowerCase()
  for (const faq of FAQS) {
    if (faq.tags.some(t => q.includes(t)) || faq.question.toLowerCase().includes(q)) return faq
  }
  return null
}

