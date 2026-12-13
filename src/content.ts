/**
 * ALL SITE CONTENT LIVES HERE.
 *
 * Nothing else in the project needs to change when you edit this file.
 *
 * The hero artwork is not set here: it is the frame sprite in public/hero,
 * built from a video with `npm run frames -- <video>`.
 */

export type Job = {
  /** Shown large beside the role. Keep it to four characters. */
  year: string
  period: string
  company: string
  role: string
  summary: string
  points: string[]
}

export type Project = {
  title: string
  /** Short note shown beside the number, e.g. where it is deployed. Optional. */
  status?: string
  description: string
  tags: string[]
  live?: string
  code?: string
  /** Optional image URL (import it or put it in /public). Without one, the card shows its title instead. */
  image?: string
}

export type Link = {
  label: string
  /** Leave empty to hide the link. */
  url: string
}

const GITHUB = 'https://github.com/L00p-h0le'

export const content = {
  name: 'Prabhat Raghuvanshi',
  role: 'Frontend & Web3 Developer',
  /** City, Country. Leave empty to hide it. */
  location: '',
  availability: 'Open to new opportunities',

  hero: {
    /** Big headline on the "what I do" screen. Keep each line to about 10 characters so it fits narrow screens. */
    lines: ['Frontends', '& smart', 'contracts.'],
    intro:
      'I build React and TypeScript interfaces, and the Solidity contracts behind them: tested with Foundry, deployed to the Sepolia testnet.',
  },

  /** The moving strip under the hero. */
  skills: [
    'React & TypeScript',
    'Solidity',
    'Foundry',
    'Wagmi & Ethers.js',
    'Fuzz & Invariant Testing',
    'Tailwind CSS',
    'TanStack',
    'Hardhat',
    'GSAP',
    'C++',
  ],

  about: {
    /** Wrap a word in *asterisks* to set it in the accent serif. */
    statement:
      'I work on both sides of a dapp. On the front, I build *interfaces* in React and TypeScript: role-based dashboards, deep-linked routing, real-time updates. Underneath, I write Solidity contracts, then try to *break* them with fuzz, invariant and adversarial tests before they ship to testnet.',
  },

  experience: [
    {
      year: '2025',
      period: 'Oct 2025 to May 2026',
      company: 'KAnalysis',
      role: 'Frontend Developer Intern',
      summary: 'Frontend for a multi-role dashboard platform.',
      points: [
        'Implemented role-based access control across 5 roles (Admin, Partner, HR, Manager, Employee), with per-role dashboards and admin-configurable module visibility by department.',
        'Created a custom useTabRouting hook that syncs tab state to the URL, enabling deep linking and shareable links across dashboards.',
        'Integrated real-time notifications via Server-Sent Events, plus document and CV uploads and styled Excel exports.',
        'Added a dark mode that follows the system setting.',
      ],
    },
  ] satisfies Job[] as Job[],

  projects: [
    {
      title: 'UNIDEX',
      status: 'Sepolia testnet',
      description:
        'A Uniswap V2-style DEX built from scratch in Solidity: constant-product AMM, TWAP oracle, multi-hop router and protocol fee across 6 contracts. 65 unit, fuzz and invariant tests, including 128,000 randomized mint, burn and swap calls with zero K-invariant violations.',
      tags: ['Solidity', 'Foundry', 'React', 'TypeScript', 'Wagmi'],
      live: 'https://dex-flame-nu.vercel.app/',
      image: `${import.meta.env.BASE_URL}projects/unidex.webp`,
      code: `${GITHUB}/DEX`,
    },
    {
      title: 'Beginnerchef',
      status: 'Sepolia testnet',
      description:
        'A multi-pool staking contract with allocPoint-weighted rewards paid from a pre-funded pool, so it never needs mint rights. A 20-test suite with fuzzing, invariants over 128K randomized calls and adversarial attack tests, written up in SECURITY.md.',
      tags: ['Solidity', 'Foundry', 'Ethers.js', 'React', 'TypeScript', 'GSAP'],
      live: 'https://beginner-chef-zeta.vercel.app/',
      image: `${import.meta.env.BASE_URL}projects/beginnerchef.webp`,
      code: `${GITHUB}/BeginnerChef`,
    },
    {
      title: 'G33K',
      description:
        'A multi-chain HD wallet generator for Ethereum and Solana using BIP39 mnemonics and standard derivation paths. Mnemonics live in a memory-only vault and are never written to storage.',
      tags: ['React', 'TypeScript', 'Tailwind', 'Ethers.js', 'Solana web3.js'],
      live: 'https://geek-blue.vercel.app/',
      image: `${import.meta.env.BASE_URL}projects/g33k.webp`,
      code: `${GITHUB}/Geek`,
    },
  ] satisfies Project[] as Project[],

  contact: {
    /** Headline of the final section. `accent` is set in the serif italic. */
    headline: { before: ["Let's build", 'something'], accent: 'unforgettable', after: ['together.'] },
    email: 'kspacey660@gmail.com',
    github: GITHUB,
    /** Shown as pill buttons, in this order. Links with an empty url are hidden. */
    links: [
      // Add your X profile URL here, e.g. 'https://x.com/yourhandle'.
      { label: 'X', url: '' },
      { label: 'GitHub', url: GITHUB },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/prabhat-raghuvanshi/' },
    ] satisfies Link[] as Link[],
  },
}
