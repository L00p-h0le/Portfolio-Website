/**
 * ALL SITE CONTENT LIVES HERE.
 *
 * Nothing else in the project needs to change when you edit this file.
 */
import type { SimpleIcon } from 'simple-icons'
import {
  siEthers,
  siFigma,
  siGithub,
  siGsap,
  siReact,
  siSolidity,
  siTailwindcss,
  siTypescript,
  siVercel,
} from 'simple-icons'

/** The Motion logo (motion.dev), from public/Motion_light.svg. */
const motionLogo = {
  viewBox: '0 0 1103 386',
  path: 'M416.473 0 198.54 385.66H0L170.17 84.522C196.549 37.842 262.377 0 317.203 0Zm486.875 96.415c0-53.249 44.444-96.415 99.27-96.415 54.826 0 99.27 43.166 99.27 96.415 0 53.248-44.444 96.415-99.27 96.415-54.826 0-99.27-43.167-99.27-96.415ZM453.699 0h198.54L434.306 385.66h-198.54Zm234.492 0h198.542L716.56 301.138c-26.378 46.68-92.207 84.522-147.032 84.522h-99.27Z',
}

export type Tech = {
  name: string
  /**
   * A one-colour logo: a Simple Icons entry, or any single path with its
   * viewBox (24 x 24 when left out). Without one, the name is shown as a wordmark.
   */
  icon?: Pick<SimpleIcon, 'path'> & { viewBox?: string }
}

export type Job = {
  /** Shown large beside the role. Keep it to four characters. */
  year: string
  period: string
  company: string
  role: string
  /** One line under the role. Optional. */
  summary?: string
  /** Bullet points. Optional. */
  points?: string[]
}

export type Project = {
  title: string
  /** Short note shown beside the number, e.g. where it is deployed. Optional. */
  status?: string
  description: string
  live?: string
  code?: string
  /** Optional image URL (import it or put it in /public). Without one, the card shows its title instead. */
  image?: string
}

export type Skill = {
  title: string
  /** One line under the title. */
  line: string
}

export type Link = {
  label: string
  /** Leave empty to hide the link. */
  url: string
}

const GITHUB = 'https://github.com/L00p-h0le'

export const content = {
  name: 'Prabhat Raghuvanshi',
  /** Shown above the name on the hero, and in the browser tab title. */
  role: 'Frontend and Solidity Developer',
  /** City, Country. Leave empty to hide it. */
  location: '',

  /**
   * "My tech stack", under the hero. The first three are shown large.
   * `icon` is a logo from Simple Icons (simpleicons.org: import it above as
   * si<Name>); without one, the name is shown as a wordmark.
   */
  stack: [
    { name: 'React', icon: siReact },
    { name: 'TypeScript', icon: siTypescript },
    { name: 'Solidity', icon: siSolidity },
    { name: 'Foundry' },
    { name: 'Ethers.js', icon: siEthers },
    { name: 'Tailwind CSS', icon: siTailwindcss },
    { name: 'Motion', icon: motionLogo },
    { name: 'GSAP', icon: siGsap },
    { name: 'Figma', icon: siFigma },
    { name: 'Vercel', icon: siVercel },
    { name: 'GitHub', icon: siGithub },
  ] satisfies Tech[],

  about: {
    /** One headline line each. Wrap a word in *asterisks* to set it in the accent serif. */
    lines: ['Interfaces you can *feel*,', 'contracts you can *trust*.'],
    /** Smaller line under the headline. */
    description: 'I build both halves of a dapp.',
  },

  /** "Skill set", after the work history. */
  skills: [
    {
      title: 'Frontend Engineering',
      line: 'React and TypeScript apps with clean state, deep links and live data.',
    },
    {
      title: 'Smart Contracts',
      line: 'Solidity in Foundry, from AMM pools to staking rewards.',
    },
    {
      title: 'Web3 Integration',
      line: 'Wallets, signing and chain reads wired into the UI with Wagmi and Ethers.js.',
    },
    {
      title: 'Motion & Interaction',
      line: 'GSAP and Motion that guide the eye instead of decorating the page.',
    },
  ] satisfies Skill[] as Skill[],

  experience: [
    {
      year: '2026',
      period: 'Oct 2026 to Present',
      company: 'Mintways Technologies',
      role: 'Freelance Frontend Developer',
    },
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
        'A Uniswap V2-style exchange written from scratch in Solidity, with a price oracle and multi-hop swaps. Tested with 128,000 random trades and no broken invariants.',
      live: 'https://dex-flame-nu.vercel.app/',
      image: `${import.meta.env.BASE_URL}projects/unidex.webp`,
      code: `${GITHUB}/DEX`,
    },
    {
      title: 'Beginnerchef',
      status: 'Sepolia testnet',
      description:
        'A staking farm with several pools that pays rewards from a pre-funded pot, so it never needs to mint tokens. Fuzzed and tested against common attacks.',
      live: 'https://beginner-chef-zeta.vercel.app/',
      image: `${import.meta.env.BASE_URL}projects/beginnerchef.webp`,
      code: `${GITHUB}/BeginnerChef`,
    },
    {
      title: 'G33K',
      description:
        'A wallet generator for Ethereum and Solana. Your recovery phrase stays in memory and is never saved.',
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
