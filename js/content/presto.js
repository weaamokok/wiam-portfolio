// The words on the Presto board.

export const captions = [
  {
    at: 0,
    title: 'One order at Presto touches seven apps.',
    body: 'Customer, partner, printer, driver, ledger, business and operators. Follow order #4821.',
  },
  {
    at: 0.3,
    title: 'I built them with a great team.',
    body: 'The customer is hungry, the kitchen is busy and the driver has a weak signal. Each of them needs their own app to work.',
  },
  {
    at: 0.48,
    title: 'The hard part is between the apps.',
    body: 'An order can look fine in one app and get stuck on its way to the next. Presto is where I learned to check every step.',
  },
  {
    at: 0.64,
    title: 'I take a feature all the way.',
    body: "I'm there for the first sketch and the release. When a support ticket comes in later, I go back and fix it.",
  },
  {
    at: 0.8,
    title: 'Our north star is the best version we can ship.',
    body: 'Perfect never gets released. We go for the version we can build, test and keep working.',
  },
];

/**
 * The apps in the order #4821 visits them. `icon` names a drawing in
 * art/app-icons.js and `status` is what the ticket says once it has been
 * there. `wide` is the card's place on the board (1000 by 700) on wide screens;
 * narrow screens line the cards up by themselves.
 */
export const apps = [
  {
    name: 'Customer',
    job: 'orders it',
    icon: 'phone',
    status: 'accepted',
    wide: [150, 110],
  },
  {
    name: 'Partner',
    job: 'the kitchen says yes',
    icon: 'store',
    status: 'printed',
    wide: [450, 80],
  },
  {
    name: 'Printer',
    job: 'the ticket prints',
    icon: 'printer',
    status: 'on the way',
    wide: [760, 140],
  },
  {
    name: 'Driver',
    job: 'picks it up',
    icon: 'scooter',
    status: 'delivered',
    wide: [790, 410],
  },
  {
    name: 'Ledger',
    job: 'every coin adds up',
    icon: 'ledger',
    status: 'settled',
    wide: [560, 610],
  },
  {
    name: 'Business',
    job: 'insights for partners',
    icon: 'chart',
    status: 'in the report',
    wide: [190, 580],
  },
];

/** Sits in the middle and watches all of them. */
export const operators = { name: 'Operators', job: 'eyes on every order', icon: 'screen' };

/** The note from the Aiora scene turns over into the order. */
export const orderNote = {
  before: { text: 'Buy oat milk', status: 'kept' },
  after: { text: 'Order #4821 · oat milk', status: 'placed' },
};
