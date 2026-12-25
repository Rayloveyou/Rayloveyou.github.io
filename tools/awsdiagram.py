"""
awsdiagram.py
Shared builder for public-safe AWS-style architecture diagrams (draw.io / mxGraph XML).

Conventions enforced by this module:
  - AWS managed services render with official mxgraph.aws4 resourceIcon shapes,
    category-coloured, inside an "AWS Cloud" (and, where relevant, "VPC") group.
  - Non-AWS systems (self-managed k8s, GitOps/CI tooling, other clouds, SaaS,
    on-prem hardware) render as plain neutral boxes, grouped under a dashed
    generic/on-prem boundary — never dressed up as AWS icons.
  - Flow left -> right, orthogonal connectors, colour-coded by flow kind, with
    a legend. No resource names, hosts, region codes or internal numbers —
    diagrams are built only from the already-public-safe project copy.

See tools/gen-aws-diagrams.py for the per-project specs that use this module.
"""

from xml.sax.saxutils import escape

# ---------------------------------------------------------------- categories

CATEGORY_COLORS = {
    "compute": "#ED7100",
    "storage": "#7AA116",
    "database": "#2E73B8",
    "network": "#8C4FFF",
    "security": "#DD344C",
    "analytics": "#01A88D",
    "management": "#E7157B",
}

FLOW_COLORS = {
    "primary": "#1A73E8",         # deploy / request pipeline
    "data": "#2E7D32",            # data movement
    "control": "#B45309",         # IaC / provisioning / config
    "observability": "#8E24AA",   # metrics, logs, alerts
    "security": "#C62828",        # secrets, certs, policy
    "legacy": "#9AA3AF",          # deprecated / being replaced
}

FLOW_LABELS = {
    "primary": "Deploy / request path",
    "data": "Data flow",
    "control": "Provisioning / config",
    "observability": "Observability",
    "security": "Security / secrets",
    "legacy": "Legacy (replaced)",
}

# ---------------------------------------------------------------- sizing

ICON = 70            # aws4 resourceIcon square
EXT_W, EXT_H = 150, 46
NODE_SLOT_H = 120     # vertical stack step inside a column (icon nodes)
EXT_SLOT_H = 70       # vertical stack step for plain external nodes
COL_W = 210           # horizontal step between stages
MARGIN = 50
ICON_DX = (EXT_W - ICON) // 2   # centres a 70px icon over a 150px ext box in the same column

CAPTION_STYLE = (
    "text;html=1;fontSize=10;fontStyle=1;align=left;verticalAlign=top;"
    "fontColor=#8A94A6;spacing=0;"
)

AWS_CLOUD_STYLE = (
    "points=[[0,0],[0.25,0],[0.5,0],[0.75,0],[1,0],[1,0.25],[1,0.5],[1,0.75],[1,1],"
    "[0.75,1],[0.5,1],[0.25,1],[0,1],[0,0.75],[0,0.5],[0,0.25]];outlineConnect=0;"
    "gradientColor=none;html=1;whiteSpace=wrap;fontSize=14;fontStyle=0;container=1;"
    "pointerEvents=0;collapsible=0;recursiveResize=0;shape=mxgraph.aws4.group;"
    "grIcon=mxgraph.aws4.group_aws_cloud_alt;strokeColor=#232F3E;fillColor=none;"
    "verticalAlign=top;align=left;spacingLeft=35;fontColor=#232F3E;dashed=0;"
)

VPC_STYLE = (
    "points=[[0,0],[0.25,0],[0.5,0],[0.75,0],[1,0],[1,0.25],[1,0.5],[1,0.75],[1,1],"
    "[0.75,1],[0.5,1],[0.25,1],[0,1],[0,0.75],[0,0.5],[0,0.25]];outlineConnect=0;"
    "gradientColor=none;html=1;whiteSpace=wrap;fontSize=12;fontStyle=0;container=1;"
    "pointerEvents=0;collapsible=0;recursiveResize=0;shape=mxgraph.aws4.group;"
    "grIcon=mxgraph.aws4.group_vpc;strokeColor=#248814;fillColor=none;"
    "verticalAlign=top;align=left;spacingLeft=32;fontColor=#248814;dashed=0;"
)

DATACENTER_STYLE = (
    "points=[[0,0],[0.25,0],[0.5,0],[0.75,0],[1,0],[1,0.25],[1,0.5],[1,0.75],[1,1],"
    "[0.75,1],[0.5,1],[0.25,1],[0,1],[0,0.75],[0,0.5],[0,0.25]];outlineConnect=0;"
    "gradientColor=none;html=1;whiteSpace=wrap;fontSize=12;fontStyle=0;container=1;"
    "pointerEvents=0;collapsible=0;recursiveResize=0;shape=mxgraph.aws4.group;"
    "grIcon=mxgraph.aws4.group_corporate_data_center;strokeColor=#232F3E;fillColor=none;"
    "verticalAlign=top;align=left;spacingLeft=32;fontColor=#232F3E;dashed=0;"
)

GENERIC_GROUP_STYLE = (
    "rounded=1;arcSize=6;dashed=1;dashPattern=7 4;html=1;whiteSpace=wrap;"
    "verticalAlign=top;align=left;spacingLeft=14;spacingTop=8;fontSize=12;fontStyle=1;"
    "container=1;collapsible=0;connectable=0;strokeColor=#5B6472;fillColor=none;fontColor=#5B6472;"
)

TITLE_STYLE = "text;html=1;fontSize=15;fontStyle=1;align=left;verticalAlign=top;fontColor=#232F3E;"
NOTE_STYLE = "text;html=1;fontSize=11;fontStyle=2;align=left;verticalAlign=top;fontColor=#5B6472;"


def icon_style(category, color=None, opacity=None):
    color = color or CATEGORY_COLORS[category]
    op = f"opacity={opacity};" if opacity is not None else ""
    return (
        "sketch=0;points=[[0,0,0],[0.25,0,0],[0.5,0,0],[0.75,0,0],[1,0,0],[0,1,0],"
        "[0.25,1,0],[0.5,1,0],[0.75,1,0],[1,1,0],[0,0.25,0],[0,0.5,0],[0,0.75,0],"
        "[1,0.25,0],[1,0.5,0],[1,0.75,0]];outlineConnect=0;fontColor=#232F3E;"
        f"fillColor={color};strokeColor=#ffffff;dashed=0;verticalLabelPosition=bottom;"
        f"verticalAlign=top;align=center;html=1;whiteSpace=wrap;fontSize=11;fontStyle=0;aspect=fixed;{op}"
        f"shape=mxgraph.aws4.resourceIcon;resIcon=mxgraph.aws4.{{res_icon}};"
    )


LEGACY_COLOR = "#9AA3AF"  # muted grey — an AWS icon shown as deprecated/replaced


EXT_NODE_STYLE = (
    "rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#F5F6F8;strokeColor=#5B6472;"
    "fontColor=#232F3E;fontSize=11;fontStyle=0;spacing=4;"
)

LEGACY_NODE_STYLE = (
    "rounded=1;arcSize=16;whiteSpace=wrap;html=1;fillColor=#F0F0F0;strokeColor=#9AA3AF;"
    "fontColor=#6B7280;fontSize=11;fontStyle=2;dashed=1;dashPattern=4 3;spacing=4;"
)


def edge_style(flow, dashed=False, exit_side="right", entry_side="left"):
    color = FLOW_COLORS[flow]
    d = 1 if (dashed or flow == "legacy") else 0
    dash = ";dashPattern=6 3" if d else ""
    sides = {
        "right": (1, 0.5), "left": (0, 0.5), "top": (0.5, 0), "bottom": (0.5, 1),
    }
    ex, ey = sides[exit_side]
    enx, eny = sides[entry_side]
    return (
        "edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;"
        f"strokeColor={color};strokeWidth=2;endArrow=blockThin;endFill=1;startArrow=none;"
        f"fontColor={color};fontSize=10;fontStyle=0;labelBackgroundColor=#ffffff;"
        f"exitX={ex};exitY={ey};exitDx=0;exitDy=0;entryX={enx};entryY={eny};entryDx=0;entryDy=0;"
        f"dashed={d}{dash};"
    )


class Node:
    """A placed cell. Carries its own geometry so callers can hand it straight
    to bbox() instead of re-threading x/y/w/h alongside the id."""

    __slots__ = ("id", "x", "y", "w", "h")

    def __init__(self, cid, x, y, w, h):
        self.id, self.x, self.y, self.w, self.h = cid, x, y, w, h

    def rect(self):
        return (self.x, self.y, self.w, self.h)


def _as_id(n):
    return n.id if isinstance(n, Node) else n


class Diagram:
    """Absolute-coordinate mxGraph document. Every cell is a direct child of the
    default layer — visual nesting (group boxes) is purely geometric overlap,
    which keeps coordinate math simple and avoids parent-relative offsets."""

    def __init__(self):
        self._id = 0
        self.cells = []  # (xml_fragment,)

    def _nid(self):
        self._id += 1
        return f"n{self._id}"

    def _geom_cell(self, cell_id, value, style, x, y, w, h, vertex=True):
        tag = "vertex" if vertex else "edge"
        self.cells.append(
            f'<mxCell id="{cell_id}" value="{escape(value)}" style="{escape(style, {chr(34): "&quot;"})}" '
            f'{tag}="1" parent="1"><mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>'
        )
        return cell_id

    # ---- groups -----------------------------------------------------
    def group(self, label, x, y, w, h, kind="aws_cloud"):
        style = {
            "aws_cloud": AWS_CLOUD_STYLE,
            "vpc": VPC_STYLE,
            "datacenter": DATACENTER_STYLE,
            "generic": GENERIC_GROUP_STYLE,
        }[kind]
        cid = self._nid()
        self._geom_cell(cid, label, style, x, y, w, h)
        return Node(cid, x, y, w, h)

    # ---- nodes --------------------------------------------------------
    def icon(self, label, category, res_icon, x, y, w=ICON, h=ICON):
        style = icon_style(category).replace("{res_icon}", res_icon)
        cid = self._nid()
        self._geom_cell(cid, label, style, x, y, w, h)
        return Node(cid, x, y, w, h)

    def legacy_icon(self, label, res_icon, x, y, w=ICON, h=ICON):
        """A real AWS icon rendered muted/grey — this service existed, now replaced."""
        style = icon_style(None, color=LEGACY_COLOR, opacity=70).replace("{res_icon}", res_icon)
        cid = self._nid()
        self._geom_cell(cid, label, style, x, y, w, h)
        return Node(cid, x, y, w, h)

    def ext(self, label, x, y, w=EXT_W, h=EXT_H):
        cid = self._nid()
        self._geom_cell(cid, label, EXT_NODE_STYLE, x, y, w, h)
        return Node(cid, x, y, w, h)

    def legacy(self, label, x, y, w=EXT_W, h=EXT_H):
        cid = self._nid()
        self._geom_cell(cid, label, LEGACY_NODE_STYLE, x, y, w, h)
        return Node(cid, x, y, w, h)

    def text(self, label, x, y, w, h, style=TITLE_STYLE):
        cid = self._nid()
        self._geom_cell(cid, label, style, x, y, w, h)
        return Node(cid, x, y, w, h)

    # ---- edges ----------------------------------------------------------
    def edge(self, src, dst, flow, label="", dashed=False, exit_side="right", entry_side="left"):
        cid = self._nid()
        style = edge_style(flow, dashed=dashed, exit_side=exit_side, entry_side=entry_side)
        self.cells.append(
            f'<mxCell id="{cid}" value="{escape(label)}" style="{escape(style, {chr(34): "&quot;"})}" '
            f'edge="1" parent="1" source="{_as_id(src)}" target="{_as_id(dst)}">'
            '<mxGeometry relative="1" as="geometry"/></mxCell>'
        )
        return cid

    # ---- legend -----------------------------------------------------
    def legend(self, x, y, flows, title="Legend"):
        self.text(title, x, y, 160, 18, style=TITLE_STYLE.replace("fontSize=15", "fontSize=12"))
        row_h = 22
        for i, flow in enumerate(flows):
            ly = y + 22 + i * row_h
            a = self._nid()
            b = self._nid()
            self._geom_cell(a, "", "fillColor=none;strokeColor=none;", x, ly, 1, 1)
            self._geom_cell(b, "", "fillColor=none;strokeColor=none;", x + 34, ly, 1, 1)
            self.edge(a, b, flow)
            self.text(FLOW_LABELS[flow], x + 44, ly - 8, 220, 20,
                      style="text;html=1;fontSize=11;align=left;verticalAlign=middle;fontColor=#232F3E;")
        return y + 22 + len(flows) * row_h

    def shape_legend(self, x, y):
        """Second legend block: distinguishes AWS-managed vs self-managed/external vs legacy."""
        rows = [
            (icon_style("compute").replace("{res_icon}", "ec2"), "AWS managed service"),
            (EXT_NODE_STYLE, "Self-managed / external"),
            (LEGACY_NODE_STYLE, "Deprecated / replaced"),
        ]
        self.text("Shapes", x, y, 160, 18, style=TITLE_STYLE.replace("fontSize=15", "fontSize=12"))
        row_h = 26
        for i, (style, label) in enumerate(rows):
            ry = y + 22 + i * row_h
            self._geom_cell(self._nid(), "", style, x, ry, 18, 18)
            self.text(label, x + 28, ry - 3, 220, 20,
                      style="text;html=1;fontSize=11;align=left;verticalAlign=middle;fontColor=#232F3E;")
        return y + 22 + len(rows) * row_h

    # ---- output -----------------------------------------------------
    def to_xml(self):
        body = "".join(self.cells)
        return (
            '<mxfile host="65bd71144e">'
            '<diagram name="Architecture" id="arch">'
            '<mxGraphModel dx="1400" dy="900" grid="0" gridSize="10" guides="1" tooltips="1" '
            'connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1600" pageHeight="1000" '
            'math="0" shadow="0">'
            '<root>'
            '<mxCell id="0"/>'
            '<mxCell id="1" parent="0"/>'
            f"{body}"
            "</root></mxGraphModel></diagram></mxfile>"
        )

    def save(self, path):
        with open(path, "w") as f:
            f.write(self.to_xml())


def stack(n, x, top, max_rows, slot_h):
    """Centred vertical stack of `n` slots at a given x, within a column that
    may hold up to `max_rows` — keeps every column's content vertically
    centred regardless of how many nodes it carries, which is what keeps
    columns of different sizes from ever overlapping. Callers own x (the
    caller's zone/column cursor) rather than this module owning a global grid,
    so there is exactly one source of truth for horizontal placement."""
    start_y = top + (max_rows - n) * slot_h / 2
    return [(x, start_y + j * slot_h) for j in range(n)]


def bbox(rects, pad=24, top_pad=None):
    """rects: iterable of (x, y, w, h). Returns an enclosing (x, y, w, h)
    padded by `pad` on every side (top padding overridable — AWS4 group
    headers need extra room so the title text never collides with a node)."""
    x0 = min(r[0] for r in rects) - pad
    y0 = min(r[1] for r in rects) - (top_pad if top_pad is not None else pad)
    x1 = max(r[0] + r[2] for r in rects) + pad
    y1 = max(r[1] + r[3] for r in rects) + pad
    return (x0, y0, x1 - x0, y1 - y0)
