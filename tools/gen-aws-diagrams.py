#!/usr/bin/env python3
"""
gen-aws-diagrams.py
Generates one public-safe, AWS-standard architecture diagram per featured
project in js/data/projects-data.js, as draw.io XML.

Layout strategy: the diagram is a left-to-right sequence of "zones" (an AWS
Cloud/VPC boundary, an on-prem/data-centre boundary, a generic external
group, or a bare lane of boxes). Each zone owns an explicit x cursor; a new
zone starts at `previous_zone_right_edge + ZONE_GAP`. `stack()` takes that x
directly and returns (x, y) pairs centred against the tallest column in the
zone, so nodes/groups never overlap by construction — no coordinate is ever
computed twice or guessed.

For a migration project (dms-to-debezium), the "before" and replacing
"after" systems are drawn as two parallel rows sharing one source and one
sink, each in its own colour (grey dashed = legacy, green = current) — the
story is "this replaced that", not two unrelated systems.

Run: python3 tools/gen-aws-diagrams.py
Then export PNGs with tools/export-diagrams.sh.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from awsdiagram import Diagram, stack, bbox, ICON, EXT_W, EXT_H, ICON_DX, CAPTION_STYLE

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "diagrams")
COL_W = 200
ZONE_GAP = 70
TOP = 165
MARGIN = 50

IR = (0, 0, ICON, ICON)
ER = (0, 0, EXT_W, EXT_H)


def r(origin, size):
    return (origin[0], origin[1], size[2], size[3])


def caption(d, x, label, i):
    d.text(f"{i + 1:02d} · {label}", x, TOP - 34, COL_W - 10, 16, style=CAPTION_STYLE)


def row_tag(d, x, y, label):
    d.text(label, x, y - 16, 160, 14,
           style=CAPTION_STYLE.replace("fontColor=#8A94A6", "fontColor=#6B7280").replace("fontStyle=1", "fontStyle=3"))


def title(d, text):
    d.text(text, MARGIN, 20, 900, 24,
           style="text;html=1;fontSize=16;fontStyle=1;align=left;verticalAlign=top;fontColor=#232F3E;")


def finish(d, name, legend_x, legend_y, flows):
    d.legend(legend_x, legend_y, flows)
    d.shape_legend(legend_x + 260, legend_y)
    d.save(os.path.join(OUT, f"{name}.drawio"))
    print(f"wrote {name}.drawio")


# --------------------------------------------------------------------------
def dms_to_debezium():
    """Before/after migration: one source, one sink, two parallel paths."""
    d = Diagram()
    title(d, "DMS to Debezium CDC Migration")
    zx = MARGIN

    row_before_y = TOP          # legacy path
    row_after_y = TOP + 190     # replacement path
    mid_y = (row_before_y + row_after_y) / 2

    caption(d, zx, "source", 0)
    a_xy = (zx + ICON_DX, mid_y - ICON / 2)
    w_xy = (zx, a_xy[1] + ICON + 38)

    col1 = zx + COL_W
    caption(d, col1, "replace", 1)
    dms_xy = (col1 + ICON_DX, row_before_y)
    m_xy = (col1 + ICON_DX, row_after_y)
    de_xy = (col1 + ICON + 50, row_after_y + (ICON - EXT_H) / 2)

    aws_rect = bbox([r(a_xy, IR), r(w_xy, ER), r(dms_xy, IR), r(m_xy, IR), r(de_xy, ER)],
                     pad=50, top_pad=76)
    vpc_rect = bbox([r(a_xy, IR), r(w_xy, ER)], pad=20, top_pad=42)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")
    d.group("VPC", *vpc_rect, kind="vpc")

    row_tag(d, dms_xy[0], dms_xy[1], "BEFORE — replaced")
    row_tag(d, m_xy[0], m_xy[1], "AFTER — current")

    aurora = d.icon("Aurora Postgres", "database", "aurora", *a_xy)
    wal = d.ext("WAL stream", *w_xy)
    dms = d.legacy_icon("AWS DMS", "database_migration_service", *dms_xy)
    msk = d.icon("MSK Connect", "analytics", "managed_streaming_for_kafka", *m_xy)
    debezium = d.ext("Debezium connector", *de_xy)

    x = aws_rect[0] + aws_rect[2] + ZONE_GAP
    caption(d, x, "sink", 2)
    bq_xy = (x, mid_y - EXT_H / 2)
    gc_rect = bbox([r(bq_xy, ER)], pad=20, top_pad=34)
    d.group("Google Cloud", *gc_rect, kind="generic")
    bq = d.ext("BigQuery (GCP)", *bq_xy)

    d.edge(aurora, dms, "legacy", dashed=True)
    d.edge(dms, bq, "legacy", dashed=True)
    d.edge(aurora, msk, "data")
    d.edge(wal, debezium, "data")
    d.edge(msk, bq, "data", exit_side="bottom", entry_side="bottom")
    d.edge(debezium, bq, "data")

    bottom = max(aws_rect[1] + aws_rect[3], gc_rect[1] + gc_rect[3])
    finish(d, "dms-to-debezium", MARGIN, bottom + 60, ["data", "legacy"])


# --------------------------------------------------------------------------
def multiregion_estate():
    d = Diagram()
    title(d, "Multi-Region Production Estate")

    x = MARGIN
    caption(d, x, "iac", 0)
    tf_xy, gh_xy = stack(2, x, TOP, 2, 90)
    iac_rect = bbox([r(tf_xy, ER), r(gh_xy, ER)], pad=20, top_pad=34)
    d.group("Source control & IaC", *iac_rect, kind="generic")
    tf = d.ext("Terraform", *tf_xy)
    gh = d.ext("PR plan gate", *gh_xy)

    x = iac_rect[0] + iac_rect[2] + ZONE_GAP
    rows = 3
    caption(d, x, "edge", 1)
    r53_xy, cf_xy = stack(2, x + ICON_DX, TOP, rows, 110)

    caption(d, x + COL_W, "compute", 2)
    alb_xy, ec2_xy = stack(2, x + COL_W + ICON_DX, TOP, rows, 110)

    caption(d, x + COL_W * 2, "data", 3)
    au_xy, re_xy, s3_xy = stack(3, x + COL_W * 2 + ICON_DX, TOP, rows, 110)

    vpc_rect = bbox([r(alb_xy, IR), r(ec2_xy, IR), r(au_xy, IR), r(re_xy, IR)], pad=22, top_pad=60)
    aws_rect = bbox([r(r53_xy, IR), r(cf_xy, IR), r(alb_xy, IR), r(ec2_xy, IR),
                      r(au_xy, IR), r(re_xy, IR), r(s3_xy, IR)], pad=50, top_pad=95)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")
    d.group("VPC", *vpc_rect, kind="vpc")

    route53 = d.icon("Route 53", "network", "route_53", *r53_xy)
    cloudfront = d.icon("CloudFront", "network", "cloudfront", *cf_xy)
    alb = d.icon("ALB", "network", "application_load_balancer", *alb_xy)
    ec2 = d.icon("EC2 fleet", "compute", "ec2", *ec2_xy)
    aurora = d.icon("Aurora", "database", "aurora", *au_xy)
    redis = d.icon("Redis", "database", "elasticache_for_redis", *re_xy)
    s3 = d.icon("S3", "storage", "s3", *s3_xy)

    d.edge(gh, tf, "control", exit_side="top", entry_side="bottom")
    d.edge(route53, cloudfront, "primary", exit_side="bottom", entry_side="top")
    d.edge(cloudfront, alb, "primary")
    d.edge(alb, ec2, "primary", exit_side="bottom", entry_side="top")
    d.edge(ec2, aurora, "data")
    d.edge(ec2, redis, "data")
    d.edge(cloudfront, s3, "data")

    finish(d, "multiregion-estate", MARGIN, aws_rect[1] + aws_rect[3] + 60, ["primary", "data", "control"])


# --------------------------------------------------------------------------
def cdc_bigquery():
    d = Diagram()
    title(d, "Change Data Capture into BigQuery")

    x = MARGIN
    rows = 2
    caption(d, x, "source", 0)
    a_xy, w_xy = stack(2, x + ICON_DX, TOP, rows, 120)
    w_xy = (x, w_xy[1])

    caption(d, x + COL_W, "stream", 1)
    m_xy, de_xy = stack(2, x + COL_W + ICON_DX, TOP, rows, 120)
    de_xy = (x + COL_W, de_xy[1])

    aws_rect = bbox([r(a_xy, IR), r(w_xy, ER), r(m_xy, IR), r(de_xy, ER)], pad=50, top_pad=95)
    vpc_rect = bbox([r(a_xy, IR), r(w_xy, ER)], pad=20, top_pad=60)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")
    d.group("VPC", *vpc_rect, kind="vpc")

    aurora = d.icon("Aurora Postgres", "database", "aurora", *a_xy)
    wal = d.ext("WAL stream", *w_xy)
    msk = d.icon("MSK Connect", "analytics", "managed_streaming_for_kafka", *m_xy)
    debezium = d.ext("Debezium", *de_xy)

    x = aws_rect[0] + aws_rect[2] + ZONE_GAP
    caption(d, x, "sink", 2)
    bq_xy, s3_xy = stack(2, x, TOP, 2, 110)
    s3_xy = (x + ICON_DX, s3_xy[1])
    sink_rect = bbox([r(bq_xy, ER), r(s3_xy, IR)], pad=24, top_pad=38)
    d.group("Warehouse & backfill", *sink_rect, kind="generic")
    bigquery = d.ext("BigQuery (GCP)", *bq_xy)
    s3 = d.icon("S3 backfill", "storage", "s3", *s3_xy)

    x = sink_rect[0] + sink_rect[2] + ZONE_GAP
    caption(d, x, "verify", 3)
    p_xy, sl_xy = stack(2, x, TOP, 2, 90)
    verify_rect = bbox([r(p_xy, ER), r(sl_xy, ER)], pad=20, top_pad=34)
    d.group("Verification & alerting", *verify_rect, kind="generic")
    recon = d.ext("Gap recon", *p_xy)
    alerts = d.ext("Alerts (Slack)", *sl_xy)

    d.edge(aurora, msk, "data")
    d.edge(wal, debezium, "data")
    d.edge(msk, bigquery, "data")
    d.edge(msk, s3, "data", label="backfill", dashed=True)
    d.edge(s3, bigquery, "data", dashed=True, exit_side="top", entry_side="bottom")
    d.edge(bigquery, recon, "observability")
    d.edge(s3, recon, "observability")
    d.edge(recon, alerts, "observability", exit_side="bottom", entry_side="top")

    bottom = max(aws_rect[1] + aws_rect[3], sink_rect[1] + sink_rect[3], verify_rect[1] + verify_rect[3])
    finish(d, "cdc-bigquery", MARGIN, bottom + 60, ["data", "observability"])


# --------------------------------------------------------------------------
def estate_alerting():
    d = Diagram()
    title(d, "Alerting That Pages on Symptoms")

    x = MARGIN
    caption(d, x, "collect", 0)
    p_xy, cw_xy = stack(2, x, TOP, 2, 120)
    cw_xy = (x + ICON_DX, cw_xy[1])
    aws_rect = bbox([r(cw_xy, IR)], pad=28, top_pad=46)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")
    prom = d.ext("Prometheus", *p_xy)
    cw = d.icon("CloudWatch", "management", "cloudwatch", *cw_xy)

    x = x + COL_W + 40
    caption(d, x, "store", 1)
    t_xy, l_xy = stack(2, x, TOP, 2, 90)

    caption(d, x + COL_W, "alert", 2)
    g_xy, rt_xy = stack(2, x + COL_W, TOP, 2, 90)

    caption(d, x + COL_W * 2, "respond", 3)
    s_xy, rb_xy = stack(2, x + COL_W * 2, TOP, 2, 90)

    obs_rect = bbox([r(t_xy, ER), r(l_xy, ER), r(g_xy, ER), r(rt_xy, ER),
                      r(s_xy, ER), r(rb_xy, ER)], pad=24, top_pad=60)
    d.group("Self-managed observability (Kubernetes)", *obs_rect, kind="generic")
    tempo = d.ext("Tempo (traces)", *t_xy)
    loki = d.ext("Loki (logs)", *l_xy)
    grafana = d.ext("Grafana rules", *g_xy)
    routing = d.ext("P0 / P1 routing", *rt_xy)
    oncall = d.ext("On-call (Slack)", *s_xy)
    runbooks = d.ext("Runbooks", *rb_xy)

    d.edge(prom, tempo, "data")
    d.edge(prom, loki, "data")
    d.edge(cw, loki, "data")
    d.edge(tempo, grafana, "observability")
    d.edge(loki, grafana, "observability")
    d.edge(grafana, routing, "observability", exit_side="bottom", entry_side="top")
    d.edge(routing, oncall, "observability")
    d.edge(routing, runbooks, "observability")

    bottom = max(aws_rect[1] + aws_rect[3], obs_rect[1] + obs_rect[3])
    finish(d, "estate-alerting", MARGIN, bottom + 60, ["data", "observability"])


# --------------------------------------------------------------------------
def brand_delivery():
    d = Diagram()
    title(d, "Brand and Domain Delivery, Automated")

    x = MARGIN
    caption(d, x, "define", 0)
    tf_xy, val_xy = stack(2, x, TOP, 2, 90)
    define_rect = bbox([r(tf_xy, ER), r(val_xy, ER)], pad=20, top_pad=34)
    d.group("IaC / config", *define_rect, kind="generic")
    tf = d.ext("Terraform", *tf_xy)
    values = d.ext("Brand values", *val_xy)

    x = define_rect[0] + define_rect[2] + ZONE_GAP
    rows = 3
    caption(d, x, "edge", 1)
    cf_xy, r53_xy, acm_xy = stack(3, x + ICON_DX, TOP, rows, 100)

    caption(d, x + COL_W, "host", 2)
    s3_xy, alb_xy = stack(2, x + COL_W + ICON_DX, TOP, rows, 100)

    aws_rect = bbox([r(cf_xy, IR), r(r53_xy, IR), r(acm_xy, IR), r(s3_xy, IR), r(alb_xy, IR)],
                     pad=46, top_pad=70)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")

    cloudfront = d.icon("CloudFront", "network", "cloudfront", *cf_xy)
    route53 = d.icon("Route 53", "network", "route_53", *r53_xy)
    acm = d.icon("ACM", "security", "certificate_manager", *acm_xy)
    s3 = d.icon("S3 origin", "storage", "s3", *s3_xy)
    alb = d.icon("ALB", "network", "application_load_balancer", *alb_xy)

    x = aws_rect[0] + aws_rect[2] + ZONE_GAP
    caption(d, x, "ship", 3)
    bot_xy, ho_xy = stack(2, x, TOP, 2, 90)
    ship_rect = bbox([r(bot_xy, ER), r(ho_xy, ER)], pad=20, top_pad=34)
    d.group("Automation", *ship_rect, kind="generic")
    bot = d.ext("Deploy bot", *bot_xy)
    handover = d.ext("Handover (Slack)", *ho_xy)

    d.edge(tf, route53, "control")
    d.edge(values, cloudfront, "control")
    d.edge(route53, cloudfront, "primary", exit_side="top", entry_side="bottom")
    d.edge(acm, cloudfront, "primary", exit_side="right", entry_side="right")
    d.edge(cloudfront, s3, "primary")
    d.edge(alb, s3, "primary", exit_side="top", entry_side="bottom")
    d.edge(bot, handover, "observability", exit_side="bottom", entry_side="top")

    bottom = max(aws_rect[1] + aws_rect[3], ship_rect[1] + ship_rect[3])
    finish(d, "brand-delivery", MARGIN, bottom + 60, ["primary", "control", "observability"])


# --------------------------------------------------------------------------
def onprem_gpu_platform():
    d = Diagram()
    title(d, "On-Premise GPU Kubernetes Platform")

    x = MARGIN
    caption(d, x, "provision", 0)
    an_xy, bm_xy = stack(2, x, TOP, 2, 90)
    prov_rect = bbox([r(an_xy, ER), r(bm_xy, ER)], pad=20, top_pad=34)
    d.group("Provisioning", *prov_rect, kind="generic")
    ansible = d.ext("Ansible", *an_xy)
    baremetal = d.ext("Bare metal", *bm_xy)

    x = prov_rect[0] + prov_rect[2] + ZONE_GAP
    rows = 3
    caption(d, x, "cluster", 1)
    mast_xy, work_xy = stack(2, x, TOP, rows, 90)

    caption(d, x + COL_W, "gpu", 2)
    g_xy, v_xy, k_xy = stack(3, x + COL_W, TOP, rows, 90)

    caption(d, x + COL_W * 2, "platform", 3)
    va_xy, ha_xy, lo_xy = stack(3, x + COL_W * 2, TOP, rows, 90)

    dc_rect = bbox([r(mast_xy, ER), r(work_xy, ER), r(g_xy, ER), r(v_xy, ER), r(k_xy, ER),
                     r(va_xy, ER), r(ha_xy, ER), r(lo_xy, ER)], pad=36, top_pad=58)
    d.group("On-Premises Data Center", *dc_rect, kind="datacenter")

    masters = d.ext("RKE2 · 3 masters", *mast_xy)
    workers = d.ext("9 workers", *work_xy)
    gpuop = d.ext("GPU Operator", *g_xy)
    vgpu = d.ext("vGPU (HAMI)", *v_xy)
    kuberay = d.ext("KubeRay", *k_xy)
    vault = d.ext("Vault", *va_xy)
    harbor = d.ext("Harbor", *ha_xy)
    longhorn = d.ext("Longhorn", *lo_xy)

    d.edge(ansible, baremetal, "control", exit_side="bottom", entry_side="top")
    d.edge(baremetal, masters, "control")
    d.edge(masters, workers, "primary", exit_side="bottom", entry_side="top")
    d.edge(workers, gpuop, "primary")
    d.edge(gpuop, vgpu, "primary", exit_side="bottom", entry_side="top")
    d.edge(vgpu, kuberay, "primary", exit_side="bottom", entry_side="top")
    d.edge(longhorn, workers, "data", exit_side="bottom", entry_side="bottom")

    finish(d, "onprem-gpu-platform", MARGIN, dc_rect[1] + dc_rect[3] + 60,
           ["primary", "control", "data"])


# --------------------------------------------------------------------------
def multicluster_gitops():
    d = Diagram()
    title(d, "Multi-Cluster GitOps Delivery")

    x = MARGIN
    rows = 2
    caption(d, x, "source", 0)
    gl_xy, tg_xy = stack(2, x, TOP, rows, 90)
    caption(d, x + COL_W, "generate", 1)
    g1_xy, g2_xy = stack(2, x + COL_W, TOP, rows, 90)
    caption(d, x + COL_W * 2, "render", 2)
    h_xy = (x + COL_W * 2, TOP + 45)

    ctrl_rect = bbox([r(gl_xy, ER), r(tg_xy, ER), r(g1_xy, ER), r(g2_xy, ER), r(h_xy, ER)],
                      pad=26, top_pad=60)
    d.group("GitOps control plane", *ctrl_rect, kind="generic")

    gitlab = d.ext("Manifests (GitLab)", *gl_xy)
    tags = d.ext("Cluster tags", *tg_xy)
    gitgen = d.ext("ArgoCD · git gen", *g1_xy)
    plugingen = d.ext("ArgoCD · plugin gen", *g2_xy)
    helm = d.ext("Helm values", *h_xy)

    x = ctrl_rect[0] + ctrl_rect[2] + ZONE_GAP
    caption(d, x, "clusters", 3)
    k8s_xy = (x, TOP + 30)
    k8s_rect = bbox([r(k8s_xy, ER)], pad=20, top_pad=34)
    d.group("Cloud A", *k8s_rect, kind="generic")
    k8s = d.ext("Kubernetes ×4", *k8s_xy)

    ack_xy = (x, k8s_rect[1] + k8s_rect[3] + 40)
    ack_rect = bbox([r(ack_xy, ER)], pad=20, top_pad=34)
    d.group("Cloud B", *ack_rect, kind="generic")
    ack = d.ext("ACK · HK region", *ack_xy)

    d.edge(gitlab, gitgen, "control")
    d.edge(tags, gitgen, "control")
    d.edge(gitgen, plugingen, "control", exit_side="bottom", entry_side="top")
    d.edge(plugingen, helm, "control")
    d.edge(helm, k8s, "primary")
    d.edge(helm, ack, "primary")

    finish(d, "multicluster-gitops", MARGIN, ack_rect[1] + ack_rect[3] + 60, ["control", "primary"])


# --------------------------------------------------------------------------
def notex_multicloud():
    d = Diagram()
    title(d, "Multi-Cloud AI Platform")

    x = MARGIN
    caption(d, x, "ci", 0)
    cb_xy, ga_xy = stack(2, x, TOP, 2, 90)
    ci_rect = bbox([r(cb_xy, ER), r(ga_xy, ER)], pad=20, top_pad=60)
    d.group("CI", *ci_rect, kind="generic")
    cloudbuild = d.ext("Cloud Build", *cb_xy)
    ghactions = d.ext("GitHub Actions", *ga_xy)

    x = ci_rect[0] + ci_rect[2] + ZONE_GAP
    caption(d, x, "deliver", 1)
    ar_xy, he_xy = stack(2, x, TOP, 2, 90)
    deliver_rect = bbox([r(ar_xy, ER), r(he_xy, ER)], pad=20, top_pad=60)
    d.group("GitOps delivery", *deliver_rect, kind="generic")
    argocd = d.ext("ArgoCD", *ar_xy)
    helm = d.ext("Modular charts", *he_xy)

    x = deliver_rect[0] + deliver_rect[2] + ZONE_GAP
    eks_xy = (x + ICON_DX, TOP + 20)
    aws_rect = bbox([r(eks_xy, IR)], pad=26, top_pad=60)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")
    eks = d.icon("AWS EKS", "compute", "eks", *eks_xy)

    gke_xy = (x, aws_rect[1] + aws_rect[3] + 46)
    gcp_rect = bbox([r(gke_xy, ER)], pad=20, top_pad=34)
    d.group("Google Cloud", *gcp_rect, kind="generic")
    gke = d.ext("GCP GKE", *gke_xy)

    x = max(aws_rect[0] + aws_rect[2], gcp_rect[0] + gcp_rect[2]) + ZONE_GAP
    caption(d, x, "observe", 3)
    p_xy, gr_xy = stack(2, x, TOP, 2, 90)
    obs_rect = bbox([r(p_xy, ER), r(gr_xy, ER)], pad=20, top_pad=60)
    d.group("Observability", *obs_rect, kind="generic")
    prom = d.ext("SLO + burn-rate", *p_xy)
    grafana = d.ext("Grafana", *gr_xy)

    d.edge(cloudbuild, argocd, "control")
    d.edge(ghactions, argocd, "control")
    d.edge(argocd, helm, "control", exit_side="bottom", entry_side="top")
    d.edge(helm, eks, "primary")
    d.edge(helm, gke, "primary")
    d.edge(eks, prom, "observability")
    d.edge(gke, prom, "observability")
    d.edge(prom, grafana, "observability", exit_side="bottom", entry_side="top")

    bottom = max(obs_rect[1] + obs_rect[3], gcp_rect[1] + gcp_rect[3])
    finish(d, "notex-multicloud", MARGIN, bottom + 60, ["control", "primary", "observability"])


# --------------------------------------------------------------------------
def vauld_cost():
    d = Diagram()
    title(d, "Trading Platform Cost Turnaround")

    x = MARGIN
    caption(d, x, "ci", 0)
    je_xy, do_xy = stack(2, x, TOP, 2, 90)
    ci_rect = bbox([r(je_xy, ER), r(do_xy, ER)], pad=20, top_pad=34)
    d.group("CI / CD", *ci_rect, kind="generic")
    jenkins = d.ext("Jenkins", *je_xy)
    docker = d.ext("Docker", *do_xy)

    x = ci_rect[0] + ci_rect[2] + ZONE_GAP
    caption(d, x, "run", 1)
    ng_xy, ec_xy = stack(2, x + ICON_DX, TOP, 2, 110)
    vpc_rect = bbox([r(ng_xy, IR), r(ec_xy, IR)], pad=20, top_pad=60)
    aws_rect = bbox([r(ng_xy, IR), r(ec_xy, IR)], pad=46, top_pad=95)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")
    d.group("VPC", *vpc_rect, kind="vpc")
    nginx = d.ext("Edge (NGINX)", *ng_xy, w=ICON, h=ICON)
    ecs = d.icon("AWS ECS", "compute", "ecs", *ec_xy)

    x = aws_rect[0] + aws_rect[2] + ZONE_GAP
    caption(d, x, "data", 2)
    mo_xy, sf_xy, mb_xy = stack(3, x, TOP, 3, 90)
    data_rect = bbox([r(mo_xy, ER), r(sf_xy, ER), r(mb_xy, ER)], pad=22, top_pad=60)
    d.group("Analytics stack", *data_rect, kind="generic")
    mongo = d.ext("MongoDB", *mo_xy)
    snow = d.ext("Snowflake", *sf_xy)
    metabase = d.ext("Metabase", *mb_xy)

    x = data_rect[0] + data_rect[2] + ZONE_GAP
    caption(d, x, "observe", 3)
    lo_xy, gr_xy = stack(2, x, TOP, 2, 90)
    obs_rect = bbox([r(lo_xy, ER), r(gr_xy, ER)], pad=20, top_pad=60)
    d.group("Observability", *obs_rect, kind="generic")
    loki = d.ext("Loki", *lo_xy)
    grafana = d.ext("Grafana", *gr_xy)

    d.edge(jenkins, ecs, "control")
    d.edge(docker, ecs, "control")
    d.edge(nginx, ecs, "primary", exit_side="bottom", entry_side="top")
    d.edge(ecs, mongo, "data")
    d.edge(mongo, snow, "data", exit_side="bottom", entry_side="top")
    d.edge(snow, metabase, "data", exit_side="bottom", entry_side="top")
    d.edge(ecs, loki, "observability")
    d.edge(loki, grafana, "observability", exit_side="bottom", entry_side="top")

    bottom = max(obs_rect[1] + obs_rect[3], data_rect[1] + data_rect[3])
    finish(d, "vauld-cost", MARGIN, bottom + 60, ["primary", "control", "data", "observability"])


# --------------------------------------------------------------------------
def oneisoftware_eks():
    d = Diagram()
    title(d, "Order Management on EKS")

    x = MARGIN
    caption(d, x, "iac & deliver", 0)
    tf_xy, ac_xy, he_xy = stack(3, x, TOP, 3, 90)
    deliver_rect = bbox([r(tf_xy, ER), r(ac_xy, ER), r(he_xy, ER)], pad=22, top_pad=60)
    d.group("GitOps delivery", *deliver_rect, kind="generic")
    tf = d.ext("Terraform", *tf_xy)
    actions = d.ext("Actions", *ac_xy)
    argocd = d.ext("ArgoCD + Helm", *he_xy)

    x = deliver_rect[0] + deliver_rect[2] + ZONE_GAP
    rows = 3
    caption(d, x, "run", 1)
    ek_xy, kf_xy, rd_xy = stack(rows, x, TOP, rows, 100)
    ek_xy = (x + ICON_DX, ek_xy[1])
    rd_xy = (x + ICON_DX, rd_xy[1])

    caption(d, x + COL_W, "data", 2)
    au_xy, s3_xy, km_xy = stack(3, x + COL_W + ICON_DX, TOP, rows, 100)

    vpc_rect = bbox([r(ek_xy, IR), r(kf_xy, ER), r(rd_xy, IR), r(au_xy, IR)], pad=22, top_pad=60)
    aws_rect = bbox([r(ek_xy, IR), r(kf_xy, ER), r(rd_xy, IR), r(au_xy, IR), r(s3_xy, IR), r(km_xy, IR)],
                     pad=48, top_pad=95)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")
    d.group("VPC", *vpc_rect, kind="vpc")

    eks = d.icon("AWS EKS", "compute", "eks", *ek_xy)
    kafka = d.ext("Kafka", *kf_xy)
    redis = d.icon("Redis", "database", "elasticache_for_redis", *rd_xy)
    aurora = d.icon("Aurora", "database", "aurora", *au_xy)
    s3 = d.icon("S3 + KMS", "storage", "s3", *s3_xy)
    kms = d.icon("KMS", "security", "key_management_service", *km_xy)

    d.edge(tf, eks, "control")
    d.edge(actions, argocd, "control", exit_side="bottom", entry_side="top")
    d.edge(argocd, eks, "primary")
    d.edge(eks, kafka, "primary", exit_side="bottom", entry_side="top")
    d.edge(eks, redis, "primary")
    d.edge(eks, aurora, "data")
    d.edge(eks, s3, "data")
    d.edge(kms, aurora, "security", exit_side="right", entry_side="right")

    finish(d, "oneisoftware-eks", MARGIN, aws_rect[1] + aws_rect[3] + 60,
           ["primary", "control", "data", "security"])


# --------------------------------------------------------------------------
def erp_migration():
    """Before/after migration: legacy Swarm feeds into the same GitOps
    pipeline that now deploys the replacement, side by side."""
    d = Diagram()
    title(d, "Docker Swarm to Kubernetes")

    x = MARGIN
    caption(d, x, "from", 0)
    swarm_xy = (x, TOP + 45)

    x = x + COL_W - 20 + ZONE_GAP
    caption(d, x, "ci", 1)
    gl_xy, ag_xy = stack(2, x, TOP, 2, 90)
    ci_rect = bbox([r(gl_xy, ER), r(ag_xy, ER)], pad=20, top_pad=60)
    d.group("GitOps delivery", *ci_rect, kind="generic")
    gitlab = d.ext("GitLab CI", *gl_xy)
    argocd = d.ext("ArgoCD", *ag_xy)

    x = ci_rect[0] + ci_rect[2] + ZONE_GAP
    caption(d, x, "to", 2)
    aka_xy = (x, TOP)
    aka_rect = bbox([r(aka_xy, ER)], pad=20, top_pad=60)
    d.group("Akamai Cloud", *aka_rect, kind="generic")
    akamai = d.ext("Akamai LKE", *aka_xy)

    compute_xy = (x + ICON_DX, aka_rect[1] + aka_rect[3] + 46)
    aws_rect = bbox([r(compute_xy, IR)], pad=26, top_pad=44)
    d.group("AWS Cloud", *aws_rect, kind="aws_cloud")
    compute = d.icon("Compute", "compute", "ec2", *compute_xy)

    x = max(aka_rect[0] + aka_rect[2], aws_rect[0] + aws_rect[2]) + ZONE_GAP
    caption(d, x, "observe", 3)
    el_xy, ki_xy = stack(2, x, TOP, 2, 90)
    obs_rect = bbox([r(el_xy, ER), r(ki_xy, ER)], pad=20, top_pad=60)
    d.group("Observability (ELK)", *obs_rect, kind="generic")
    elastic = d.ext("Elastic", *el_xy)
    kibana = d.ext("Kibana", *ki_xy)

    swarm = d.legacy("Docker Swarm (before)", *swarm_xy)

    d.edge(swarm, gitlab, "legacy", dashed=True, label="migrated via")
    d.edge(gitlab, argocd, "control")
    d.edge(argocd, akamai, "primary")
    d.edge(argocd, compute, "primary")
    d.edge(akamai, elastic, "observability")
    d.edge(compute, elastic, "observability")
    d.edge(elastic, kibana, "observability")

    bottom = max(obs_rect[1] + obs_rect[3], aws_rect[1] + aws_rect[3])
    finish(d, "erp-migration", MARGIN, bottom + 60, ["legacy", "control", "primary", "observability"])


# --------------------------------------------------------------------------
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for fn in [dms_to_debezium, multiregion_estate, cdc_bigquery, estate_alerting,
               brand_delivery, onprem_gpu_platform, multicluster_gitops,
               notex_multicloud, vauld_cost, oneisoftware_eks, erp_migration]:
        fn()
