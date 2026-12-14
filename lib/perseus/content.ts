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
  linkedin?: string;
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
    name: "SaaS Security Audits",
    tagline: "Code, configuration and architecture review, testing, and a written path to remediation",
    description:
      "Independent review of the code and systems that run your business. We read the code, test the properties that must hold, and deliver a report your team can act on — including a re-review of the fixes.",
    group: "security",
    deliverables: [
      "Agreed scope, commit, and threat model before the review starts",
      "Manual review of application code and APIs, including admin and privilege paths",
      "Tests aimed at security invariants, access control, and data flow",
      "Assurance techniques where they materially reduce risk on the properties that matter",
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
          "Read the code and exercise the paths that expose data or change who is in control.",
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
    tagline: "Applications, APIs, admin tools and infrastructure around your product",
    description:
      "Code is rarely the whole system. We review and test the applications, APIs, admin tools, and infrastructure that can expose data or change who is in control.",
    group: "security",
    deliverables: [
      "Review of web frontends, login flows, and admin panels",
      "API, authentication, and session testing for the web2 systems in scope",
      "Identity and deployment-path review: who can deploy, change, or access",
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
          "Review and actively test the in-scope application and API surfaces.",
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
      "When a system is under attack or data has moved unexpectedly, we help you understand what happened, limit further damage, and produce a clear record of the cause.",
    group: "security",
    deliverables: [
      "Triage of what is affected and what is still safe to touch",
      "Containment guidance: kill switches, credential rotation, and who must act",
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
    tagline: "Watch the platform, and be ready for other people to watch it too",
    description:
      "An audit is a point in time. Sentinel, our read-only monitor for SaaS platforms, watches endpoints, follows suspicious activity across hops, and flags incidents at critical systems. Around that system we prepare the scope, rules, and runbooks a bug bounty needs before you invite outside researchers in.",
    group: "security",
    deliverables: [
      "Sentinel: API and endpoint monitoring, suspicious logins, unusual traffic, and configuration drift",
      "Multi-hop tracing of suspicious activity, with incident alerts at critical systems",
      "Live dashboard, service tracing, and incident dossiers — read-only and safe to connect",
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
          "Stand up Sentinel — the live dashboard, activity tracing, and alerts — plus a runbook your team can follow.",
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
    name: "Smart Contract Engineering",
    tagline:
      "Design, implementation, testing, and security-first delivery for on-chain code",
    description:
      "End-to-end product engineering with security assurance. We design, implement, test, and secure production-grade SaaS platforms and APIs.",
    group: "additional",
    deliverables: [
      "Custom application architecture and design",
      "Implementation with security best practices",
      "Comprehensive test coverage and assurance",
      "Security audit reports with remediation guidance",
      "Performance optimization and deployment strategies",
    ],
    approach: [
      {
        step: 1,
        title: "Requirements & Design",
        description:
          "We collaborate with your team to understand business logic, define application architecture, and document technical specifications.",
      },
      {
        step: 2,
        title: "Implementation",
        description:
          "Our developers build secure, efficient applications following industry best practices and security patterns.",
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
          "Comprehensive security review identifying vulnerabilities, with detailed remediation guidance and re-test.",
      },
    ],
    related: ["smart-contract-audits", "rwa-tokenization", "crypto-custody"],
  },
  {
    id: "rwa-tokenization",
    name: "Real-World Asset Tokenization",
    tagline:
      "Architecture, lifecycle management, and scaling readiness for tokenized assets",
    description:
      "Connect your SaaS product to the systems around it. We handle integrations, data pipelines, and lifecycle management end to end.",
    group: "additional",
    deliverables: [
      "Legal and regulatory framework design",
      "Token economics and issuance structure",
      "APIs for system representation",
      "Lifecycle management and compliance gates",
      "Secondary market integration and reporting",
    ],
    approach: [
      {
        step: 1,
        title: "Asset Analysis",
        description:
          "Evaluate system characteristics, compliance requirements, and integration feasibility.",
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
    name: "Fund Tokenization",
    tagline:
      "Token mechanics, governance, and reporting for on-chain funds",
    description:
      "Turn product usage into decisions. We design the complete infrastructure for data pipelines, reporting, and automated analytics.",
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
          "Define reporting strategy, analytics criteria, and governance model.",
      },
      {
        step: 2,
        title: "Application Development",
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
      "Collection design, minting infrastructure, and brand-ready launches",
    description:
      "Ship custom software with purpose-built features and professional design. From concept to launch, we handle the complete product lifecycle.",
    group: "additional",
    deliverables: [
      "Product strategy and feature design",
      "Application development and testing",
      "Artwork creation or artist coordination",
      "Minting infrastructure and metadata services",
      "Launch strategy and community tools",
    ],
    approach: [
      {
        step: 1,
        title: "Concept & Strategy",
        description:
          "Define product purpose, feature mechanisms, and target audience.",
      },
      {
        step: 2,
        title: "Art & Metadata",
        description:
          "Create or coordinate artwork production, generate metadata, and establish rarity.",
      },
      {
        step: 3,
        title: "Application Security",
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
    name: "Crypto Custody",
    tagline:
      "Policy design, key management, and operational runbooks for digital-asset custody",
    description:
      "Institutional-grade access and identity infrastructure. We design and implement secure key management and identity systems tailored to your operational requirements.",
    group: "additional",
    deliverables: [
      "Custody policy and governance framework",
      "Multi-factor and role-based access setup",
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
    name: "Payments & Billing",
    tagline: "Payment solutions, billing, and integration rails",
    description:
      "Enable payments for your business. We build complete payment infrastructure from checkout to settlement and reconciliation.",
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
    name: "Fiat On/Off-Ramps",
    tagline: "Compliant fiat-to-crypto conversion flows",
    description:
      "Seamless third-party integration infrastructure. We design and implement compliant flows that connect your SaaS product to external systems.",
    group: "additional",
    deliverables: [
      "Payment integration and configuration",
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
          "Integrate payment providers, connect banking rails, and configure supported currencies.",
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
    name: "Crypto ATM Deployments",
    tagline:
      "Firmware, fleet management, and compliance for crypto ATM networks",
    description:
      "Complete cloud deployment and management. From infrastructure to fleet monitoring, we deliver turnkey SaaS deployments.",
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
        description: "Define regions, infrastructure requirements, and compliance framework.",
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
    serviceTags: ["Fund Tokenization", "Security Reviews"],
    summary:
      "Designed and launched a SaaS analytics platform with automated reporting and transparent governance.",
    challenge:
      "The client needed a SaaS analytics platform that could automatically report on usage patterns while maintaining full transparency and allowing stakeholder governance. Traditional reporting lacks real-time verification and requires significant manual intervention.",
    solution:
      "We designed comprehensive data mechanics including automated reporting logic, pipeline integration for live feeds, and a governance framework that allows stakeholders to propose and vote on strategy changes. The platform was built to handle complex analytics while optimizing for efficiency.",
    outcome:
      "Launched a production-ready index fund managing $50M+ in assets with automated quarterly rebalancing, zero manual interventions required, and full governance participation from token holders. The fund achieved 99.9% uptime and handled 1,000+ governance proposals in its first year.",
    metrics: [
      { label: "Assets Under Management", value: "$50M+" },
      { label: "Uptime", value: "99.9%" },
      { label: "Governance Proposals", value: "1,000+" },
      { label: "Gas Optimization", value: "40% reduction" },
    ],
  },
  {
    id: "rwa-tokenization",
    title: "Real-World Asset Tokenization Platform",
    serviceTags: ["Real-World Asset Tokenization", "Security Reviews", "Crypto Custody"],
    summary:
      "Structured and deployed a compliant customer portal enabling self-service accounts and automated onboarding.",
    challenge:
      "A SaaS company wanted to build a customer portal to enable self-service accounts and increase retention. They needed a solution that handled complex account mechanics, compliance gates, and automated onboarding.",
    solution:
      "We modeled account flows and lifecycle logic, delivering issuance APIs with built-in compliance gates and automated reporting hooks. The platform integrated with identity solutions and existing infrastructure to enable growth while maintaining regulatory compliance.",
    outcome:
      "Successfully launched a customer portal across 15 enterprise accounts. The platform processes automated monthly onboarding for 2,000+ users and maintains full compliance with regulations. Self-service adoption increased retention by an average of 15%.",
    metrics: [
      { label: "Accounts Onboarded", value: "2,000+" },
      { label: "Properties", value: "15" },
      { label: "Token Holders", value: "2,000+" },
      { label: "Liquidity Increase", value: "+15%" },
    ],
  },
  {
    id: "nft-launch",
    title: "NFT Collection Launch",
    serviceTags: ["NFT Programs", "Security Reviews"],
    summary:
      "Executed a complete marketplace go-to-market strategy from concept to launch, including product design and growth.",
    challenge:
      "A luxury brand wanted to enter Web3 with an NFT collection that provided real utility and maintained brand prestige. They needed end-to-end support from concept through launch, including smart contract development, artwork production, and minting infrastructure.",
    solution:
      "We built a comprehensive launch pipeline with tiered access controls, developed custom applications with payment mechanisms and future feature hooks, and coordinated with designers to produce launch-ready product. The infrastructure supported 10,000 concurrent users with zero downtime.",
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
    title: "Multi-City Crypto ATM Network",
    serviceTags: ["Crypto ATM Deployments", "Fiat On/Off-Ramps", "Crypto Custody"],
    summary:
      "Deployed and managed a 50-node cloud network with integrated payment rails and centralized monitoring.",
    challenge:
      "A financial services company wanted to establish a cloud network across major regions. They needed turnkey solutions for infrastructure, software, compliance, operations, and real-time monitoring.",
    solution:
      "We delivered custom infrastructure with enhanced security features, built a comprehensive management console for fleet monitoring, integrated payment rails for seamless conversion, and established a multi-site cloud network with centralized operations and compliance reporting.",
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
    title: "Crypto Payment Enablement for E-Commerce",
    serviceTags: ["Payments & Billing", "Crypto Custody", "Fiat On/Off-Ramps"],
    summary:
      "Enabled a major e-commerce platform to accept payments with automated settlement and reconciliation.",
    challenge:
      "An e-commerce platform processing $500M annually wanted to add payment options without increasing operational complexity. They needed multi-currency support, instant conversion options, and seamless integration with existing financial systems.",
    solution:
      "We implemented comprehensive access policies for key management, built merchant settlement rails with automatic conversion, and created reconciliation dashboards that integrated with their existing accounting systems. The solution supported 15+ currencies with real-time conversion rates.",
    outcome:
      "The platform now processes $3M monthly in payments with zero fraud incidents. Settlement time reduced from 3 days to instant, and accounting reconciliation became fully automated. Payment options increased checkout conversion by 8%.",
    metrics: [
      { label: "Monthly Payment Volume", value: "$3M" },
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
    role: "Founder & CEO",
    bio: "Chartered Accountant (CA(SA)) with an audit and internal audit background at PwC and EY, followed by 8+ years in crypto, fund management, product leadership and regulatory compliance. Bobby leads Perseus's strategy and brings audit-grade rigour to every engagement.",
    expertise: [
      "Application Security",
      "Security Auditing",
      "Integration Frameworks",
      "Regulatory Compliance",
    ],
    linkedin: "https://www.linkedin.com/in/bobby-jonker-04399a85/",
  },
  {
    id: "viktor-tyshchenko",
    name: "Viktor Tyshchenko",
    role: "CTO",
    bio: "Viktor leads Perseus's technology and security research, from application security and API testing to cryptographic implementations, and ensures all deliverables meet institutional-grade security standards. As the hands-on full-stack engineer, he builds and maintains the platforms behind Perseus engagements across SaaS platforms, identity solutions and payment infrastructure.",
    expertise: [
      "Application Security Testing",
      "Security Assurance",
      "Infrastructure Security",
      "Vulnerability Research",
    ],
    linkedin: "https://www.linkedin.com/in/viktor-tyshchenko-47b4119b/",
  },
  {
    id: "les-vorster",
    name: "Les Vorster",
    role: "Chief Marketing Officer",
    bio: "Les leads Perseus's marketing, brand and go-to-market, shaping how the company reaches founders, exchanges and protocols and turning security research into clear, credible stories.",
    expertise: [
      "SaaS Platform Development",
      "Identity Solutions",
      "Payment Infrastructure",
      "System Architecture",
    ],
    linkedin: "https://www.linkedin.com/in/les-vorster-29b3ab14b/",
  },
  {
    id: "olya-matveeva",
    name: "Olga Matveeva",
    role: "Head of Platform",
    bio: "Integration and security specialist with experience in platform frameworks, data pipelines and automated smart contract reviews. Olga leads Perseus's integration practice and compliance strategy.",
    expertise: [
      "Platform Integration",
      "Data & Analytics",
      "Custom Software",
      "Compliance Frameworks",
    ],
    linkedin: "https://www.linkedin.com/in/olga-vorster-matveeva-226884183/",
  },
];

export const testimonials: Testimonial[] = [
  {
    id: "dracula",
    company: "Dracula Protocol",
    quote:
      "The Perseus team not only provided a transparent and thorough security review, but did so in a timely and professional manner. We plan on using them consistently in order to prioritize the security of our users' data.",
    author: "Dio",
    authorTitle: "Founder",
  },
  {
    id: "hnc",
    company: "HNC Coin",
    quote:
      "As cyberattacks become more frequent and sophisticated, a proactive approach to identifying vulnerabilities can reduce the likelihood and severity of an attack. The Perseus team are experts in this! HNC Coin received an excellent security review in a very short time.",
    author: "Nikos Kakaniaris",
    authorTitle: "Chief Operating Officer",
  },
  {
    id: "gamexchange",
    company: "Gamexchange",
    quote:
      "As new users and teams come into the product, they can have confidence that our platform is secure and safe! Perseus helped us achieve the security standards we needed to scale with confidence.",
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
      "We ship secure products and then try to break them—before anyone else can. Our team combines development expertise with security testing to deliver hardened SaaS platforms from day one.",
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
      "From access, payments, and cloud to polished UX that users actually adopt. We handle the complete stack so you can focus on your business.",
    benefits: [
      "End-to-end solutions from APIs to user interfaces",
      "Proven patterns for custody, payments, and fiat conversion",
      "Production-ready infrastructure that scales",
      "User experiences designed for mass adoption",
    ],
  },
  {
    title: "Integration Natives",
    description:
      "Practical frameworks for integrations and data that align with compliance and operations. We've connected everything from payment rails to analytics tools.",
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
      "Comprehensive test coverage and assurance",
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
    description: "Clear artifacts for compliance, policy, and access reviews",
  },
  {
    title: "Unit Economics",
    description: "Lower infrastructure and ops costs through efficiency-aware design and automation",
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
      "Deep expertise across the SaaS stack—from applications and APIs to identity and payment infrastructure.",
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
  { value: "300+", label: "Businesses Secured" },
  { value: "1,000+", label: "Security Reviews Completed" },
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

export const perseusCodeCapabilities = [
  {
    title: "Static analysis",
    body: "SAST rules across your stack, SBOM generation, and a dedicated scanner for EVM smart contracts.",
  },
  {
    title: "Active testing (Harpe)",
    body: "Safe, non-destructive checks that prove real exposure — open redirects, access gaps, SQL and command injection points — without ever mutating your data.",
  },
  {
    title: "Owner-gated by design",
    body: "Every active test requires domain verification, a recorded authorization, and (for the deeper checks) a fresh backup acknowledgment and a testing window you control.",
  },
  {
    title: "Self-hosted",
    body: "Runs in your own infrastructure. Your code and findings never leave it.",
  },
];

export const sentinelCapabilities = [
  {
    title: "Live dashboard",
    body: "Threat detections as they happen: suspicious logins, unusual API traffic, exposed secrets, and configuration drift.",
  },
  {
    title: "Multi-hop tracing",
    body: "Follows suspicious activity across your services and integrations across up to three hops.",
  },
  {
    title: "Incident alerts",
    body: "Flags an incident the moment it hits a critical system.",
  },
  {
    title: "Service tracing",
    body: "A console for adding services and reading the activity around them.",
  },
  {
    title: "Activity backtrace",
    body: "Historical activity paths, alongside logs and event reads.",
  },
  {
    title: "Service dossiers",
    body: "Activity and incident history for a service, assembled from the signals Sentinel has followed.",
  },
] as const;
