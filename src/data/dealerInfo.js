import {
  PHONES,
  CALL_NUMBER_1,
  GENERAL_WHATSAPP_MESSAGE,
  whatsappLink,
} from '../config/contact'

export const DEALER_INFO = {
  name: 'Sri JP Cars Kovai',
  tagline: 'Happy Motoring',
  subline: 'Used cars in Coimbatore since 2003',
  established: 2003,
  owner: 'Jayaprakash',
  logo: '/logo.png',
  address: {
    line1: 'G N Mills Vellakinaru Pirivu,',
    line2: 'Annapoorna back side, Cheran Ma Nagar,',
    city: 'Coimbatore, Tamil Nadu',
    full: 'G N Mills Vellakinaru Pirivu, Annapoorna back side, Cheran Ma Nagar, Coimbatore',
    mapsQuery:
      'https://www.google.com/maps/search/?api=1&query=G+N+Mills+Vellakinaru+Pirivu+Cheran+Ma+Nagar+Coimbatore',
    mapsEmbed:
      'https://www.google.com/maps?q=G+N+Mills+Vellakinaru+Pirivu+Coimbatore&output=embed',
  },
  hours: [
    { days: 'Monday – Saturday', time: '10:00 AM – 8:30 PM' },
    { days: 'Sunday', time: '10:00 AM – 2:30 PM' },
  ],
  services: [
    {
      id: 'buying-selling',
      title: 'Buying & Selling',
      description:
        'Direct buying and selling of pre-owned cars at our Coimbatore showroom.',
    },
    {
      id: 'exchange',
      title: 'Exchange',
      description:
        'Trade in your existing vehicle when upgrading to another car from our lot.',
    },
    {
      id: 'finance',
      title: 'Finance',
      description: 'Vehicle finance assistance available at the showroom.',
    },
    {
      id: 'insurance',
      title: 'Insurance',
      description:
        'Motor insurance support for cars bought or exchanged with us.',
    },
  ],
  payments: ['Visa', 'Mastercard', 'RuPay', 'Amex', 'Cheque/DD', 'Cash'],
  rating: {
    score: '4.2',
    outOf: '5',
    count: 7,
    label: '4.2 / 5 (7 Justdial ratings)',
  },
  contact: {
    phones: PHONES,
    phoneHref: `tel:${CALL_NUMBER_1}`,
    whatsappHref: whatsappLink(GENERAL_WHATSAPP_MESSAGE),
  },
}
