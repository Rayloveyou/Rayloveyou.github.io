/**
 * skills-data.js
 * The stack wall. Icons carry the information; labels appear on hover only.
 * Keys must exist in js/modules/tech-icons.js.
 */

export const stackGroups = [
  {
    title: "Orchestration",
    icons: ["kubernetes", "rke2", "docker", "helm", "istio", "knative", "harbor", "nvidia"],
  },
  {
    title: "CI/CD & GitOps",
    icons: ["argocd", "gitlab", "ghactions", "jenkins", "github"],
  },
  {
    title: "Infrastructure as Code",
    icons: ["terraform", "ansible", "packer", "vault", "linux", "nginx"],
  },
  {
    title: "Observability",
    icons: ["prometheus", "grafana", "loki", "cloudwatch", "elastic", "kibana", "sentry", "otel"],
  },
  {
    title: "Cloud",
    icons: ["aws", "gcp", "alibaba", "akamai", "eks", "ec2", "rds", "elasticache", "s3", "route53"],
  },
  {
    title: "Data & Code",
    icons: ["kafka", "bigquery", "redis", "mongodb", "postgres", "snowflake", "python", "bash", "typescript", "node"],
  },
];

/**
 * What I get hired to do. Each is one line — the detail lives in the work
 * section, and a recruiter is scanning for a match, not reading an essay.
 */
export const services = [
  { icon: "kubernetes", brand: true, title: "Kubernetes platforms",   body: "Build and run production clusters — managed or bare metal." },
  { icon: "argocd",     brand: true, title: "GitOps delivery",        body: "Git becomes the only path to production. No click-ops." },
  { icon: "prometheus", brand: true, title: "SLO & observability",    body: "SLIs, error budgets and alerts that page on symptoms." },
  { icon: "terraform",  brand: true, title: "Infrastructure as Code", body: "Every environment reproducible from a repository." },
  { icon: "aws",        brand: true, title: "Cloud cost control",     body: "Typically 30–40% off the bill, headroom intact." },
  { icon: "nvidia",     brand: true, title: "GPU & AI infrastructure",body: "vGPU sharing and Ray clusters for ML workloads." },
  { icon: "kafka",      brand: true, title: "Streaming data",         body: "Change capture from production to the warehouse, reconciled." },
  { icon: "rds",        brand: true, title: "Databases in production",body: "Aurora Postgres and Redis: sizing, failover, slow queries." },
];

/** Ticker contents — rendered as brand marks, duplicated for a seamless loop. */
export const techTicker = [
  "kubernetes", "argocd", "terraform", "prometheus", "grafana", "helm",
  "aws", "gcp", "docker", "ansible", "istio", "gitlab", "ghactions",
  "vault", "kafka", "redis", "python", "rke2", "jenkins", "nvidia",
  "rds", "bigquery", "route53", "loki",
];
