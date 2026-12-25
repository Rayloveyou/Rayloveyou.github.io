"""Builds js/modules/tech-icons.js from the downloaded simple-icons SVGs.

Each entry is {label, color, d} — `d` is the single path simple-icons uses,
drawn on a 24x24 grid. Brand colours are applied on hover only; icons render
monochrome by default so the grid reads as one system.

Run from the repository root:  python3 tools/gen-tech-icons.py

Missing SVGs are downloaded from the Simple Icons CDN into a local cache the
first time they are needed, so the only prerequisite is network access.
"""
import re, json, pathlib, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "tools" / ".icon-cache"
OUT = ROOT / "js" / "modules" / "tech-icons.js"
CDN = "https://cdn.jsdelivr.net/npm/simple-icons@13/icons/{}.svg"


def fetch(slug):
    """Returns the local path for `slug`, downloading it if not yet cached."""
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / f"{slug}.svg"
    if not path.exists():
        with urllib.request.urlopen(CDN.format(slug), timeout=20) as r:
            path.write_bytes(r.read())
    return path

# key -> (simple-icons file, display label, brand hex [, light-theme hex])
#
# The third value is tuned to be legible on the DARK surface, which is the
# designed default — a few official brand hexes (Helm navy, Elastic teal) are
# too dark there and are lightened toward their own hue rather than greyed.
# The optional fourth value does the same job for the light theme, for marks
# that are too pale on white (Vault yellow, Linux gold).
TECH = {
    "kubernetes":   ("kubernetes",       "Kubernetes",      "#326CE5"),
    "rke2":         ("rancher",          "RKE2 / Rancher",  "#2E9FD4", "#0075A8"),
    "docker":       ("docker",           "Docker",          "#2496ED"),
    "helm":         ("helm",             "Helm",            "#5570E8", "#0F1689"),
    "istio":        ("istio",            "Istio",           "#466BB0"),
    "knative":      ("knative",          "Knative",         "#2196E0", "#0865AD"),
    "harbor":       ("harbor",           "Harbor",          "#60B932"),
    "cncf":         ("cncf",             "CNCF",            "#D4DCE3", "#231F20"),

    "terraform":    ("terraform",        "Terraform",       "#844FBA"),
    "ansible":      ("ansible",          "Ansible",         "#EE0000"),
    "packer":       ("packer",           "Packer",          "#02A8EF"),
    "vault":        ("vault",            "HashiCorp Vault", "#FFEC6E", "#9A7B00"),

    "argocd":       ("argo",             "ArgoCD",          "#EF7B4D"),
    "gitlab":       ("gitlab",           "GitLab CI",       "#FC6D26"),
    "github":       ("github",           "GitHub",          "#C9D1D9", "#24292F"),
    "ghactions":    ("githubactions",    "GitHub Actions",  "#2088FF"),
    "jenkins":      ("jenkins",          "Jenkins",         "#D24939"),

    "prometheus":   ("prometheus",       "Prometheus",      "#E6522C"),
    "grafana":      ("grafana",          "Grafana",         "#F46800"),
    "loki":         ("grafana",          "Loki",            "#F46800"),
    "elastic":      ("elasticsearch",    "Elasticsearch",   "#00BFB3", "#00847A"),
    "kibana":       ("kibana",           "Kibana",          "#F04E98"),
    "sentry":       ("sentry",           "Sentry",          "#9E86C8"),
    "otel":         ("opentelemetry",    "OpenTelemetry",   "#C7B3F5", "#4F2DBD"),

    "aws":          ("amazonwebservices","AWS",             "#FF9900"),
    "eks":          ("amazoneks",        "AWS EKS",         "#FF9900"),
    "s3":           ("amazons3",         "AWS S3",          "#569A31"),
    "ec2":          ("amazonec2",        "AWS EC2",         "#FF9900"),
    "rds":          ("amazonrds",        "Aurora / RDS",    "#527FFF"),
    "elasticache":  ("amazonelasticache","AWS ElastiCache", "#527FFF"),
    "route53":      ("amazonroute53",    "AWS Route 53",    "#8C4FFF"),
    "cloudwatch":   ("amazoncloudwatch", "AWS CloudWatch",  "#FF4F8B"),
    "gcp":          ("googlecloud",      "Google Cloud",    "#4285F4"),
    "alibaba":      ("alibabacloud",     "Alibaba Cloud",   "#FF6A00"),
    "akamai":       ("akamai",           "Akamai",          "#0096D6"),
    "nvidia":       ("nvidia",           "NVIDIA GPU",      "#76B900"),
    "linux":        ("linux",            "Linux",           "#FCC624", "#8A6A00"),
    "nginx":        ("nginx",            "NGINX",           "#009639"),

    "kafka":        ("apachekafka",      "Kafka",           "#D4DCE3", "#231F20"),
    "redis":        ("redis",            "Redis",           "#FF4438"),
    "mongodb":      ("mongodb",          "MongoDB",         "#47A248"),
    "postgres":     ("postgresql",       "PostgreSQL",      "#4169E1"),
    "snowflake":    ("snowflake",        "Snowflake",       "#29B5E8"),
    "metabase":     ("metabase",         "Metabase",        "#509EE3"),
    "bigquery":     ("googlebigquery",   "BigQuery",        "#669DF6", "#1A73E8"),
    "slack":        ("slack",            "Slack",           "#4A9F7E", "#2E7D5B"),

    "python":       ("python",           "Python",          "#3776AB"),
    "bash":         ("gnubash",          "Bash",            "#4EAA25"),
    "typescript":   ("typescript",       "TypeScript",      "#3178C6"),
    "node":         ("nodedotjs",        "Node.js",         "#5FA04E"),
    "nextjs":       ("nextdotjs",        "Next.js",         "#E6EDF3", "#111111"),
}

out = {}
missing = []
for key, entry in TECH.items():
    slug, label, color = entry[0], entry[1], entry[2]
    color_light = entry[3] if len(entry) > 3 else color
    try:
        svg = fetch(slug).read_text()
    except Exception as e:
        missing.append(f"{key} ({e})"); continue
    m = re.search(r'<path[^>]*\sd="([^"]+)"', svg)
    if not m:
        missing.append(f"{key} (no path)"); continue
    out[key] = {"label": label, "color": color, "colorLight": color_light, "d": m.group(1)}

body = ",\n".join(
    f'  {k}: {{ label: {json.dumps(v["label"])}, color: "{v["color"]}", '
    f'colorLight: "{v["colorLight"]}", d: "{v["d"]}" }}'
    for k, v in out.items()
)

OUT.write_text(f'''/**
 * tech-icons.js
 * Brand marks for the technology stack, as single-path SVG on a 24x24 grid
 * (source: Simple Icons). Generated — do not hand-edit entries.
 *
 * Each entry carries --brand (legible on the dark surface) and --brand-light
 * (legible on white). Consumers set both and let the theme pick.
 */

export const techIcons = {{
{body}
}};

/**
 * Renders one brand mark.
 * @param {{string}} key   entry in `techIcons`
 * @param {{object}} [opts] {{ cls, title }} — title defaults to the brand label
 */
export function techIcon(key, opts = {{}}) {{
  const t = techIcons[key];
  if (!t) return "";
  const cls = opts.cls ? ` class="${{opts.cls}}"` : "";
  const vars = `--brand:${{t.color}};--brand-light:${{t.colorLight}}`;
  return `<svg${{cls}} viewBox="0 0 24 24" style="${{vars}}" role="img" aria-label="${{opts.title || t.label}}"><title>${{opts.title || t.label}}</title><path fill="currentColor" d="${{t.d}}"/></svg>`;
}}

/** Display label for a key, for tooltips and alt text. */
export const techLabel = (key) => techIcons[key]?.label || key;

/**
 * Brand hex for a key. Custom properties inherit downward only, so wrappers
 * that want to tint their own border/background must set --brand themselves
 * rather than reading it off the nested <svg>.
 */
export const techColor = (key) => techIcons[key]?.color || "currentColor";

/** Light-theme brand hex — see the note on contrast in the header. */
export const techColorLight = (key) => techIcons[key]?.colorLight || techColor(key);

/** Both custom properties as an inline style, for wrappers that tint themselves. */
export const techVars = (key) =>
  `--brand:${{techColor(key)}};--brand-light:${{techColorLight(key)}}`;
''')
print(f"wrote {len(out)} icons; missing: {missing}")
