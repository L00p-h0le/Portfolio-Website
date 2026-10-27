import type { NavItem, Tool } from "./types";

export const site = {
  name: "Prabhat Raghuvanshi",
  shortName: "Prabhat",
  title: "Prabhat Raghuvanshi — Software Developer",
  description:
    "React, TypeScript & Web3 developer. Explore UNIDEX, BeginnerChef, and G33K. Open to development roles and freelance projects.",
  role: "Software developer",
  roleDetail: "React, TypeScript & Web3",
  email: "kspacey660@gmail.com",
  handle: "L00p-h0le",
  github: "https://github.com/L00p-h0le",
  repositories: "https://github.com/L00p-h0le?tab=repositories",
  linkedin: "https://www.linkedin.com/in/prabhat-raghuvanshi/",
  resume: "/prabhat-raghuvanshi-resume.pdf",
  availability: "Open to work & freelance",
  intro: ["Thoughtful interfaces. Solid foundations.", "I build for the web, from the first pixel to the smart contract."],
  cover: {
    src: "/images/cover.webp",
    width: 2172,
    height: 724,
    alt: "An illustrated mountain valley, a stone bridge and a warmly lit cabin at dusk",
  },
} as const;

export const mailto = {
  hello: `mailto:${site.email}`,
  role: `mailto:${site.email}?subject=Job%20opportunity`,
  project: `mailto:${site.email}?subject=Freelance%20project`,
} as const;

export const nav: NavItem[] = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
  { label: "Résumé", href: site.resume, external: true },
];

export const about = {
  heading: "A little about me",
  note: "The person behind the code",
  paragraphs: [
    "Recently, that’s meant building a decentralized exchange, figuring out staking rewards, and bringing Ethereum and Solana into one wallet interface. I enjoy the details: how an interaction feels, how state flows, and what happens when something goes wrong.",
    "I’m looking for a team to grow with, and I’m available for freelance projects along the way.",
  ],
} as const;

export const work = {
  heading: "Things I’ve built",
  description: "A few projects I’ve taken from an idea to a working application.",
  allRepositories: "All repositories",
} as const;

export interface ApproachItem {
  icon: "braces" | "terminal" | "stack";
  title: string;
  text: string;
  link: NavItem;
}

export const approach = {
  heading: "Beyond the interface",
  note: "How I approach a build",
  description: "The parts you don’t see deserve just as much attention.",
  items: [
    {
      icon: "braces",
      title: "Understand the system",
      text: "For UNIDEX, I worked through the full exchange flow: pairs, liquidity, swaps, routing, and the interface that ties them together. Building across those layers makes the tradeoffs easier to see.",
      link: { label: "Inside UNIDEX", href: "/projects/unidex" },
    },
    {
      icon: "terminal",
      title: "Test the uncomfortable cases",
      text: "Randomized inputs, unexpected token behavior, and rounding errors are part of the work. BeginnerChef’s tests explore reward accounting, reentrancy, and the limits of supported tokens.",
      link: {
        label: "Read the findings",
        href: "https://github.com/L00p-h0le/BeginnerChef/blob/main/SECURITY.md",
        external: true,
      },
    },
    {
      icon: "stack",
      title: "Make the next change easier",
      text: "Clear component boundaries, focused hooks, and documented decisions help a project stay understandable. G33K separates its interface, reusable hooks, and chain-specific utilities.",
      link: { label: "Inside G33K", href: "/projects/g33k" },
    },
  ] satisfies ApproachItem[],
} as const;

export const toolbox = {
  heading: "My toolbox",
  note: "The tools behind the work",
  filters: [
    { id: "all", label: "All" },
    { id: "frontend", label: "Frontend" },
    { id: "web3", label: "Web3" },
    { id: "workflow", label: "Workflow" },
  ],
  tools: [
    { name: "React", category: "frontend", mark: "⚛" },
    { name: "TypeScript", category: "frontend", mark: "TS" },
    { name: "JavaScript", category: "frontend", mark: "JS" },
    { name: "Tailwind CSS", category: "frontend", mark: "≈" },
    { name: "Solidity", category: "web3", mark: "◇" },
    { name: "Foundry", category: "web3", mark: "ƒ" },
    { name: "Wagmi", category: "web3", mark: "w" },
    { name: "ethers.js", category: "web3", mark: "e" },
    { name: "Git", category: "workflow", mark: "git" },
    { name: "GitHub", category: "workflow", mark: "", markIcon: "github" },
    { name: "HTML & CSS", category: "frontend", mark: "", markIcon: "code" },
    { name: "REST APIs", category: "workflow", mark: "", markIcon: "braces" },
  ] satisfies Tool[],
} as const;

export interface ServiceItem {
  icon: "code" | "stack" | "cube";
  title: string;
  text: string;
}

export const services = {
  heading: "Have something in mind?",
  description: "Here’s where I can help bring it to life.",
  items: [
    {
      icon: "code",
      title: "Web interfaces",
      text: "Responsive React and TypeScript websites, product screens, and dashboards.",
    },
    {
      icon: "stack",
      title: "Integrations that connect the dots",
      text: "API integration, asynchronous state, and clear loading and error flows.",
    },
    {
      icon: "cube",
      title: "Web3 experiences",
      text: "Wallet connections, contract integration, and approachable dApp frontends.",
    },
  ] satisfies ServiceItem[],
} as const;

export const contact = {
  pill: "Let’s make something good",
  heading: ["A role. An idea.", "A conversation."],
  text: ["I’m open to development roles and freelance projects.", "Tell me what you’re working on."],
  hiring: "Hiring for a role?",
  project: "Have a project?",
} as const;

export const footer = {
  tagline: "Always a work in progress.",
} as const;

export const notFound = {
  title: "Page not found",
  description: "Return to Prabhat’s portfolio.",
  heading: "A little off the path.",
  text: "This page doesn’t exist. Let’s get you back to the work.",
  action: "Back home",
} as const;
