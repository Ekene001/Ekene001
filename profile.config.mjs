// Every word, link and color on the profile lives here.
// Edit this file, then run `npm run render` to rebuild the images.
// Voice rules: plain, short sentences, no em dashes, no invented numbers.

export const person = {
  login: 'Ekene001',
  first: 'Ekene',
  last: 'Ngwudike',
  role: 'Frontend engineer',
  discipline: 'React + TypeScript',
  location: 'Enugu, Nigeria',
  strapline: 'Building on Stellar',
  // `lead` is drawn in full strength, `tail` is dimmed.
  lead: 'I build product interfaces for builder and funding platforms on Stellar.',
  tail: 'Figma in, TypeScript out.',
  github: 'https://github.com/Ekene001',
};

// Theme tokens. The profile is drawn as a design-tool canvas: frames, a selection outline,
// layers and cursors. `select` is the selection blue, `comp` the component purple.
export const themes = {
  dark: {
    canvas: '#1e1e1e', panel: '#2c2c2c', panel2: '#383838', frame: '#121212', line: '#444444', dot: '#2b2b2b',
    text: '#f5f5f5', muted: '#b3b3b3', faint: '#7c7c7c', select: '#0d99ff', selectText: '#4db5ff', comp: '#b78bff',
  },
  light: {
    canvas: '#efefef', panel: '#ffffff', panel2: '#f5f5f5', frame: '#ffffff', line: '#dedede', dot: '#dcdcdc',
    text: '#1a1a1a', muted: '#5c5c5c', faint: '#9a9a9a', select: '#0d99ff', selectText: '#007be5', comp: '#8a3ffc',
  },
};

// Featured work, in the order it appears. `shot` is a file in assets/shots.
// `tags` are printed on the sheet. `uses` feeds the bill of materials (defaults to tags).
export const products = [
  {
    id: 'boundless',
    name: 'Boundless',
    kicker: 'Hackathons, bounties and grants on Stellar',
    index: 'Frontend',
    color: { dark: '#2fe0a6', light: '#0b8f63' },
    url: 'https://boundlessfi.xyz',
    host: 'boundlessfi.xyz',
    shot: 'boundless.png',
    body: 'Where builders find hackathons, bounties and grants on Stellar. I work on the frontend, from the marketing site to the product pages.',
    rows: [
      ['Discover', 'Landing, cards, filters'],
      ['Opportunities', 'Detail pages, action card'],
      ['Hackathons', 'Registration to winners'],
      ['Marketing', 'Site redesign and blog'],
    ],
    tags: ['Next.js', 'TypeScript', 'Tailwind', 'React Query'],
    uses: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'React Query', 'React Hook Form', 'Zod', 'Radix', 'Stellar'],
  },
  {
    id: 'useroutr',
    name: 'Useroutr',
    kicker: 'Application funding',
    index: 'Dashboard + site',
    color: { dark: '#ff7a3d', light: '#c2501a' },
    url: 'https://www.useroutr.com',
    host: 'useroutr.com',
    shot: 'useroutr.png',
    body: 'Users fund an app with bank, card or crypto, settled on Stellar. I build the merchant dashboard and the marketing site.',
    rows: [
      ['Dashboard', 'Merchant module, dark mode'],
      ['Notifications', 'In-app system'],
      ['Refunds', 'Management UI'],
      ['Site', 'useroutr.com'],
    ],
    tags: ['Next.js', 'TypeScript', 'Tailwind'],
    uses: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'Stellar'],
  },
];

// Smaller cards: merged pull requests in open-source repos. Each links to the pull request.
export const more = [
  {
    id: 'nester', name: 'Nester', label: 'Open source', url: 'https://github.com/Suncrest-Labs/nester/pull/71',
    body: 'In-app notifications, transaction toasts and a mobile-safe bell dropdown for a savings app on Stellar.',
    tags: ['TypeScript', 'React'],
    uses: ['TypeScript', 'React', 'Stellar'],
  },
  {
    id: 'grydlock', name: 'Grydlock', label: 'Open source', url: 'https://github.com/Gryd-lock/grydlock-extension/pull/59',
    body: 'Keyboard navigation and a focus trap for the review dialog of a wallet-safety browser extension.',
    tags: ['TypeScript', 'Accessibility'],
    uses: ['TypeScript', 'Stellar'],
  },
  {
    id: 'astraport', name: 'AstraPort', label: 'Open source', url: 'https://github.com/redux-space/astraport-dapp/pull/15',
    body: 'An AI analysis dashboard with settings and recommendations for a Stellar portfolio app.',
    tags: ['Next.js', 'Tailwind'],
    uses: ['Next.js', 'React', 'TypeScript', 'Tailwind', 'Stellar'],
  },
  {
    id: 'soroban-registry', name: 'Soroban Registry', label: 'Open source', url: 'https://github.com/ANTAPEX/Soroban-Registry/pull/198',
    body: 'Reusable form components and a validation system for a contract registry on Stellar.',
    tags: ['TypeScript', 'Forms'],
    uses: ['TypeScript', 'React', 'Stellar'],
  },
];

// Rendered as a bill of materials. 'Used in' is worked out from `uses` above,
// so keep part names spelled the same. Only list what you actually ship with.
export const stack = [
  ['Interface', ['Next.js', 'React', 'TypeScript', 'Tailwind']],
  ['Components', ['shadcn/ui', 'Radix', 'React Hook Form', 'Zod']],
  ['Data', ['React Query', 'GraphQL']],
  ['Ecosystem', ['Stellar', 'Starknet']],
];

// Add more here (X, LinkedIn, a site) and run `npm run render`.
export const contacts = [
  { id: 'github', label: 'GitHub', handle: '@Ekene001', url: 'https://github.com/Ekene001' },
];
