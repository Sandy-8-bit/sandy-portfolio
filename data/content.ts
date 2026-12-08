
export const person = {
  name: "Santhosh V P",
  role: "Full Stack Developer",
  location: "CBE-47, Tamil Nadu",
  phone: "+91 9715524124",
  email: "santhoshvenugopal2004@gmail.com",
  linkedin: "https://www.linkedin.com/",   // TODO: replace with real URL
  github: "https://github.com/",           // TODO: replace with real URL
  summary:
    "Full-stack Web developer with 3+ years of experience building scalable applications, websites, and backend systems. Skilled across frontend and backend with a focus on performance and maintainable architectures. Experienced delivering premium animated frontends, enterprise management platforms, and SaaS products across multiple concurrent roles.",
} as const;

export const experience = [
  {
    role: "Full Stack Developer",
    company: "Wise Work",
    period: "Sep 2024 – Present",
    type: "Full-time",
    points: [
      "Built and shipped an end-to-end Course Platform & Management Website — handling architecture, backend APIs, and frontend delivery.",
      "Designed and delivered 5 premium animated landing pages using Next.js, Tailwind CSS, and GSAP, significantly elevating the company's digital presence.",
      "Managed and evolved the company's software branding — building a reusable component library and design system adopted across all products.",
      "Collaborated cross-functionally to define UI/UX standards and ensure consistent, high-quality user experiences across all web properties.",
    ],
  },
  {
    role: "Full Stack Developer",
    company: "Eight Bit Technologies",
    period: "Jan 2024 – Aug 2024",
    type: "Part-time",
    points: [
      "Developed a comprehensive Payroll Management Software with salary computation, leave tracking, and statutory compliance features.",
      "Building an On-Demand Service Booking platform, enabling real-time scheduling, service provider management, and customer-facing booking flows.",
    ],
  },
] as const;

export const education = {
  degree: "Bachelor of Technology in Artificial Intelligence and Machine Learning",
  school: "SNS College of Technology",
  period: "Nov 2022 – May 2026",
  cgpa: "7.8",
} as const;

export const skills = {
  Frontend: ["React", "Next.js", "TypeScript", "Tailwind", "ShadCN", "GSAP", "React-Motion", "TanStack Query"],
  Backend: ["NestJS", "Express.js", "FastAPI", "PostgreSQL", "MongoDB", "Redis", "MySQL", "WebRTC", "WebSockets"],
  Tools: ["Git/GitHub", "Figma", "Docker", "Postman", "Insomnia", "Vercel", "Render", "AWS"],
} as const;

export const patent = {
  title: "WEARIN – Augmented Reality T-Shirt Patent",
  status: "Published",
  blurb:
    "Published a patent for an innovative Augmented Reality T-shirt that brings printed designs to life through interactive digital experiences using AR technology.",
} as const;

export const projects = [
  {
    id: "course-portal",
    title: "Course Management & Learning Portal",
    org: "Wise Work",
    summary:
      "Full-stack course platform where instructors can create, manage, and publish structured courses with video modules, assessments, and progress tracking for learners.",
    features: ["Role-based dashboards (admin, instructor, student)", "Content scheduling", "Enrollment management"],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL"],
  },
  {
    id: "electronics-service",
    title: "On-Demand Electronics Service App",
    org: "Eight Bit Technologies",
    summary:
      "On demand service platform for electronics repair (phones, laptops, tablets) — customers book authorised service centre visits, track repair status, and manage device insurance claims in real time.",
    features: ["Service provider onboarding", "Slot-based scheduling", "Repair status timeline", "Insurance tracking", "Multi-city support"],
    stack: ["React", "TypeScript", "Next.js", "PostgreSQL", "Tailwind CSS"],
  },
  {
    id: "pos-billing",
    title: "POS Billing Software",
    org: "Eight Bit Technologies",
    summary:
      "Developed a comprehensive POS Billing Software featuring product management, billing, inventory tracking, sales reporting, and customer management for Hotel businesses.",
    features: ["Product management", "Billing", "Inventory tracking", "Sales reporting", "Customer management"],
    stack: ["React", "ElectronJS", "TypeScript", "Tailwind CSS", "Shadcn", "React-Motion", "TanStack Query"],
  },
  {
    id: "hrms-payroll",
    title: "HRMS & Payroll System",
    org: "Eight Bit Technologies",
    summary:
      "Enterprise HR suite with payroll engine, leave/attendance tracking, and audit workflows supporting complex organisational hierarchies.",
    features: ["Payroll engine", "Leave & attendance tracking", "Audit workflows", "Complex org hierarchies"],
    stack: ["React", "ElectronJS", "TypeScript", "Tailwind CSS", "Shadcn", "React-Motion", "TanStack Query"],
  },
  {
    id: "msm-field-service",
    title: "MSM Field Service Management",
    org: "Eight Bit Technologies",
    summary:
      "Field service app for complaints, engineer scheduling, repairs, and claims — with ticket lifecycle, dashboards, QR scanning, CSV exports, multi-tenant support, and PWAs.",
    features: ["Ticket lifecycle", "Dashboards", "QR scanning", "CSV exports", "Multi-tenant support", "PWA"],
    stack: ["React", "TypeScript", "Express.js", "PostgreSQL"],
  },
  {
    id: "catering-system",
    title: "Catering Service Management System",
    org: "Eight Bit Technologies",
    summary:
      "End-to-end platform for catering operations — covering order intake, menu & stock management, real-time inventory tracking, billing with GST, and delivery scheduling.",
    features: ["Order intake", "Menu & stock management", "Real-time inventory", "Billing with GST", "Delivery scheduling"],
    stack: ["React", "TypeScript", "Express.js", "PostgreSQL"],
  },
] as const;

