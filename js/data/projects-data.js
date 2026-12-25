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
  { id: "data",          label: "Data & Streaming" },
  { id: "cloud",         label: "Cloud & Cost" },
];

export const projects = [
  {
    id: "dms-to-debezium",
    kind: "Migration & Cost",
    org: "iGaming & Fintech Platform",
    title: "DMS to Debezium CDC Migration",
    desc: "Moving production change data capture from AWS DMS to Debezium on MSK Connect, one group at a time, with near-zero downtime.",
    summary:
      "Always-on DMS replication instances were the largest cost in the change data capture pipeline, and they billed the same whether a market was busy or idle. Debezium on MSK Connect does the same job on much smaller capacity. The risk is in the switch: the warehouse has to stay complete while two pipelines run side by side.",
    did: [
      "Took the migration through staging first, then a canary, then production batches",
      "Ran both pipelines in parallel and confirmed the data matched before retiring DMS",
      "Took staging fully off DMS",
      "Benchmarked the initial bulk load and raised connector capacity where the numbers called for it",
      "Wrote the operations runbook for the new pipeline",
    ],
    metrics: [
      { v: "Lower", l: "CDC run cost" },
      { v: "~0", l: "Downtime target" },
      { v: "Canary", l: "Then batches" },
    ],
    diagram: {
      tiers: [
        { label: "source", nodes: [{ icon: "postgres", label: "Aurora Postgres" }, { label: "WAL" }] },
        { label: "before", nodes: [{ label: "AWS DMS" }] },
        { label: "after",  nodes: [{ label: "Debezium" }, { icon: "kafka", label: "MSK Connect" }] },
        { label: "sink",   nodes: [{ icon: "bigquery", label: "BigQuery" }] },
      ],
    },
    icons: ["postgres", "kafka", "bigquery", "aws", "terraform"],
    categories: ["data", "cloud"],
    featured: true,
  },
  {
    id: "multiregion-estate",
    kind: "Cloud Operations",
    org: "iGaming & Fintech Platform",
    title: "Multi-Region Production Estate",
    desc: "A multi-region production estate, every market stack described by the same Terraform module set.",
    summary:
      "Each market the business enters gets its own isolated stack: its own network, database cluster, cache tier, load balancer and CDN. That isolation is good for blast radius and painful for whoever has to keep many of them consistent. The work is keeping one module set able to describe every group, and keeping the gap between what is running and what is written down at zero.",
    did: [
      "Brought the groups under one reusable Terraform module set, so a new market needs a folder of values and no fresh design work",
      "Moved delivery onto a branch, pull request and plan review gate, which took apply off the main branch",
      "Audited the fleet against live AWS state on a schedule, catching renamed instances and orphaned certificates before they turned into incidents",
      "Kept the inventory honest across SSH config, monitoring targets and Terraform state, so all three describe the same fleet",
      "Wrote the build order for a new group as a runbook, which turned a multi-day setup into something another engineer can follow",
    ],
    metrics: [
      { v: "Multi", l: "AWS regions" },
      { v: "1", l: "Terraform module set" },
      { v: "Live", l: "State audits" },
    ],
    diagram: {
      tiers: [
        { label: "iac",     nodes: [{ icon: "terraform", label: "Terraform" }, { icon: "github", label: "PR plan gate" }] },
        { label: "edge",    nodes: [{ icon: "route53", label: "Route 53" }, { label: "CloudFront" }, { label: "ALB" }] },
        { label: "compute", nodes: [{ icon: "ec2", label: "EC2 fleet" }, { icon: "nginx", label: "Routing tier" }] },
        { label: "data",    nodes: [{ icon: "rds", label: "Aurora" }, { icon: "redis", label: "Redis" }, { icon: "s3", label: "S3" }] },
      ],
    },
    icons: ["aws", "terraform", "ec2", "rds", "redis", "route53", "s3", "github"],
    categories: ["cloud", "platform"],
    featured: true,
  },
  {
    id: "cdc-bigquery",
    kind: "Data Platform",
    org: "iGaming & Fintech Platform",
    title: "Change Data Capture into BigQuery",
    desc: "Postgres change streams from every production group landing in the warehouse within minutes, reconciled against the source daily.",
    summary:
      "Analytics needed production data without querying production databases. The pipeline reads the Postgres write-ahead log through Debezium, publishes to Kafka on MSK, and lands rows in BigQuery. Building it is the easy half. The hard half is proving no row ever goes missing, because a dead connector, a publication that excludes a partition and an update event dropped in flight all look identical from outside, which is to say they look like nothing at all.",
    did: [
      "Ran Debezium source connectors on MSK Connect for every group, landing partitioned tables in BigQuery",
      "Built a reconciliation tool that counts source rows against warehouse rows per table and per day, so a gap is found by a schedule instead of by an analyst",
      "Traced and backfilled stale rows caused by update events the pipeline had dropped across the estate",
      "Routed long-range backfills through DMS and S3 instead of the live script path, which kept the write-ahead log from backing up behind them",
      "Added alerting for connector tasks that stop without reporting a failure, the mode that costs the most because nothing turns red",
    ],
    metrics: [
      { v: "All", l: "Brands streaming" },
      { v: "Minutes", l: "Source to warehouse" },
      { v: "Daily", l: "Gap reconciliation" },
    ],
    diagram: {
      tiers: [
        { label: "source", nodes: [{ icon: "postgres", label: "Aurora Postgres" }, { label: "WAL" }] },
        { label: "stream", nodes: [{ label: "Debezium" }, { icon: "kafka", label: "MSK Connect" }] },
        { label: "sink",   nodes: [{ icon: "bigquery", label: "BigQuery" }, { icon: "s3", label: "S3 backfill" }] },
        { label: "verify", nodes: [{ icon: "python", label: "Gap recon" }, { icon: "slack", label: "Alerts" }] },
      ],
    },
    icons: ["postgres", "kafka", "bigquery", "s3", "aws", "python", "grafana"],
    categories: ["data", "observability"],
    featured: true,
  },
  {
    id: "estate-alerting",
    kind: "Observability",
    org: "iGaming & Fintech Platform",
    title: "Alerting That Pages on Symptoms",
    desc: "One alert ruleset for the whole estate, severity routed, with a runbook behind every rule that survived the cull.",
    summary:
      "The estate had alerts that fired often and told nobody anything useful. Several were saw-tooth graphs from queues that drain themselves, which page at three in the morning and clear before anyone opens a laptop. The work was separating rules that describe something a user would notice from rules that describe normal machine behaviour, then giving each survivor a runbook.",
    did: [
      "Generated the ruleset per group instead of hand-editing dozens of YAML files, so a new group inherits the full set on day one",
      "Split severity into paging and non-paging, and stopped self-healing conditions from paging at all",
      "Wrote a runbook per rule holding the query, the shape the graph should have and the first three things to check",
      "Rolled out database health dashboards for every group from a single template",
      "Replaced queue-depth alerting with queue-drain-failure alerting, which removed the largest source of recurring noise",
    ],
    metrics: [
      { v: "All", l: "Groups covered" },
      { v: "P0/P1", l: "Severity routing" },
      { v: "1:1", l: "Rules to runbooks" },
    ],
    diagram: {
      tiers: [
        { label: "collect", nodes: [{ icon: "prometheus", label: "Prometheus" }, { icon: "cloudwatch", label: "CloudWatch" }] },
        { label: "store",   nodes: [{ icon: "grafana", label: "Tempo" }, { icon: "loki", label: "Loki" }] },
        { label: "alert",   nodes: [{ icon: "grafana", label: "Grafana rules" }, { label: "P0 / P1 routing" }] },
        { label: "respond", nodes: [{ icon: "slack", label: "On-call" }, { label: "Runbooks" }] },
      ],
    },
    icons: ["grafana", "prometheus", "loki", "cloudwatch", "slack", "python"],
    categories: ["observability"],
    featured: true,
  },
  {
    id: "brand-delivery",
    kind: "Delivery Automation",
    org: "iGaming & Fintech Platform",
    title: "Brand and Domain Delivery, Automated",
    desc: "Launching a storefront on an existing group went from a day of console work to a reviewed pull request and a bot run.",
    summary:
      "Every new brand needs a bucket, a CDN tenant, a certificate, DNS records and a back-office twin. Three different historical patterns existed for how that was wired, and nothing in the naming convention tells you which one a group uses. So the first job was working that out from the API, because applying the wrong pattern looks perfectly fine in a plan and breaks cache invalidation weeks later.",
    did: [
      "Mapped the three CDN patterns in the estate and documented how to identify one from the API instead of from a name",
      "Wrote a Terraform module per pattern, so a brand becomes a block of values instead of a hand-assembled set of resources",
      "Automated the deploy end to end: bucket, CDN tenant, certificate, DNS records and storefront configuration",
      "Found a migration bug where a moved tenant kept invalidating a distribution it no longer belonged to",
      "Cut the handover to the application team down to three lines: the bucket, the account and the tenant",
    ],
    metrics: [
      { v: "3", l: "CDN patterns mapped" },
      { v: "1 PR", l: "Per new brand" },
      { v: "Day→min", l: "Launch effort" },
    ],
    diagram: {
      tiers: [
        { label: "define", nodes: [{ icon: "terraform", label: "Terraform" }, { label: "brand values" }] },
        { label: "edge",   nodes: [{ label: "CloudFront" }, { icon: "route53", label: "Route 53" }, { label: "ACM" }] },
        { label: "host",   nodes: [{ icon: "s3", label: "S3 origin" }, { label: "ALB" }] },
        { label: "ship",   nodes: [{ icon: "python", label: "Deploy bot" }, { icon: "slack", label: "Handover" }] },
      ],
    },
    icons: ["terraform", "route53", "s3", "aws", "python", "slack"],
    categories: ["cloud", "platform"],
    featured: true,
  },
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
    desc: "Two-tier ArgoCD ApplicationSets that removed every hardcoded cluster list, so onboarding a cluster became a pull request.",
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
    categories: ["cloud", "observability", "data"],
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
