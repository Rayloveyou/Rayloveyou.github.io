/**
 * experience-data.js
 * Companies, not dates — and no "current" marker. A contract recruiter scans
 * for scale and stack match; tenure and recency belong on the CV. Order is
 * most-recent-first, which carries the same information without a label.
 *
 * `outcomes` are one line each, metric first. `icons` must exist in tech-icons.js.
 */

export const experience = [
  {
    company: "iGaming & Fintech Platform",
    role: "DevOps / Site Reliability Engineer · Remote",
    focus: "Client under NDA · multi-region AWS estate · streaming data to the warehouse",
    outcomes: [
      "Moving CDC from AWS DMS to Debezium: a major cut in pipeline run cost",
      "Production stacks operated across a multi-region AWS estate",
      "Postgres change streams landing in BigQuery for every brand, reconciled daily",
      "All infrastructure in Terraform, applied through Atlantis plan review",
      "One alert ruleset for the whole estate, severity routed, a runbook behind each rule",
    ],
    icons: ["aws", "terraform", "ec2", "rds", "redis", "elasticache", "packer", "kafka", "bigquery", "grafana", "loki", "python"],
  },
  {
    company: "PREP",
    role: "DevOps / Platform Engineer",
    focus: "EdTech AI platform · on-premise GPU Kubernetes + multi-cloud GitOps",
    outcomes: [
      "Run a 12-node HA RKE2 cluster on bare metal serving three AI squads",
      "438 Applications delivered by ArgoCD across 5 clusters and 3 clouds",
      "Multi-tenant GPU sharing via NVIDIA GPU Operator + HAMI vGPU",
      "Weekly production health reporting across the whole estate",
    ],
    icons: ["rke2", "kubernetes", "argocd", "nvidia", "vault", "harbor", "prometheus", "grafana", "ansible", "alibaba"],
  },
  {
    company: "Sotatek",
    role: "DevOps Engineer",
    focus: "Multi-cloud AI, blockchain trading and B2B order management",
    outcomes: [
      "99.9% API availability SLA with error-budget burn-rate alerting",
      "38% cloud cost reduction — $5.2k to $3.2k per month",
      "53% faster deployments — 17 min to 8 min",
      "Redundant AWS EKS + GCP GKE estate deploying from one definition",
    ],
    icons: ["eks", "gcp", "argocd", "helm", "terraform", "jenkins", "docker", "loki", "grafana", "mongodb", "snowflake"],
  },
  {
    company: "Rabiloo",
    role: "DevOps Engineer",
    focus: "Enterprise ERP platform",
    outcomes: [
      "Led the migration from Docker Swarm to Kubernetes on Akamai LKE",
      "Active/active across AWS and Akamai for redundancy and cost",
      "20% faster deployments via multi-branch GitLab CI pipelines",
      "30% less manual setup through Python and Bash automation",
    ],
    icons: ["kubernetes", "akamai", "aws", "helm", "gitlab", "argocd", "elastic", "kibana", "python", "bash"],
  },
];
