import type { Project } from "./types";

export const projects: Project[] = [
  {
    slug: "unidex",
    name: "UNIDEX",
    category: "Decentralized exchange",
    image: {
      src: "/images/unidex.webp",
      width: 1265,
      height: 712,
      alt: "UNIDEX token swap interface with slippage controls and a bold pink and cream design",
    },
    summary: "A decentralized exchange, from the contracts to the swap interface.",
    description:
      "Swap tokens, provide liquidity, and explore an automated market maker built from the ground up.",
    stack: ["React", "TypeScript", "Solidity", "Foundry", "Wagmi"],
    live: "https://dex-flame-nu.vercel.app/",
    repo: "https://github.com/L00p-h0le/DEX",
    status: "Sepolia testnet",
    color: "pink",
    lead: "Building both sides of a token swap.",
    intro:
      "UNIDEX brings a Uniswap V2-style automated market maker together with a React interface. I built the contracts, the interaction layer, and the screens for swapping tokens and managing liquidity.",
    facts: [
      ["Scope", "Contracts + frontend"],
      ["Network", "Ethereum Sepolia"],
      ["Focus", "AMM architecture"],
    ],
    sections: [
      {
        title: "The idea",
        text: "Understand how an exchange works by implementing the complete path: creating a pair, adding liquidity, calculating a swap, and reflecting the transaction in the interface. The project uses Uniswap V2’s constant-product model as a reference.",
      },
      {
        title: "What I built",
        bullets: [
          "Factory and pair contracts for permissionless pools, minting, burning, and swaps.",
          "A router and price oracle, with protocol fees and multi-hop support at the contract layer.",
          "A React and TypeScript frontend with wallet connection, slippage settings, deadlines, swaps, and liquidity management.",
        ],
      },
      {
        title: "A few deliberate decisions",
        text: "I used modern Solidity, explicit custom errors, and established token-transfer and reentrancy utilities. On the frontend, Wagmi and Viem connect the UI to the contracts. The current interface concentrates on direct swaps, while the router supports longer paths.",
      },
      {
        title: "Testing the underlying rules",
        text: "The repository documents 65 passing unit, fuzz, and invariant tests. Its invariant run exercises 128,000 randomized calls to check the pool’s core reserve property. The test suite and technical README make those checks inspectable.",
        link: {
          label: "Explore the contracts and tests",
          href: "https://github.com/L00p-h0le/DEX/tree/main/contracts",
        },
      },
      {
        title: "Scope & limitations",
        text: "This is an independent project deployed to Sepolia. It demonstrates implementation and testing; it is not presented as an independently audited mainnet protocol. Test results above are reported in the repository.",
      },
    ],
  },
  {
    slug: "beginnerchef",
    name: "BeginnerChef",
    category: "Staking application",
    image: {
      src: "/images/beginnerchef.webp",
      width: 1274,
      height: 717,
      alt: "BeginnerChef staking application with a light interface and green display typography",
    },
    summary: "A staking platform with carefully accounted rewards.",
    description: "Multi-pool staking, weighted rewards, and the tests behind the numbers.",
    stack: ["React", "TypeScript", "Solidity", "Foundry"],
    live: "https://beginner-chef-zeta.vercel.app/",
    repo: "https://github.com/L00p-h0le/BeginnerChef",
    status: "Sepolia testnet",
    color: "green",
    lead: "Making the reward math add up.",
    intro:
      "BeginnerChef is a learning project inspired by MasterChef-style staking. I built a multi-pool contract, a React frontend, and behavioral tests that explore what happens when tokens and users behave unexpectedly.",
    facts: [
      ["Scope", "Staking + frontend"],
      ["Network", "Ethereum Sepolia"],
      ["Focus", "Reward accounting"],
    ],
    sections: [
      {
        title: "The idea",
        text: "Build a staking system where pools receive weighted shares of a fixed reward budget. Users need a clear way to understand their position, and the contract needs to account for deposits, withdrawals, and elapsed time consistently.",
      },
      {
        title: "What I built",
        bullets: [
          "Multi-pool staking with allocation weights, reward-debt accounting, and timestamp-based emissions.",
          "A pre-funded reward pool, without requiring mint permissions on the reward token.",
          "A frontend for interacting with the staking system and a scripted Foundry deployment to Sepolia.",
        ],
      },
      {
        title: "Testing beyond the happy path",
        text: "The project includes unit and fuzz tests alongside invariant checks for reward conservation, accumulator monotonicity, and allocation correctness. Adversarial mock tokens make unusual behavior reproducible.",
      },
      {
        title: "What the security tests taught me",
        text: "Fee-on-transfer staking tokens can break the accounting and enable theft. Direct donations can dilute rewards, while a malicious token callback exercises the reentrancy protection. These results and unsupported configurations are documented explicitly.",
        link: {
          label: "Read the security findings",
          href: "https://github.com/L00p-h0le/BeginnerChef/blob/main/SECURITY.md",
        },
      },
      {
        title: "Scope & limitations",
        text: "BeginnerChef is a testnet learning project. Fee-on-transfer staking tokens, duplicate staking tokens across pools, and staking the reward token itself are unsupported configurations. The documentation describes these limits; the project is not an independent security audit.",
      },
    ],
  },
  {
    slug: "g33k",
    name: "G33K",
    category: "Multi-chain wallet",
    image: {
      src: "/images/geek.webp",
      width: 1280,
      height: 720,
      alt: "G33K dark wallet generator interface with its welcome screen",
    },
    summary: "One interface. Two chains. A little less friction.",
    description: "An Ethereum and Solana HD wallet generator with a focused, minimal interface.",
    stack: ["React", "TypeScript", "Tailwind CSS", "ethers.js"],
    live: "https://geek-blue.vercel.app/",
    repo: "https://github.com/L00p-h0le/Geek",
    status: "Web application",
    color: "blue",
    lead: "A clearer starting point for a wallet.",
    intro:
      "G33K explores the interface around wallet creation and account derivation. It brings Ethereum and Solana into a small React application, with an emphasis on clear interactions and organized state.",
    facts: [
      ["Scope", "Frontend + integration"],
      ["Chains", "Ethereum · Solana"],
      ["Focus", "Wallet experience"],
    ],
    sections: [
      {
        title: "The idea",
        text: "Make the steps of creating a mnemonic and deriving accounts understandable in one compact interface. Supporting two chains also makes the boundary between reusable UI and chain-specific logic explicit.",
      },
      {
        title: "What I built",
        bullets: [
          "BIP39 mnemonic generation and HD account derivation for Ethereum and Solana.",
          "React components and dialogs for wallet interactions, with chain-specific utilities separated from the interface.",
          "Balance handling using ethers.js and the Solana web3 library, with Tailwind styling and motion.",
        ],
      },
      {
        title: "Keeping responsibilities clear",
        text: "The project separates components, reusable hooks, and wallet derivation utilities. That structure keeps UI behavior independent from the details of each blockchain integration.",
      },
      {
        title: "Handling sensitive state",
        text: "The project was designed around a memory-only mnemonic lifecycle. This reduces deliberate persistence of recovery data, but does not by itself establish that a browser wallet is secure. The source is available for inspection.",
      },
      {
        title: "Scope & limitations",
        text: "G33K is an independent wallet-generator project. It is presented as an implementation example, without claims of independent auditing or production custody guarantees.",
      },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function nextProject(slug: string): Project {
  const index = projects.findIndex((p) => p.slug === slug);
  return projects[(index + 1) % projects.length];
}
