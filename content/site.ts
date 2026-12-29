export interface NavLinkItem {
  label: string;
  href: string;
}

export interface ConnectLinkItem {
  label: string;
  href: string;
  external: boolean;
}

export const SITE = {
  name: "Qquest.",
  title: "Qquest.: Kyu QQuest? Because we like to ask why.",
  titleTemplate: "%s | Qquest.",
  tagline: "Kyu QQuest? Because we like to ask why.",
  heroTagline: "Because we like to ask why.",
  description:
    "QQuest is the quantum computing club of MIT-ADT University, Pune. We run events, build projects and publish a weekly digest of what happened in quantum.",
  footerDescription:
    "The permanent quantum computing club of MIT Art, Design and Technology University, Pune.",
  disclaimer:
    "Qiskit and IBM are trademarks of IBM. QQuest is an independent student club at MIT-ADT University and is not run by IBM.",
  copyrightYear: 2026,
  copyrightSuffix:
    "QQuest • MIT-ADT University, Pune. 100% Free & Open Source.",
  email: "qquest@mitadt.edu.in",
  githubUrl: "https://github.com/qquestclub",
  qffMicrositeUrl: "https://qff-2026-site.vercel.app/",
  qffRegistrationUrl: "https://qff-2026-site.vercel.app/register",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://qquest-club-site.vercel.app",
  logoPath: "/brand/logo.png",
  ogImage: {
    url: "/og-image.png",
    width: 1672,
    height: 941,
    alt: "Qquest. — Quantum Technology Club at MIT-ADT University, Pune",
    type: "image/png",
  },
  keywords: [
    "QQuest",
    "Quantum Computing",
    "MIT-ADT University",
    "Pune",
    "Qiskit",
    "Cutting Qubit",
    "Qiskit Fall Fest",
    "Quantum Technology Club",
  ],
} as const;

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Digest", href: "/digest" },
  { label: "Events", href: "/events" },
  { label: "Projects", href: "/projects" },
  { label: "Team", href: "/team" },
  { label: "About", href: "/about" },
] as const;

export const NAV_CTA: NavLinkItem = {
  label: "Join",
  href: "/join",
} as const;

export const FOOTER_NAVIGATION: readonly NavLinkItem[] = [
  ...NAV_LINKS,
  NAV_CTA,
] as const;

export const FOOTER_CONNECT: readonly ConnectLinkItem[] = [
  { label: "Email Club", href: `mailto:${SITE.email}`, external: false },
  { label: "GitHub Org", href: SITE.githubUrl, external: true },
  {
    label: "Qiskit Fall Fest 2026 ↗",
    href: SITE.qffMicrositeUrl,
    external: true,
  },
  { label: "RSS Feed", href: "/feed.xml", external: false },
] as const;

export const HOME_COPY = {
  hero: {
    heading: "Qquest.",
    tagline: "Because we like to ask why.",
    description:
      "QQuest is the quantum computing club of MIT-ADT University, Pune. We run events, build projects and publish a weekly digest of what happened in quantum.",
    primaryCta: { label: "Explore Work", href: "#projects" },
    secondaryLinks: [
      { label: "Join club →", href: "/join" },
      { label: "Weekly Digest →", href: "/digest" },
    ],
    meta: {
      institution: "MIT-ADT UNIVERSITY // PUNE",
      season: "AUTUMN 2026",
    },
    specs: {
      headline: "Demystifying Quantum Physics Through Code.",
      subcopy:
        "An open community of student researchers, engineers, and curious minds running experiments on real IBM superconducting quantum processors.",
      items: [
        { label: "HARDWARE", value: "IBM Quantum Heron & Eagle" },
        { label: "STACK", value: "Qiskit 1.0 · Python · OpenQASM" },
        { label: "MISSION", value: "Peer-Reviewed & 100% Open Access" },
      ],
      footerPrompt: "Explore Flagship Event Below ↓",
    },
  },
  showcase: {
    qff: {
      number: "01.",
      badge: "FREE & OPEN",
      title: "Qiskit Fall Fest 2026",
      meta: "3 NOVEMBER 2026 · IN-PERSON",
      summary:
        "A one-day quantum computing event with two sessions, Quantum 101 and Hands-on with Qiskit, on real IBM quantum hardware.",
      ctaLabel: "View Event Details",
      ctaHref: "/events/qff-2026",
      card: {
        eyebrow: "EVENT / MIT-ADT PUNE",
        tag: "FLAGSHIP",
        title: "Qiskit Fall Fest 2026 at MIT-ADT",
        location: "MIT Art, Design and Technology University, Pune",
        sessions: [
          "Session 1: Quantum 101 (talk, no prerequisites)",
          "Session 2: Hands-on with Qiskit (workshop, bring a laptop & basic Python)",
        ],
        micrositeLabel: "Visit Event Microsite ↗",
        micrositeUrl: SITE.qffMicrositeUrl,
      },
    },
    digest: {
      number: "02.",
      title: "Cutting Qubit",
      meta: "WEEKLY NEWS · SOURCED & FACT-CHECKED",
      summary:
        "Like a hot cup of cutting chai, our weekly digest is short, strong, and grounded in reality. Every issue examines arXiv preprints, hardware announcements, and India’s quantum landscape—with every single claim citing verified primary sources.",
      ctaLabel: "Read Latest Issue",
      fallbackHref: "/digest",
      citationNote: "Mandatory Source Citation (INV-3)",
    },
    project: {
      number: "03.",
      title: "Sample project: Bell state explorer",
      meta: "2026 · ONGOING",
      summary:
        "A sample project card that shows what a project page looks like. Replace it with a real club project.",
      ctaLabel: "View Project Details",
      ctaHref: "/projects/sample-project",
      repoLabel: "View Repository",
      repoUrl: SITE.githubUrl,
      card: {
        eyebrow: "LABS / OPEN SOURCE",
        tag: "QISKIT 1.0",
        subtitle: "Quantum Circuit Tomography",
        snippet: [
          "qc = QuantumCircuit(2)",
          "qc.h(0)",
          "qc.cx(0, 1) # Entangle",
          "# |ψ⟩ = 1/√2 (|00⟩ + |11⟩)",
        ].join("\n"),
        browseLabel: "Browse All Projects →",
        browseHref: "/projects",
      },
    },
    philosophy: {
      number: "04.",
      title: "Why “Kyu QQuest”?",
      meta: "THE CLUB PHILOSOPHY",
      summary:
        "In Hindi, “Kyun” means why. Quantum computing is surrounded by massive headlines and venture buzz. We created QQuest to give students a direct, rigorous environment to write circuits, test error profiles on real hardware, and ask whether the physics actually holds up.",
      ctaLabel: "Read About the Club",
      ctaHref: "/about",
      card: {
        eyebrow: "IDENTITY / SPIRIT",
        tag: "DESI CURIOSITY",
        heading: "“Kyun?” (क्यों)",
        quote:
          "Why settle for marketing headlines when you can test the algorithm? Curiosity is the first quantum leap.",
        pillars: [
          "01. Citations over claims",
          "02. Transmon hardware over theory",
          "03. Continuity across batches",
        ],
        storyLabel: "Read Club Story →",
        storyHref: "/about",
      },
    },
  },
  joinBanner: {
    eyebrow: "GET IN TOUCH",
    heading: "Curious about quantum? Come build with us.",
    description:
      "QQuest is open to students across all years and engineering streams at MIT-ADT University. You do not need a background in theoretical physics—just curiosity and willingness to write code.",
    ctaLabel: "Apply to Join the Club",
    ctaHref: "/join",
    email: SITE.email,
  },
} as const;

export const ABOUT_PAGE = {
  title: "About QQuest",
  description: "Who we are, what we run, and what Kyu QQuest means.",
  intro:
    "QQuest is the quantum computing club of MIT-ADT University, Pune. We run workshops and events, build projects with Qiskit, and publish a weekly digest of what happened in quantum.",
  kyuSection: {
    heading: "Kyu QQuest?",
    emphasizedWord: "Kyu",
    explanationAfterEmphasis:
      ' is "why" in Hindi. The club is built around curiosity: ask why, then find out.',
    placeholderTitle: "Placeholder.",
    placeholderBeforeCode:
      "The real meaning and tagline are decided in task M1-BRAND-01. Replace this section when that decision is recorded in ",
    placeholderCode: "spec/decisions.md",
    placeholderAfterCode: ".",
  },
  whatWeDoSection: {
    heading: "What we do",
    items: [
      {
        label: "Events",
        text: "such as Qiskit Fall Fest 2026.",
        href: "/events",
      },
      {
        label: "Projects",
        text: "built by members, with credit to everyone involved.",
        href: "/projects",
      },
      {
        label: "The digest",
        text: "a weekly source-cited explainer, written by members.",
        href: "/digest",
      },
    ],
  },
} as const;

export const JOIN_PAGE = {
  title: "Join QQuest",
  description: "How to become a member of the QQuest quantum computing club.",
  ctaLabel: "See us on GitHub",
  ctaUrl: SITE.githubUrl,
  intro:
    "Anyone curious about quantum computing is welcome. You do not need a physics background.",
  placeholderTitle: "Placeholder.",
  placeholderBeforeCode:
    "The real sign-up form link replaces the button above in task ",
  placeholderCode: "M1-JOIN-01",
  placeholderAfterCode:
    ". Until then the button points at our GitHub organisation, so it never leads nowhere.",
  closing:
    "Write for the digest, build a project, or help run an event. Pick whatever interests you.",
} as const;

export const NOT_FOUND_COPY = {
  code: "404",
  title: "Page not found",
  description: "This experiment collapsed. The page you wanted is not here.",
  ctaLabel: "Back to the home page",
  ctaHref: "/",
} as const;
