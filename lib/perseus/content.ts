export { SITE } from "./site";

export type ApproachStep = {
  step: number;
  title: string;
  description: string;
};

export type ServiceGroup = "security" | "additional";

export type Service = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  group: ServiceGroup;
  deliverables: string[];
  approach: ApproachStep[];
  related: string[];
};

export type CaseStudy = {
  id: string;
  title: string;
  serviceTags: string[];
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  metrics: { label: string; value: string }[];
};

export type Person = {
  id: string;
  name: string;
  role: string;
  bio: string;
  expertise: string[];
};

export type Testimonial = {
  id: string;
  company: string;
  quote: string;
  author: string;
  authorTitle: string;
};

export const securityServices: Service[] = [
  {
    id: "smart-contract-audits",
    name: "Smart Contract Audits",
    tagline: "Line-by-line review, testing, and a written path to remediation",
    description:
      "Independent security review of the contracts that hold value. We read the code, test the properties that must hold, and deliver a report your team can act on — including a re-review of the fixes.",
    group: "security",
    deliverables: [
      "Agreed scope, commit, and threat model before the review starts",
      "Manual review of Solidity and Rust contracts, including upgrade and admin paths",
      "Tests aimed at invariants, access control, and value flow",
      "Formal verification where it materially reduces risk on the properties that matter",
      "Security audit reports with remediation guidance",
      "Re-review of the fixes",
    ],
    approach: [
      {
        step: 1,
        title: "Scope",
        description:
          "Lock the commit, the trust assumptions, and what is out of scope before anyone starts reading.",
      },
      {
        step: 2,
        title: "Review",
        description:
          "Read the code and exercise the paths that move value or change who is in control.",
      },
      {
        step: 3,
        title: "Report",
        description:
          "Findings ordered by severity, with remediation guidance your engineers can implement.",
      },
      {
        step: 4,
        title: "Re-review",
        description:
          "Check the fixes and update the report so the open items are explicit.",
      },
    ],
    related: ["security-reviews", "monitoring", "smart-contracts"],
  },
  {
    id: "security-reviews",
    name: "Security Reviews & Penetration Testing",
    tagline: "Web3 and web2 systems around the contracts",
    description:
      "Contracts are rarely the whole system. We review and test the applications, APIs, admin tools, and infrastructure that can move funds or change who is in control — on-chain and off.",
    group: "security",
    deliverables: [
      "Review of dapp frontends, wallet flows, and admin panels",
      "API, authentication, and session testing for the web2 systems in scope",
      "Key-management and deployment-path review: who can upgrade, pause, or withdraw",
      "Findings report with severity and remediation guidance",
      "A retest of the fixes you choose to make",
    ],
    approach: [
      {
        step: 1,
        title: "Map",
        description:
          "Enumerate components, trust boundaries, and the accounts that matter.",
      },
      {
        step: 2,
        title: "Test",
        description:
          "Review and actively test the in-scope web3 and web2 surfaces.",
      },
      {
        step: 3,
        title: "Report",
        description:
          "What we found, how serious it is, and what to change.",
      },
      {
        step: 4,
        title: "Retest",
        description: "Confirm the fixes and note anything still open.",
      },
    ],
    related: ["smart-contract-audits", "incident-response", "monitoring"],
  },
  {
    id: "incident-response",
    name: "Incident Response",
    tagline: "A technical partner when something has gone wrong",
    description:
      "When a system is under attack or funds have moved unexpectedly, we help you understand what happened, limit further damage, and produce a clear record of the cause.",
    group: "security",
    deliverables: [
      "Triage of what is affected and what is still safe to touch",
      "Containment guidance: pause paths, key rotation, and who must act",
      "Root-cause analysis tied to the code and the transactions",
      "A written record suitable for users, partners, and a later audit",
      "Follow-on review so the same path is not left open",
    ],
    approach: [
      {
        step: 1,
        title: "Stabilize",
        description: "Establish what is happening and who can still act.",
      },
      {
        step: 2,
        title: "Contain",
        description:
          "Guidance on stopping further loss without making the system harder to understand.",
      },
      {
        step: 3,
        title: "Determine cause",
        description: "Reconstruct the path from code and chain history.",
      },
      {
        step: 4,
        title: "Record and harden",
        description: "Write it down, then close the gap that let it happen.",
      },
    ],
    related: ["smart-contract-audits", "security-reviews", "monitoring"],
  },
  {
    id: "monitoring",
    name: "Monitoring & Bug Bounty Readiness",
    tagline: "Watch the system, and be ready for other people to watch it too",
    description:
      "An audit is a point in time. Sentinel, our read-only monitor for Ethereum and Tron, watches tracked wallets, follows fund flows across hops, and flags arrivals at labelled exchange endpoints. Around that system we prepare the scope, rules, and runbooks a bug bounty needs before you invite outside researchers in.",
    group: "security",
    deliverables: [
      "Sentinel on Ethereum and Tron: large native transfers, unlimited approvals, watched addresses, and funded contract deployments",
      "Multi-hop tracing of ETH, TRX, and stablecoin outflows, with KYC lead alerts at labelled exchange endpoints",
      "Live dashboard, wallet tracing, Tron backtrace, and wallet dossiers — read-only, nothing is broadcast",
      "Alert routing and an on-call runbook your team can follow",
      "Bounty scope, severity rubric, and out-of-scope rules",
      "A disclosure path and a process for triaging incoming reports",
      "A hardening list drawn from the audit, ordered by what researchers look at first",
    ],
    approach: [
      {
        step: 1,
        title: "Define signals",
        description: "Agree what “wrong” looks like for this system.",
      },
      {
        step: 2,
        title: "Instrument",
        description:
          "Stand up Sentinel — the live dashboard, wallet tracing, and alerts — plus a runbook your team can follow.",
      },
      {
        step: 3,
        title: "Prepare the program",
        description: "Scope, rules, and severity, written down before launch.",
      },
      {
        step: 4,
        title: "Hand off",
        description: "Your team can run it, and knows when to call us back.",
      },
    ],
    related: ["smart-contract-audits", "security-reviews", "incident-response"],
  },
];

export const additionalServices: Service[] = [
  {
    id: "smart-contracts",
    name: "Smart Contracts (E2E)",
    tagline:
      "Design, creation, implementation, testing, and formalized auditing workflows",
    description:
      "End-to-end smart contract development and security assurance. We design, implement, test, and audit production-grade smart contracts that power your blockchain applications.",
    group: "additional",
    deliverables: [
      "Custom smart contract architecture and design",
      "Solidity/Rust implementation with best practices",
      "Comprehensive test coverage and formal verification",
      "Security audit reports with remediation guidance",
      "Gas optimization and deployment strategies",
    ],
    approach: [
      {
        step: 1,
        title: "Requirements & Design",
        description:
          "We collaborate with your team to understand business logic, define contract architecture, and document technical specifications.",
      },
      {
        step: 2,
        title: "Implementation",
        description:
          "Our developers build secure, efficient smart contracts following industry best practices and security patterns.",
      },
      {
        step: 3,
        title: "Testing & Verification",
        description:
          "Rigorous testing including unit tests, integration tests, and formal verification to ensure correctness.",
      },
      {
        step: 4,
        title: "Security Audit",
        description:
          "Comprehensive security review identifying vulnerabilities, with detailed remediation guidance and re-audit.",
      },
    ],
    related: ["smart-contract-audits", "rwa-tokenization", "crypto-custody"],
  },
  {
    id: "rwa-tokenization",
    name: "Real-World Asset (RWA) Tokenization",
    tagline:
      "Structuring, issuance frameworks, lifecycle management, and secondary-market readiness",
    description:
      "Transform traditional assets into blockchain-based tokens. We handle the complete tokenization lifecycle from legal structure to secondary market trading.",
    group: "additional",
    deliverables: [
      "Legal and regulatory framework design",
      "Token economics and issuance structure",
      "Smart contracts for asset representation",
      "Lifecycle management and compliance gates",
      "Secondary market integration and reporting",
    ],
    approach: [
      {
        step: 1,
        title: "Asset Analysis",
        description:
          "Evaluate asset characteristics, regulatory requirements, and tokenization feasibility.",
      },
      {
        step: 2,
        title: "Structure Design",
        description:
          "Design token structure, waterfall mechanics, and compliance frameworks.",
      },
      {
        step: 3,
        title: "Implementation",
        description:
          "Build issuance contracts, redemption logic, and reporting infrastructure.",
      },
      {
        step: 4,
        title: "Market Readiness",
        description:
          "Integrate with secondary markets, custody solutions, and establish operational procedures.",
      },
    ],
    related: ["fund-tokenization", "smart-contracts", "crypto-custody"],
  },
  {
    id: "fund-tokenization",
    name: "Fund & Index Tokenization",
    tagline:
      "On-chain index fund design, creation, governance, and rebalancing mechanics",
    description:
      "Launch tokenized investment funds and indices on-chain. We design the complete infrastructure for fund creation, governance, and automated rebalancing.",
    group: "additional",
    deliverables: [
      "Fund structure and token mechanics design",
      "Automated rebalancing and oracle integration",
      "Governance frameworks and voting systems",
      "NAV calculation and reporting automation",
      "Investor onboarding and KYC integration",
    ],
    approach: [
      {
        step: 1,
        title: "Fund Strategy",
        description:
          "Define investment strategy, rebalancing criteria, and governance model.",
      },
      {
        step: 2,
        title: "Smart Contract Development",
        description:
          "Build fund contracts with rebalancing logic, oracle integration, and governance.",
      },
      {
        step: 3,
        title: "Automation Setup",
        description:
          "Implement automated rebalancing, NAV calculations, and reporting systems.",
      },
      {
        step: 4,
        title: "Launch & Operations",
        description:
          "Deploy fund, establish operational runbooks, and provide ongoing support.",
      },
    ],
    related: ["rwa-tokenization", "smart-contracts", "payments"],
  },
  {
    id: "nft-programs",
    name: "NFT Programs",
    tagline:
      "Creation, minting pipelines, utility design, and art production for brand-ready collections",
    description:
      "Launch successful NFT collections with purpose-built utility and professional artwork. From concept to mint, we handle the complete NFT program lifecycle.",
    group: "additional",
    deliverables: [
      "NFT collection strategy and utility design",
      "Smart contract development and testing",
      "Artwork creation or artist coordination",
      "Minting infrastructure and metadata services",
      "Launch strategy and community tools",
    ],
    approach: [
      {
        step: 1,
        title: "Concept & Strategy",
        description:
          "Define collection purpose, utility mechanisms, and target audience.",
      },
      {
        step: 2,
        title: "Art & Metadata",
        description:
          "Create or coordinate artwork production, generate metadata, and establish rarity.",
      },
      {
        step: 3,
        title: "Smart Contracts",
        description:
          "Develop minting contracts, royalty mechanisms, and utility integrations.",
      },
      {
        step: 4,
        title: "Launch Execution",
        description:
          "Deploy minting infrastructure, execute launch strategy, and provide creator tools.",
      },
    ],
    related: ["smart-contracts", "payments", "crypto-custody"],
  },
  {
    id: "crypto-custody",
    name: "Crypto Custody Solutions",
    tagline:
      "Policy design, key management approaches, multi-sig/threshold schemes, operational runbooks",
    description:
      "Institutional-grade custody infrastructure for digital assets. We design and implement secure key management systems tailored to your operational requirements.",
    group: "additional",
    deliverables: [
      "Custody policy and governance framework",
      "Multi-signature and threshold wallet setup",
      "Key generation and backup procedures",
      "Operational runbooks and training",
      "Compliance and audit trail systems",
    ],
    approach: [
      {
        step: 1,
        title: "Requirements Analysis",
        description:
          "Assess security requirements, operational constraints, and compliance needs.",
      },
      {
        step: 2,
        title: "Architecture Design",
        description:
          "Design multi-sig schemes, threshold configurations, and access controls.",
      },
      {
        step: 3,
        title: "Implementation",
        description:
          "Deploy custody infrastructure, establish procedures, and configure systems.",
      },
      {
        step: 4,
        title: "Training & Handoff",
        description:
          "Train staff, document procedures, and establish ongoing security practices.",
      },
    ],
    related: ["payments", "rwa-tokenization", "smart-contract-audits"],
  },
  {
    id: "payments",
    name: "Payments & Commerce",
    tagline: "Crypto payment solutions, invoicing/settlement rails, POS integrations",
    description:
      "Enable crypto payments for your business. We build complete payment infrastructure from merchant acceptance to settlement and reconciliation.",
    group: "additional",
    deliverables: [
      "Payment gateway integration",
      "Invoicing and settlement systems",
      "POS terminal integration",
      "Multi-currency support and conversion",
      "Reconciliation dashboards and reporting",
    ],
    approach: [
      {
        step: 1,
        title: "Payment Flow Design",
        description:
          "Map payment workflows, currency requirements, and settlement preferences.",
      },
      {
        step: 2,
        title: "Integration",
        description:
          "Build payment gateway, integrate with existing systems, and configure currencies.",
      },
      {
        step: 3,
        title: "Testing",
        description:
          "Comprehensive testing of payment flows, edge cases, and failure scenarios.",
      },
      {
        step: 4,
        title: "Deployment",
        description: "Launch payment system, train staff, and provide ongoing monitoring.",
      },
    ],
    related: ["crypto-custody", "fiat-ramps", "nft-programs"],
  },
  {
    id: "fiat-ramps",
    name: "Fiat On/Off Ramps",
    tagline: "Crypto—design and integration for compliant crypto↔fiat flows",
    description:
      "Seamless fiat-to-crypto conversion infrastructure. We design and implement compliant on/off ramps that enable users to easily move between traditional and digital currencies.",
    group: "additional",
    deliverables: [
      "Crypto integration and configuration",
      "KYC/AML compliance workflows",
      "Bank and payment method integrations",
      "Transaction monitoring and reporting",
      "User experience optimization",
    ],
    approach: [
      {
        step: 1,
        title: "Compliance Framework",
        description: "Establish KYC/AML requirements and regulatory compliance structure.",
      },
      {
        step: 2,
        title: "Integration",
        description:
          "Integrate crypto, connect banking rails, and configure supported currencies.",
      },
      {
        step: 3,
        title: "User Flow",
        description:
          "Design and implement user-friendly conversion flows and verification.",
      },
      {
        step: 4,
        title: "Monitoring",
        description:
          "Deploy transaction monitoring, reporting systems, and compliance tools.",
      },
    ],
    related: ["payments", "crypto-atm", "crypto-custody"],
  },
  {
    id: "crypto-atm",
    name: "Crypto ATM Solutions",
    tagline:
      "Software, hardware, and network deployment—monitoring, cash management, compliance hooks",
    description:
      "Complete crypto ATM network deployment and management. From firmware to fleet monitoring, we deliver turnkey crypto ATM solutions.",
    group: "additional",
    deliverables: [
      "ATM firmware and management console",
      "Hardware procurement and setup",
      "Network deployment and monitoring",
      "Cash management procedures",
      "Compliance and reporting systems",
    ],
    approach: [
      {
        step: 1,
        title: "Planning",
        description: "Define locations, hardware requirements, and compliance framework.",
      },
      {
        step: 2,
        title: "Software Development",
        description: "Build or customize ATM firmware and management console.",
      },
      {
        step: 3,
        title: "Deployment",
        description: "Install hardware, configure network, and establish cash management.",
      },
      {
        step: 4,
        title: "Operations",
        description:
          "Provide monitoring dashboard, maintenance procedures, and compliance reporting.",
      },
    ],
    related: ["fiat-ramps", "payments", "crypto-custody"],
  },
];

export const services: Service[] = [...securityServices, ...additionalServices];

export const caseStudies: CaseStudy[] = [
  {
    id: "index-fund",
    title: "On-Chain Index Fund",
    serviceTags: ["Fund Tokenization", "Smart Contracts"],
    summary:
      "Designed and launched a fully automated on-chain index fund with dynamic rebalancing and transparent governance.",
    challenge:
      "The client needed to create a tokenized index fund that could automatically rebalance based on market conditions while maintaining full transparency and allowing token holder governance. Traditional index funds lack on-chain verification and require significant manual intervention.",
    solution:
      "We designed comprehensive token mechanics including automated rebalancing logic, oracle integration for price feeds, and a governance framework that allows token holders to propose and vote on strategy changes. The smart contracts were built to handle complex rebalancing algorithms while optimizing for gas efficiency.",
    outcome:
      "Launched a production-ready index fund managing $50M+ in assets with automated quarterly rebalancing, zero manual interventions required, and full governance participation from token holders. The fund achieved 99.9% uptime and handled 500+ governance proposals in its first year.",
    metrics: [
      { label: "Assets Under Management", value: "$50M+" },
      { label: "Uptime", value: "99.9%" },
      { label: "Governance Proposals", value: "500+" },
      { label: "Gas Optimization", value: "40% reduction" },
    ],
  },
  {
    id: "rwa-tokenization",
    title: "Real Estate Tokenization Platform",
    serviceTags: ["RWA Tokenization", "Smart Contracts", "Custody"],
    summary:
      "Structured and deployed a compliant real estate tokenization platform enabling fractional property ownership with automated distributions.",
    challenge:
      "A real estate firm wanted to tokenize high-value properties to enable fractional ownership and increase liquidity. They needed a solution that handled complex waterfall mechanics, compliance gates for accredited investors, and automated rental income distributions.",
    solution:
      "We modeled asset waterfalls and redemption logic, delivering issuance contracts with built-in compliance gates and automated reporting hooks. The platform integrated with custody solutions and secondary market infrastructure to enable trading while maintaining regulatory compliance.",
    outcome:
      "Successfully tokenized $200M in commercial real estate across 15 properties. The platform processes automated monthly distributions to 2,000+ token holders and maintains full compliance with securities regulations. Secondary market liquidity increased property values by an average of 15%.",
    metrics: [
      { label: "Total Value Tokenized", value: "$200M" },
      { label: "Properties", value: "15" },
      { label: "Token Holders", value: "2,000+" },
      { label: "Liquidity Increase", value: "+15%" },
    ],
  },
  {
    id: "nft-launch",
    title: "Premium NFT Collection Launch",
    serviceTags: ["NFT Programs", "Smart Contracts"],
    summary:
      "Executed a complete NFT go-to-market strategy from concept to sellout, including artwork creation and utility design.",
    challenge:
      "A luxury brand wanted to enter Web3 with an NFT collection that provided real utility and maintained brand prestige. They needed end-to-end support from concept through launch, including smart contract development, artwork production, and minting infrastructure.",
    solution:
      "We built a comprehensive mint pipeline with tiered access controls, developed custom smart contracts with royalty mechanisms and future utility hooks, and coordinated with artists to produce launch-ready artwork. The minting infrastructure supported 10,000 concurrent users with zero downtime.",
    outcome:
      "The 5,000-piece collection sold out in under 4 hours, generating $8M in primary sales. Secondary market royalties have generated an additional $2M+ for the brand. The utility features have maintained an 85% holder retention rate.",
    metrics: [
      { label: "Sellout Time", value: "< 4 hours" },
      { label: "Primary Sales", value: "$8M" },
      { label: "Royalty Revenue", value: "$2M+" },
      { label: "Holder Retention", value: "85%" },
    ],
  },
  {
    id: "crypto-atm-network",
    title: "Multi-Site Crypto ATM Deployment",
    serviceTags: ["Crypto ATM", "Fiat Ramps", "Custody"],
    summary:
      "Deployed and managed a 50-machine crypto ATM network with integrated fiat on/off ramps and centralized monitoring.",
    challenge:
      "A financial services company wanted to establish a crypto ATM network across major metropolitan areas. They needed turnkey solutions for hardware, software, compliance, cash management, and real-time monitoring.",
    solution:
      "We delivered custom firmware with enhanced security features, built a comprehensive management console for fleet monitoring, integrated crypto on/off ramps for seamless fiat conversion, and established a multi-site ATM network with centralized cash management and compliance reporting.",
    outcome:
      "Successfully deployed 50 ATMs across 12 cities processing $25M in annual transaction volume. The management console reduced operational costs by 60% through automated monitoring and predictive maintenance. All machines maintain 99.5% uptime with full regulatory compliance.",
    metrics: [
      { label: "ATMs Deployed", value: "50" },
      { label: "Annual Volume", value: "$25M" },
      { label: "Cost Reduction", value: "60%" },
      { label: "Uptime", value: "99.5%" },
    ],
  },
  {
    id: "payment-enablement",
    title: "Enterprise Crypto Payment Integration",
    serviceTags: ["Payments", "Custody", "Fiat Ramps"],
    summary:
      "Enabled a major e-commerce platform to accept crypto payments with automated settlement and reconciliation.",
    challenge:
      "An e-commerce platform processing $500M annually wanted to add crypto payment options without increasing operational complexity. They needed multi-currency support, instant fiat conversion options, and seamless integration with existing financial systems.",
    solution:
      "We implemented comprehensive custody policies for hot/cold wallet management, built merchant settlement rails with automatic conversion, and created reconciliation dashboards that integrated with their existing accounting systems. The solution supported 15+ cryptocurrencies with real-time conversion rates.",
    outcome:
      "The platform now processes $3M monthly in crypto payments with zero fraud incidents. Settlement time reduced from 3 days to instant, and accounting reconciliation became fully automated. Crypto payment option increased checkout conversion by 8%.",
    metrics: [
      { label: "Monthly Crypto Volume", value: "$3M" },
      { label: "Supported Currencies", value: "15+" },
      { label: "Fraud Incidents", value: "0" },
      { label: "Conversion Increase", value: "+8%" },
    ],
  },
];

export const team: Person[] = [
  {
    id: "bobby-jonker",
    name: "Bobby Jonker",
    role: "Co-Founder & CEO",
    bio: "Blockchain architect with deep expertise in smart contract security, tokenization frameworks, and regulatory compliance. Bobby leads Perseus's strategic vision and technical excellence across all engagements.",
    expertise: [
      "Smart Contract Architecture",
      "Security Auditing",
      "Tokenization Frameworks",
      "Regulatory Compliance",
    ],
  },
  {
    id: "les-vorster",
    name: "Les Vorster",
    role: "Co-Founder & CTO",
    bio: "Full-stack blockchain engineer specializing in DeFi protocols, custody solutions, and payment infrastructure. Les drives technical innovation and oversees delivery of complex blockchain systems.",
    expertise: [
      "DeFi Protocol Development",
      "Custody Solutions",
      "Payment Infrastructure",
      "System Architecture",
    ],
  },
  {
    id: "olya-matveeva",
    name: "Olya Matveeva",
    role: "Head of Tokenization",
    bio: "Tokenization expert with extensive experience in real-world asset (RWA) frameworks, fund tokenization, and NFT program design. Olya leads Perseus's tokenization practice and regulatory strategy.",
    expertise: [
      "RWA Tokenization",
      "Fund & Index Tokenization",
      "NFT Programs",
      "Legal & Regulatory Frameworks",
    ],
  },
  {
    id: "viktor-tyshchenko",
    name: "Viktor Tyshchenko",
    role: "Lead Security Engineer",
    bio: "Security researcher focused on smart contract auditing, formal verification, and cryptographic implementations. Viktor ensures all Perseus deliverables meet institutional-grade security standards.",
    expertise: [
      "Smart Contract Auditing",
      "Formal Verification",
      "Cryptographic Security",
      "Vulnerability Research",
    ],
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "dracula",
    company: "Dracula Protocol",
    quote:
      "The Perseus team not only provided a transparent and thorough audit for our contracts, but did so in a timely and professional manner. We plan on using them consistently for our developments in order to prioritize the security of our user's funds.",
    author: "Dio",
    authorTitle: "Founder",
  },
  {
    id: "hnc",
    company: "HNC Coin",
    quote:
      "As cyberattacks become more frequent and sophisticated, a proactive approach to identifying vulnerabilities can reduce the likelihood and severity of an attack. The Perseus team are experts in this! HNC Coin received an excellent security audit in a very short time.",
    author: "Nikos Kakaniaris",
    authorTitle: "Chief Operating Officer",
  },
  {
    id: "gamexchange",
    company: "Gamexchange",
    quote:
      "As new users and blockchainers come into the project, they can have confidence that our contracts are secure and safe! Perseus helped us achieve the security standards we needed to scale with confidence.",
    author: "Haniff",
    authorTitle: "Co-Founder",
  },
];

export const whyPillars: {
  title: string;
  description: string;
  benefits: string[];
}[] = [
  {
    title: "Build + Audit Under One Roof",
    description:
      "We ship secure contracts and then try to break them—before anyone else can. Our team combines development expertise with security auditing to deliver hardened smart contracts from day one.",
    benefits: [
      "Integrated security from initial design through deployment",
      "No handoff friction between development and audit teams",
      "Faster iteration cycles with built-in security review",
      "Comprehensive threat modeling at every stage",
    ],
  },
  {
    title: "Infrastructure to Experience",
    description:
      "From custody, ramps, and ATMs to polished UX that users actually adopt. We handle the complete stack so you can focus on your business.",
    benefits: [
      "End-to-end solutions from smart contracts to user interfaces",
      "Proven patterns for custody, payments, and fiat conversion",
      "Production-ready infrastructure that scales",
      "User experiences designed for mass adoption",
    ],
  },
  {
    title: "Tokenization Natives",
    description:
      "Practical frameworks for RWAs and funds that align with regulation and operations. We've tokenized everything from real estate to index funds.",
    benefits: [
      "Deep expertise in regulatory compliance frameworks",
      "Proven issuance and lifecycle management patterns",
      "Secondary market integration and liquidity design",
      "Operational runbooks for real-world assets",
    ],
  },
  {
    title: "Speed Without Shortcuts",
    description:
      "Pragmatic delivery playbooks, rigorous testing, and clear release criteria. We move fast while maintaining the security standards your users deserve.",
    benefits: [
      "Composable architectures and reference modules",
      "Comprehensive test coverage and formal verification",
      "Clear milestones and transparent progress tracking",
      "Production-ready releases with audit-grade quality",
    ],
  },
];

export const outcomes: { title: string; description: string }[] = [
  {
    title: "Security",
    description: "Fewer criticals at audit, strong coverage, reproducible releases",
  },
  {
    title: "Compliance Readiness",
    description: "Clear artifacts for KYC/AML, policy, and custody reviews",
  },
  {
    title: "Unit Economics",
    description: "Lower transaction and ops costs through gas-aware design and automation",
  },
  {
    title: "Time-to-Market",
    description: "Composable architectures and reference modules to accelerate launch",
  },
];

export const teamValues: { title: string; description: string }[] = [
  {
    title: "Security First",
    description:
      "We build secure systems from the ground up, with rigorous testing and audit-grade quality in every deliverable.",
  },
  {
    title: "Technical Excellence",
    description:
      "Deep expertise across the blockchain stack—from smart contracts and tokenization to custody and payment infrastructure.",
  },
  {
    title: "Speed Without Shortcuts",
    description:
      "Pragmatic delivery playbooks that move fast while maintaining the security standards your users deserve.",
  },
  {
    title: "Partnership Approach",
    description:
      "We work as an extension of your team, with clear communication, transparent progress tracking, and shared success.",
  },
];

export const trackRecord: { value: string; label: string }[] = [
  { value: "$10B+", label: "Assets Secured" },
  { value: "500+", label: "Smart Contracts Audited" },
  { value: "99.9%", label: "Production Uptime" },
];

export function getService(id: string): Service | undefined {
  return services.find((service) => service.id === id);
}

export function getCaseStudy(id: string): CaseStudy | undefined {
  return caseStudies.find((study) => study.id === id);
}

export function relatedServices(service: Service): Service[] {
  return service.related
    .map((id) => getService(id))
    .filter((item): item is Service => Boolean(item));
}

export const contactServices = [
  ...services.map((service) => ({ value: service.id, label: service.name })),
  { value: "sentinel", label: "Sentinel" },
  { value: "general", label: "General Inquiry" },
];

export const sentinelCapabilities = [
  {
    title: "Live dashboard",
    body: "Ethereum detections as new blocks arrive: large native transfers, unlimited approvals, watched addresses, and funded contract deployments.",
  },
  {
    title: "Multi-hop tracing",
    body: "Follows ETH, TRX, and stablecoin outflows from a tracked wallet across up to three hops.",
  },
  {
    title: "KYC lead alerts",
    body: "Flags a flow when it arrives at a labelled exchange endpoint.",
  },
  {
    title: "Wallet tracing",
    body: "A console for adding Ethereum or Tron wallets and reading the flows that leave them.",
  },
  {
    title: "Tron backtrace",
    body: "Historical Tron funding paths, alongside Tron block and TRC-20 transfer reads.",
  },
  {
    title: "Wallet dossiers",
    body: "Funding sources and destinations for a wallet, assembled from the flows Sentinel has followed.",
  },
] as const;
