/**
 * profile-data.js
 * Identity, hiring facts and headline metrics.
 *
 * Ordered for the audience that matters: a recruiter staffing a contract wants
 * availability, engagement model, certifications and proven numbers — in that
 * order — before they read a single sentence of prose.
 */

export const profile = {
  name: "Nghiem Xuan Dat",
  alias: "Ray",
  title: "DevOps / Site Reliability Engineer",
  location: "Hanoi, Vietnam",
  availability: "Available for contract & full-time",

  roles: [
    "DevOps Engineer",
    "Site Reliability Engineer",
    "Platform Engineer",
    "Kubernetes Administrator",
  ],

  tagline:
    "Kubernetes platforms that stay up, deploy themselves, and page you before your users do.",

  /** The recruiter's first five questions, answered without scrolling. */
  hiringFacts: [
    { icon: "check",     label: "Engagement",   value: "Contract · Full-time · Part-time" },
    { icon: "map-pin",   label: "Based in",     value: "Hanoi, Vietnam · GMT+7" },
    { icon: "activity",  label: "Work mode",    value: "Remote · Hybrid · On-site" },
    { icon: "terminal",  label: "Experience",   value: "4+ yrs production infrastructure" },
    { icon: "mail",      label: "Response",     value: "Within 24 hours" },
    { icon: "shield",    label: "Languages",    value: "Vietnamese (native) · English (IELTS 6.0)" },
  ],

  /** Hero strip — three numbers, no sentences. */
  heroStats: [
    { value: "4", suffix: "+", label: "Years production" },
    { value: "400", suffix: "+", label: "Apps on GitOps" },
    { value: "99.9", suffix: "%", label: "Availability SLA" },
  ],

  /** The proof board. `value` is numeric so counter.js can animate it. */
  metrics: [
    { value: 99.9, suffix: "%", decimals: 1, label: "API availability", note: "SLA held on critical journeys" },
    { value: 38,   suffix: "%", label: "Cloud spend cut",  note: "$5.2k → $3.2k / month" },
    { value: 53,   suffix: "%", label: "Faster deploys",   note: "17 min → 8 min" },
    { value: 200,  prefix: "<", suffix: "ms", label: "p95 latency", note: "AI processing SLO" },
  ],

  contact: {
    email: "datnghiem.work@gmail.com",
    phone: "+84 817 661 389",
    linkedin: "https://linkedin.com/in/datnxdevops",
    github: "https://github.com/Rayloveyou",
  },

  cvPath: "assets/cv/Nghiem-Xuan-Dat-DevOps-CV.pdf",
};

/**
 * Certifications. `badge` points at the official Credly artwork so the mark is
 * the recruiter's visual anchor rather than a text label.
 */
export const certifications = [
  {
    badge: "assets/badges/cka.png",
    name: "Certified Kubernetes Administrator",
    short: "CKA",
    issuer: "The Linux Foundation · CNCF",
  },
  {
    badge: "assets/badges/awssaa.png",
    name: "AWS Solutions Architect",
    short: "SAA",
    issuer: "Amazon Web Services · Associate",
  },
  {
    badge: "assets/badges/awsccp.png",
    name: "AWS Cloud Practitioner",
    short: "CCP",
    issuer: "Amazon Web Services · Foundational",
  },
];
