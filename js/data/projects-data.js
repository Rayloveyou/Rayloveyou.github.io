/**
 * projects-data.js
 * Featured engagements (with architecture) + open-source repositories.
 *
 * CONFIDENTIALITY: employer work is described at architecture level only —
 * no internal hostnames, endpoints, repository URLs or customer data.
 *
 * `summary` and `did` are shown only in the detail dialog; the card shows
 * `desc`, the metrics and the diagram.
 *
 * `diagram.tiers` renders top-to-bottom as a layered architecture view.
 * A node is { icon?, label } — `icon` must exist in js/modules/tech-icons.js;
 * nodes without one render as a plain labelled box.
 */

export const projectFilters = [
  { id: "all",           label: "All" },
  { id: "platform",      label: "Platform" },
  { id: "gitops",        label: "GitOps" },
  { id: "observability", label: "Observability" },
  { id: "cloud",         label: "Cloud & Cost" },
];

export const projects = [
  {
    id: "onprem-gpu-platform",
    kind: "Platform Engineering",
    org: "PREP",
    title: "On-Premise GPU Kubernetes Platform",
    desc: "Self-managed RKE2 on bare metal for NLP and ML workloads, with GPU shared across three AI squads.",
    summary:
      "The AI organisation needed GPU capacity it owned outright — cloud GPU pricing did not survive contact with the training budget, and the NLP workloads were steady enough to justify hardware. The brief was to turn a rack of servers into a platform three independent squads could self-serve against, without any of them being able to starve the others of GPU.",
    did: [
      "Provisioned every node from Ansible playbooks — masters, CPU workers and GPU workers — so a rebuild is a playbook run, not an afternoon",
      "Stood up RKE2 with a 3-node HA control plane and 9 workers, sized for a single-node failure with no capacity loss",
      "Deployed the NVIDIA GPU Operator with HAMI vGPU so several pods share one physical card, with per-squad quotas enforced at the namespace",
      "Ran distributed training on KubeRay, keeping Ray clusters ephemeral so idle GPUs return to the pool",
      "Moved every secret out of manifests into Vault, brokered into namespaces by External Secrets",
      "Added Longhorn for distributed block storage with RWX volumes via Share Manager, and Harbor as the internal registry",
    ],
    metrics: [
      { v: "12", l: "Prod nodes" },
      { v: "3×", l: "HA control plane" },
      { v: "3", l: "Squads served" },
    ],
    diagram: {
      tiers: [
        { label: "provision", nodes: [{ icon: "ansible", label: "Ansible" }, { icon: "linux", label: "Bare metal" }] },
        { label: "cluster",   nodes: [{ icon: "rke2", label: "RKE2 · 3 masters" }, { icon: "kubernetes", label: "9 workers" }] },
        { label: "gpu",       nodes: [{ icon: "nvidia", label: "GPU Operator" }, { label: "vGPU" }, { label: "KubeRay" }] },
        { label: "platform",  nodes: [{ icon: "vault", label: "Vault" }, { icon: "harbor", label: "Harbor" }, { label: "Longhorn" }] },
      ],
    },
    icons: ["rke2", "kubernetes", "nvidia", "ansible", "vault", "harbor", "prometheus", "grafana"],
    categories: ["platform", "observability"],
    featured: true,
  },
  {
    id: "multicluster-gitops",
    kind: "GitOps Architecture",
    org: "PREP",
    title: "Multi-Cluster GitOps Delivery",
    desc: "Two-tier ArgoCD ApplicationSets that removed every hardcoded cluster list — onboarding a cluster became a pull request.",
    summary:
      "Delivery had grown to five clusters across three clouds, and every new cluster meant hand-editing a list of clusters in several places. Drift was inevitable and onboarding was a day of work. The goal was to make the cluster inventory itself the only thing anyone edits.",
    did: [
      "Designed a two-tier ApplicationSet: a git generator discovers clusters from tag definitions, then a plugin generator expands each app and variant from repository metadata",
      "Wrote the generator config so apps declare their own variants and target cluster types — adding an app is one metadata file, not an ArgoCD change",
      "Layered Helm values base → defaults → environment overlay, so an override is visible rather than buried in a fork",
      "Migrated 73 legacy list-generator definitions off the old pattern without downtime on the running Applications",
      "Moved RBAC onto GitLab group membership so access follows the org chart instead of a hand-maintained policy file",
      "Result: onboarding a cluster became a pull request against the inventory repo",
    ],
    metrics: [
      { v: "438", l: "Applications" },
      { v: "30", l: "ApplicationSets" },
      { v: "5", l: "Clusters, 3 clouds" },
    ],
    diagram: {
      tiers: [
        { label: "source",   nodes: [{ icon: "gitlab", label: "Manifests" }, { label: "cluster tags" }] },
        { label: "generate", nodes: [{ icon: "argocd", label: "git gen" }, { icon: "argocd", label: "plugin gen" }] },
        { label: "render",   nodes: [{ icon: "helm", label: "Helm values" }] },
        { label: "clusters", nodes: [{ icon: "kubernetes", label: "VKS × 4" }, { icon: "alibaba", label: "ACK · HK" }] },
      ],
    },
    icons: ["argocd", "gitlab", "helm", "kubernetes", "alibaba", "vault"],
    categories: ["gitops", "platform"],
    featured: true,
  },
  {
    id: "notex-multicloud",
    kind: "Multi-Cloud SRE",
    org: "Sotatek · NoteX AI Suite",
    title: "Multi-Cloud AI Platform",
    desc: "Redundant AWS and GCP estate for an AI note-taking product, deploying from a single definition.",
    summary:
      "An AI note-taking product with a 50-engineer organisation behind it and a 99.9% availability commitment. Running on two clouds was a disaster-recovery requirement, but two clouds usually means two deployment processes and two sets of drift. It needed to be one.",
    did: [
      "Defined SLIs and SLOs for the user journeys that actually matter, rather than instrumenting everything and alerting on nothing",
      "Set a latency SLO of <200ms p95 for AI note processing and held it",
      "Implemented error-budget burn-rate alerting, so response starts while budget remains instead of after the SLA is already breached",
      "Architected redundant infrastructure across AWS EKS and GCP GKE with a tested recovery path, not a documented one",
      "Built modular Helm charts so both clouds deploy from one definition — 100% configuration consistency",
      "Orchestrated delivery through Cloud Build and ArgoCD, removing humans from the deploy path",
    ],
    metrics: [
      { v: "99.9%", l: "Availability SLA" },
      { v: "<200ms", l: "p95 processing" },
      { v: "2", l: "Clouds, one pipeline" },
    ],
    diagram: {
      tiers: [
        { label: "ci",      nodes: [{ icon: "gcp", label: "Cloud Build" }, { icon: "ghactions", label: "GitHub Actions" }] },
        { label: "deliver", nodes: [{ icon: "argocd", label: "ArgoCD" }, { icon: "helm", label: "Modular charts" }] },
        { label: "run",     nodes: [{ icon: "eks", label: "AWS EKS" }, { icon: "gcp", label: "GCP GKE" }] },
        { label: "observe", nodes: [{ icon: "prometheus", label: "SLO + burn" }, { icon: "grafana", label: "Grafana" }] },
      ],
    },
    icons: ["eks", "gcp", "argocd", "helm", "terraform", "prometheus", "grafana", "docker"],
    categories: ["platform", "observability", "cloud"],
    featured: true,
  },
  {
    id: "vauld-cost",
    kind: "Cost & Observability",
    org: "Sotatek · Vauld",
    title: "Trading Platform Cost Turnaround",
    desc: "Cut a blockchain trading platform's AWS bill by over a third while making it faster to ship to.",
    summary:
      "A blockchain trading platform whose AWS bill had grown faster than its traffic, with a 17-minute deploy that discouraged shipping. Two problems with one root cause: nobody had revisited the original sizing or pipeline since launch.",
    did: [
      "Audited AWS architecture and resource scaling, then right-sized — monthly spend fell from $5,200 to $3,200",
      "Re-engineered the Jenkins pipelines, cutting deploys from 17 minutes to 8",
      "Built centralised logging and monitoring on Loki and Grafana, which materially improved MTTD on real-time errors",
      "Implemented analytics pipelines on Snowflake, Stitch and Metabase for trustworthy user-behaviour data",
      "Hardened AWS resource and database security through tighter access control and encryption at rest",
    ],
    metrics: [
      { v: "38%", l: "Spend cut" },
      { v: "53%", l: "Faster deploys" },
      { v: "17→8", l: "Min per deploy" },
    ],
    diagram: {
      tiers: [
        { label: "ci",      nodes: [{ icon: "jenkins", label: "Jenkins" }, { icon: "docker", label: "Docker" }] },
        { label: "run",     nodes: [{ icon: "aws", label: "AWS ECS" }, { icon: "nginx", label: "Edge" }] },
        { label: "data",    nodes: [{ icon: "mongodb", label: "Mongo" }, { icon: "snowflake", label: "Snowflake" }, { icon: "metabase", label: "Metabase" }] },
        { label: "observe", nodes: [{ icon: "loki", label: "Loki" }, { icon: "grafana", label: "Grafana" }] },
      ],
    },
    icons: ["aws", "jenkins", "docker", "mongodb", "snowflake", "metabase", "loki", "grafana"],
    categories: ["cloud", "observability"],
    featured: true,
  },
  {
    id: "oneisoftware-eks",
    kind: "GitOps & IaC",
    org: "Sotatek · OneIsoftware",
    title: "Order Management on EKS",
    desc: "Replaced an hours-long manual release with GitOps on fully Terraform-provisioned EKS clusters.",
    summary:
      "A B2B order-management platform releasing by hand, taking hours per deploy, with infrastructure that had drifted away from whatever was last written down. It also had a security compliance review coming.",
    did: [
      "Introduced a GitOps workflow on ArgoCD — deploy cycle went from hours to roughly 15 minutes",
      "Rebuilt EKS provisioning entirely in Terraform, eliminating configuration drift",
      "Refactored Terraform state and right-sized resources, cutting monthly cloud cost by 30%",
      "Deployed Prometheus, Grafana and Loki across every microservice",
      "Configured AWS KMS for secret management and S3 bucket policies to pass the compliance review",
    ],
    metrics: [
      { v: "~15min", l: "Deploy cycle" },
      { v: "30%", l: "Cost reduction" },
      { v: "0", l: "Config drift" },
    ],
    diagram: {
      tiers: [
        { label: "iac",     nodes: [{ icon: "terraform", label: "Terraform" }] },
        { label: "deliver", nodes: [{ icon: "ghactions", label: "Actions" }, { icon: "argocd", label: "ArgoCD" }, { icon: "helm", label: "Helm" }] },
        { label: "run",     nodes: [{ icon: "eks", label: "AWS EKS" }, { icon: "kafka", label: "Kafka" }, { icon: "redis", label: "Redis" }] },
        { label: "data",    nodes: [{ label: "Aurora" }, { icon: "s3", label: "S3 + KMS" }] },
      ],
    },
    icons: ["eks", "terraform", "ghactions", "argocd", "helm", "kafka", "redis", "s3"],
    categories: ["gitops", "cloud"],
    featured: true,
  },
  {
    id: "erp-migration",
    kind: "Platform Migration",
    org: "Rabiloo · ERP",
    title: "Docker Swarm → Kubernetes",
    desc: "Moved an enterprise ERP off Swarm onto Kubernetes, then split it across two clouds for redundancy.",
    summary:
      "An enterprise ERP platform running on Docker Swarm that had outgrown it — no meaningful self-healing, and scaling meant manual intervention. The migration had to happen without a maintenance window the business would notice.",
    did: [
      "Led the migration from Docker Swarm to Kubernetes on Akamai LKE, phased so rollback stayed available at every step",
      "Split the resulting architecture across AWS and Akamai for redundancy and cost arbitrage",
      "Optimised multi-branch GitLab CI/CD pipelines, cutting deployment time by 20%",
      "Wrote Python and Bash automation for log management and infrastructure provisioning, reducing manual setup by 30%",
      "Deployed the ELK stack for centralised logging across the platform",
    ],
    metrics: [
      { v: "20%", l: "Faster deploys" },
      { v: "30%", l: "Less manual setup" },
      { v: "2", l: "Clouds, active/active" },
    ],
    diagram: {
      tiers: [
        { label: "from",    nodes: [{ icon: "docker", label: "Docker Swarm" }] },
        { label: "ci",      nodes: [{ icon: "gitlab", label: "GitLab CI" }, { icon: "argocd", label: "ArgoCD" }] },
        { label: "to",      nodes: [{ icon: "akamai", label: "Akamai LKE" }, { icon: "aws", label: "AWS" }] },
        { label: "observe", nodes: [{ icon: "elastic", label: "Elastic" }, { icon: "kibana", label: "Kibana" }] },
      ],
    },
    icons: ["kubernetes", "akamai", "aws", "docker", "gitlab", "argocd", "elastic", "python"],
    categories: ["platform", "cloud"],
    featured: true,
  },
];

/** Public repositories — supporting evidence, kept compact on purpose. */
export const repos = [
  {
    title: "DevOps-Challenge",
    desc: "HA trading platform reference architecture on AWS.",
    icons: ["eks", "kafka", "terraform", "argocd"],
    url: "https://github.com/Rayloveyou/DevOps-Challenge",
  },
  {
    title: "Microservice-Express-NextJS",
    desc: "Event-driven ticketing platform on Kubernetes.",
    icons: ["typescript", "node", "nextjs", "mongodb", "redis", "kubernetes"],
    url: "https://github.com/Rayloveyou/Microservice-Express-NextJS",
  },
  {
    title: "Knative-Istio-EKS",
    desc: "Scale-to-zero microservices behind an Istio mesh.",
    icons: ["knative", "istio", "eks", "helm"],
    url: "https://github.com/Rayloveyou/Knative-Istio-EKS-Microservice",
  },
  {
    title: "TerraformCloud-CICD",
    desc: "Zero-downtime infrastructure delivery with policy gates.",
    icons: ["terraform", "aws", "ghactions"],
    url: "https://github.com/Rayloveyou/TerraformCloud_CICD",
  },
  {
    title: "claude-skills",
    desc: "Turns long threads and incident logs into a decision-ready digest.",
    icons: ["python", "github"],
    url: "https://github.com/Rayloveyou/claude-skills",
  },
  {
    title: "archify",
    desc: "Diagram-as-code tool I use to document infrastructure.",
    icons: ["node", "github"],
    url: "https://github.com/tt-a1i/archify",
  },
];
