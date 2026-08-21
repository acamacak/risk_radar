from pathlib import Path
from textwrap import wrap

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
OUTPUT = ROOT / "Risk_Radar_Concept_and_Production_Vision.docx"

INK = "202735"
GREEN = "566B9F"
LIME = "AFBAD7"
PAPER = "F6F7FA"
MUTED = "677183"
LINE = "DCE1EA"
AMBER = "F2B447"
RED = "DC6258"
WHITE = "FFFFFF"

FONT = "Calibri"
MONO = "Courier New"
CONTENT_DXA = 9360
TABLE_INDENT_DXA = 120


def rgb(value: str) -> RGBColor:
    return RGBColor.from_string(value)


def set_run_font(run, name=FONT, size=11, color=INK, bold=False, italic=False):
    run.font.name = name
    run._element.get_or_add_rPr().rFonts.set(qn("w:ascii"), name)
    run._element.get_or_add_rPr().rFonts.set(qn("w:hAnsi"), name)
    run.font.size = Pt(size)
    run.font.color.rgb = rgb(color)
    run.bold = bold
    run.italic = italic


def set_cell_fill(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=120, start=150, bottom=120, end=150):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{margin}"))
        if node is None:
            node = OxmlElement(f"w:{margin}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_cell_border(cell, **edges):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge, settings in edges.items():
        node = borders.find(qn(f"w:{edge}"))
        if node is None:
            node = OxmlElement(f"w:{edge}")
            borders.append(node)
        for key, value in settings.items():
            node.set(qn(f"w:{key}"), str(value))


def set_table_geometry(table, widths_dxa, indent_dxa=TABLE_INDENT_DXA):
    table.autofit = False
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(sum(widths_dxa)))
    tbl_w.set(qn("w:type"), "dxa")

    tbl_ind = tbl_pr.find(qn("w:tblInd"))
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), str(indent_dxa))
    tbl_ind.set(qn("w:type"), "dxa")

    layout = tbl_pr.find(qn("w:tblLayout"))
    if layout is None:
        layout = OxmlElement("w:tblLayout")
        tbl_pr.append(layout)
    layout.set(qn("w:type"), "fixed")

    grid = table._tbl.tblGrid
    for child in list(grid):
        grid.remove(child)
    for width in widths_dxa:
        grid_col = OxmlElement("w:gridCol")
        grid_col.set(qn("w:w"), str(width))
        grid.append(grid_col)

    for row in table.rows:
        for index, cell in enumerate(row.cells):
            width = widths_dxa[index]
            cell.width = Inches(width / 1440)
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.find(qn("w:tcW"))
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:w"), str(width))
            tc_w.set(qn("w:type"), "dxa")


def add_hyperlink(paragraph, text, url, color=GREEN, size=11, bold=False):
    part = paragraph.part
    rel_id = part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), rel_id)
    run = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")
    color_node = OxmlElement("w:color")
    color_node.set(qn("w:val"), color)
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    size_node = OxmlElement("w:sz")
    size_node.set(qn("w:val"), str(int(size * 2)))
    r_pr.extend([color_node, underline, size_node])
    if bold:
        r_pr.append(OxmlElement("w:b"))
    text_node = OxmlElement("w:t")
    text_node.text = text
    run.extend([r_pr, text_node])
    hyperlink.append(run)
    paragraph._p.append(hyperlink)


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = paragraph.add_run("Page ")
    set_run_font(run, size=9, color=MUTED)
    fld_char_1 = OxmlElement("w:fldChar")
    fld_char_1.set(qn("w:fldCharType"), "begin")
    instr_text = OxmlElement("w:instrText")
    instr_text.set(qn("xml:space"), "preserve")
    instr_text.text = "PAGE"
    fld_char_2 = OxmlElement("w:fldChar")
    fld_char_2.set(qn("w:fldCharType"), "end")
    run._r.extend([fld_char_1, instr_text, fld_char_2])


def add_paragraph(doc, text="", size=11, color=INK, bold=False, italic=False, align=None, before=0, after=6, line=1.1, keep=False):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = line
    p.paragraph_format.keep_with_next = keep
    if align is not None:
        p.alignment = align
    if text:
        run = p.add_run(text)
        set_run_font(run, size=size, color=color, bold=bold, italic=italic)
    return p


def add_heading(doc, text, level=1):
    p = doc.add_paragraph(style=f"Heading {level}")
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    set_run_font(run, size={1: 18, 2: 14, 3: 12}[level], color=INK if level == 1 else GREEN, bold=True)
    return p


def add_kicker(doc, text, align=WD_ALIGN_PARAGRAPH.LEFT, after=8):
    p = add_paragraph(doc, align=align, after=after, keep=True)
    run = p.add_run(text.upper())
    set_run_font(run, name=MONO, size=9.5, color=GREEN, bold=True)
    return p


def add_bullet(doc, text, bold_prefix=None):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix and text.startswith(bold_prefix):
        first = p.add_run(bold_prefix)
        set_run_font(first, bold=True)
        rest = p.add_run(text[len(bold_prefix):])
        set_run_font(rest)
    else:
        run = p.add_run(text)
        set_run_font(run)
    return p


def add_callout(doc, label, title, body, fill=PAPER, accent=GREEN):
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [CONTENT_DXA])
    cell = table.cell(0, 0)
    set_cell_fill(cell, fill)
    set_cell_margins(cell, top=180, bottom=180, start=220, end=220)
    set_cell_border(cell, left={"val": "single", "sz": "22", "color": accent}, top={"val": "nil"}, bottom={"val": "nil"}, right={"val": "nil"})
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(4)
    run = p.add_run(label.upper())
    set_run_font(run, name=MONO, size=9, color=accent, bold=True)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(4)
    r2 = p2.add_run(title)
    set_run_font(r2, size=14, color=INK, bold=True)
    p3 = cell.add_paragraph()
    p3.paragraph_format.space_after = Pt(0)
    p3.paragraph_format.line_spacing = 1.15
    r3 = p3.add_run(body)
    set_run_font(r3, size=10.5, color=MUTED)
    add_paragraph(doc, after=4)


def draw_arrow(draw, start, end, color=GREEN, width=8):
    draw.line([start, end], fill=f"#{color}", width=width)
    x, y = end
    draw.polygon([(x, y), (x - 22, y - 14), (x - 22, y + 14)], fill=f"#{color}")


def draw_box(draw, rect, title, subtitle, fill, outline, title_color=INK):
    x1, y1, x2, y2 = rect
    draw.rounded_rectangle(rect, radius=24, fill=f"#{fill}", outline=f"#{outline}", width=3)
    title_font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 34)
    body_font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 23)
    draw.text((x1 + 26, y1 + 24), title, font=title_font, fill=f"#{title_color}")
    lines = wrap(subtitle, width=max(24, int((x2 - x1) / 12)))
    for idx, line_text in enumerate(lines[:3]):
        draw.text((x1 + 26, y1 + 76 + idx * 31), line_text, font=body_font, fill=f"#{MUTED if fill != INK else 'D7E2DC'}")


def make_workflow_diagram(path):
    image = Image.new("RGB", (2100, 650), f"#{WHITE}")
    draw = ImageDraw.Draw(image)
    steps = [
        ("1  Monitor", "Compare four issue updates with their previous state", PAPER, LINE, INK),
        ("2  Detect", "Flag risk, dependency and blocker signals with evidence", "EEF1F8", "CBD3E5", INK),
        ("3  Decide", "A programme manager accepts or rejects every AI proposal", "F7F3EA", "E4D7BD", INK),
        ("4  Update", "Write accepted proposals to Risks and the RAID log", INK, INK, WHITE),
    ]
    x = 30
    y1, y2 = 145, 465
    box_w, gap = 455, 78
    for index, (title, subtitle, fill, outline, title_color) in enumerate(steps):
        rect = (x, y1, x + box_w, y2)
        draw_box(draw, rect, title, subtitle, fill, outline, title_color)
        if index < len(steps) - 1:
            draw_arrow(draw, (x + box_w + 10, 305), (x + box_w + gap - 10, 305))
        x += box_w + gap
    label_font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 25)
    draw.text((30, 55), "GUIDED PROTOTYPE FLOW", font=label_font, fill=f"#{GREEN}")
    small_font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 22)
    draw.text((30, 520), "Only human-approved proposals change the programme record; rejected suggestions remain part of the audit trail.", font=small_font, fill=f"#{MUTED}")
    image.save(path, quality=95)


def make_architecture_diagram(path):
    image = Image.new("RGB", (2100, 1080), f"#{WHITE}")
    draw = ImageDraw.Draw(image)
    title_font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 28)
    body_font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 21)

    draw.text((45, 36), "PRODUCTION ARCHITECTURE - CONCEPTUAL", font=title_font, fill=f"#{GREEN}")

    columns = [
        (45, 145, 410, 915, "1  SOURCES", PAPER),
        (495, 145, 885, 915, "2  DATA & BACKEND", "EEF1F8"),
        (970, 145, 1435, 915, "3  AI DECISION SUPPORT", INK),
        (1520, 145, 2055, 915, "4  EXPERIENCE & CONTROL", "F7F3EA"),
    ]
    for x1, y1, x2, y2, title, fill in columns:
        draw.rounded_rectangle((x1, y1, x2, y2), radius=26, fill=f"#{fill}", outline=f"#{LINE if fill != INK else INK}", width=3)
        draw.text((x1 + 25, y1 + 24), title, font=title_font, fill=f"#{WHITE if fill == INK else INK}")

    def item(x, y, title, desc, dark=False):
        draw.rounded_rectangle((x, y, x + 320, y + 150), radius=18, fill=f"#{'303A50' if dark else WHITE}", outline=f"#{'59657E' if dark else LINE}", width=2)
        draw.text((x + 18, y + 17), title, font=title_font, fill=f"#{LIME if dark else INK}")
        for idx, line_text in enumerate(wrap(desc, width=25)[:3]):
            draw.text((x + 18, y + 58 + idx * 27), line_text, font=body_font, fill=f"#{'D7E2DC' if dark else MUTED}")

    item(70, 235, "Delivery tools", "Issue trackers, plans and RAID logs")
    item(70, 425, "Team updates", "Meeting notes, status forms, comments")
    item(70, 615, "Milestone data", "Dates, dependencies, owners, baselines")

    item(530, 235, "Connectors", "Approved read access and webhooks")
    item(530, 425, "Project data model", "Normalized updates and history")
    item(530, 615, "Orchestration", "Schedules, queues, retries, audit log")

    item(1010, 235, "RAG context layer", "Rules, history, proposals and human decisions", True)
    item(1010, 425, "Model API", "Grounded prompt in, structured proposals out", True)
    item(1010, 615, "Evaluation layer", "Quality, drift, cost and safety checks", True)

    item(1570, 235, "RAID workspace", "Separate Issues, Risks, Assumptions and Decisions")
    item(1570, 425, "AI review", "Accept, edit, reject or investigate")
    item(1570, 615, "Controlled write-back", "Approved updates and notifications")

    for y in (310, 500, 690):
        draw_arrow(draw, (418, y), (480, y), width=6)
        draw_arrow(draw, (893, y), (955, y), width=6)
        draw_arrow(draw, (1443, y), (1505, y), width=6)

    draw.rounded_rectangle((380, 965, 1720, 1040), radius=18, fill=f"#{INK}")
    draw.text((425, 985), "Cross-cutting controls: identity, permissions, encryption, retention, observability and auditability", font=body_font, fill=f"#{WHITE}")
    image.save(path, quality=95)


def configure_document(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1.0)
    section.bottom_margin = Inches(1.0)
    section.left_margin = Inches(1.0)
    section.right_margin = Inches(1.0)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = doc.styles["Normal"]
    normal.font.name = FONT
    normal._element.rPr.rFonts.set(qn("w:ascii"), FONT)
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), FONT)
    normal.font.size = Pt(11)
    normal.font.color.rgb = rgb(INK)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.1

    for level, size, color, before, after in ((1, 18, INK, 16, 8), (2, 14, GREEN, 12, 6), (3, 12, INK, 8, 4)):
        style = doc.styles[f"Heading {level}"]
        style.font.name = FONT
        style._element.rPr.rFonts.set(qn("w:ascii"), FONT)
        style._element.rPr.rFonts.set(qn("w:hAnsi"), FONT)
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = rgb(color)
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    for name in ("List Bullet", "List Number"):
        style = doc.styles[name]
        style.font.name = FONT
        style.font.size = Pt(11)
        style.paragraph_format.left_indent = Inches(0.5)
        style.paragraph_format.first_line_indent = Inches(-0.25)
        style.paragraph_format.space_after = Pt(6)
        style.paragraph_format.line_spacing = 1.15

    header = section.header
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run("RISK RADAR  |  CONCEPT & PRODUCTION VISION")
    set_run_font(r, name=MONO, size=8.5, color=MUTED, bold=True)
    p_pr = p._p.get_or_add_pPr()
    p_bdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "8")
    bottom.set(qn("w:space"), "5")
    bottom.set(qn("w:color"), LINE)
    p_bdr.append(bottom)
    p_pr.append(p_bdr)

    footer = section.footer
    fp = footer.paragraphs[0]
    add_page_number(fp)


def add_cover(doc):
    add_paragraph(doc, after=46)
    add_kicker(doc, "Careem Program Manager Application Challenge", align=WD_ALIGN_PARAGRAPH.CENTER, after=18)
    p = add_paragraph(doc, align=WD_ALIGN_PARAGRAPH.CENTER, after=8)
    r = p.add_run("Risk Radar")
    set_run_font(r, size=32, color=INK, bold=True)
    p2 = add_paragraph(doc, "AI-assisted monitoring for risks, dependencies and blockers", size=17, color=MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, after=28)
    p3 = add_paragraph(doc, "A concept note explaining the interactive prototype, its human-controlled RAID workflow, and what would be required to turn it into a production product.", size=12, color=INK, align=WD_ALIGN_PARAGRAPH.CENTER, after=34, line=1.25)

    table = doc.add_table(rows=1, cols=3)
    set_table_geometry(table, [3120, 3120, 3120], indent_dxa=0)
    items = [
        ("MONITOR", "Apply four issue status updates"),
        ("REVIEW", "Accept or reject AI proposals"),
        ("CONTROL", "Update approved RAID records safely"),
    ]
    for cell, (label, value) in zip(table.rows[0].cells, items):
        set_cell_fill(cell, PAPER)
        set_cell_margins(cell, top=160, bottom=160, start=140, end=140)
        set_cell_border(cell, top={"val": "single", "sz": "6", "color": LINE}, bottom={"val": "single", "sz": "6", "color": LINE}, left={"val": "single", "sz": "6", "color": LINE}, right={"val": "single", "sz": "6", "color": LINE})
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        rr = p.add_run(label)
        set_run_font(rr, name=MONO, size=8.5, color=GREEN, bold=True)
        pv = cell.add_paragraph()
        pv.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pv.paragraph_format.space_after = Pt(0)
        rv = pv.add_run(value)
        set_run_font(rv, size=10.5, color=INK, bold=True)

    add_paragraph(doc, after=22)
    add_callout(
        doc,
        "Prototype scope",
        "A workflow demonstration, not a live AI system",
        "The current demo uses four fictional issue updates and deterministic AI proposals. It demonstrates monitoring, evidence-backed detection, human Accept/Reject decisions, and controlled RAID write-back without connecting to confidential sources or an external AI API.",
        fill="EEF1F8",
        accent=GREEN,
    )

    live_table = doc.add_table(rows=1, cols=1)
    set_table_geometry(live_table, [CONTENT_DXA])
    live_cell = live_table.cell(0, 0)
    set_cell_fill(live_cell, INK)
    set_cell_margins(live_cell, top=180, bottom=180, start=220, end=220)
    live_cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    p = live_cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run("LIVE INTERACTIVE PROTOTYPE")
    set_run_font(r, name=MONO, size=9.5, color=LIME, bold=True)
    p2 = live_cell.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.space_after = Pt(3)
    r2 = p2.add_run("Open Risk Radar in your browser")
    set_run_font(r2, size=14, color=WHITE, bold=True)
    p3 = live_cell.add_paragraph()
    p3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p3.paragraph_format.space_after = Pt(0)
    add_hyperlink(p3, "risk-radar-chi.vercel.app", "https://risk-radar-chi.vercel.app", color=LIME, size=12, bold=True)
    source = add_paragraph(doc, align=WD_ALIGN_PARAGRAPH.CENTER, before=8, after=2)
    source_label = source.add_run("SOURCE CODE AND IMPLEMENTATION NOTES  ·  ")
    set_run_font(source_label, name=MONO, size=8.5, color=MUTED, bold=True)
    add_hyperlink(source, "github.com/acamacak/risk_radar", "https://github.com/acamacak/risk_radar", color=GREEN, size=9, bold=True)
    add_paragraph(doc, "All names, dates and project data in the prototype are fictional.", size=9.5, color=MUTED, italic=True, align=WD_ALIGN_PARAGRAPH.CENTER, before=4, after=0)


def add_executive_summary(doc):
    doc.add_page_break()
    add_kicker(doc, "Executive summary · TL;DR")
    add_heading(doc, "Risk Radar turns delivery updates into reviewed RAID decisions", 1)
    add_callout(
        doc,
        "The idea in one sentence",
        "Monitor the work already being reported and surface the few changes that need a programme decision",
        "Risk Radar compares incoming issue updates with their previous state and the existing RAID log, flags potential risks, dependencies and blockers early, and asks a programme manager to accept or reject every AI proposal before the programme record changes.",
        fill="EEF1F8",
        accent=GREEN,
    )

    add_heading(doc, "What happens in the demo", 2)
    table = doc.add_table(rows=1, cols=4)
    set_table_geometry(table, [2340, 2340, 2340, 2340], indent_dxa=0)
    steps = [
        ("01", "Issues update", "Four fictional issue records receive new status data."),
        ("02", "Demo simulates AI monitoring", "Changes are assessed as risk, dependency or blocker signals."),
        ("03", "Human decides", "The reviewer accepts or rejects each evidence-backed proposal."),
        ("04", "Registers update", "Accepted proposals enter Risks; every human choice enters Decisions."),
    ]
    for cell, (number, title, body) in zip(table.rows[0].cells, steps):
        set_cell_fill(cell, WHITE)
        set_cell_margins(cell, top=140, bottom=140, start=130, end=130)
        set_cell_border(cell, top={"val": "single", "sz": "6", "color": LINE}, bottom={"val": "single", "sz": "6", "color": LINE}, left={"val": "single", "sz": "6", "color": LINE}, right={"val": "single", "sz": "6", "color": LINE})
        p = cell.paragraphs[0]
        r = p.add_run(number)
        set_run_font(r, name=MONO, size=9, color=GREEN, bold=True)
        p2 = cell.add_paragraph()
        p2.paragraph_format.space_after = Pt(4)
        r2 = p2.add_run(title)
        set_run_font(r2, size=11, color=INK, bold=True)
        p3 = cell.add_paragraph()
        p3.paragraph_format.space_after = Pt(0)
        r3 = p3.add_run(body)
        set_run_font(r3, size=9.4, color=MUTED)

    add_heading(doc, "Why this is credible for programme delivery", 2)
    add_bullet(doc, "It works with issues, risks, assumptions and decisions, while detecting dependencies and blockers as delivery signals - instead of creating a separate AI chat workflow.")
    add_bullet(doc, "Every proposal retains the triggering evidence, owner, impacted milestone, severity and recommended action.")
    add_bullet(doc, "AI supports judgement but does not autonomously escalate, assign accountability or alter the RAID log.")

    add_heading(doc, "Prototype today vs. production product", 2)
    table = doc.add_table(rows=1, cols=2)
    set_table_geometry(table, [4680, 4680], indent_dxa=0)
    summaries = [
        ("PROTOTYPE TODAY", "Four fictional updates, deterministic proposals, browser-only state and a repeatable Reset demo flow."),
        ("PRODUCTION PRODUCT", "Approved integrations, persistent history, scheduled monitoring, a constrained model API, RAG context, evaluation and auditable write-back."),
    ]
    for cell, (title, body) in zip(table.rows[0].cells, summaries):
        is_prototype = title.startswith("PROTOTYPE")
        set_cell_fill(cell, PAPER if is_prototype else INK)
        set_cell_margins(cell, top=150, bottom=150, start=170, end=170)
        p = cell.paragraphs[0]
        r = p.add_run(title)
        set_run_font(r, name=MONO, size=9, color=GREEN if is_prototype else LIME, bold=True)
        p2 = cell.add_paragraph()
        p2.paragraph_format.space_after = Pt(0)
        r2 = p2.add_run(body)
        set_run_font(r2, size=10, color=MUTED if is_prototype else WHITE)


def add_page_two(doc, workflow_path):
    doc.add_page_break()
    add_kicker(doc, "01 · The idea")
    add_heading(doc, "Make weak delivery signals visible before they become delays", 1)
    add_paragraph(doc, "Programme teams rarely lack updates. The problem is that delivery evidence is fragmented across tickets, meeting notes, dependency trackers and milestone plans. Changes in confidence, dates or ownership can remain hidden until they become schedule impact.", after=10)
    add_paragraph(doc, "Risk Radar turns those fragments into evidence-backed proposals inside the delivery workflow. It does not replace programme judgement. It narrows attention to the changes that deserve a decision, shows why each signal was raised, and updates the RAID log only after explicit human approval.", after=12)

    add_heading(doc, "The workflow", 2)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(5)
    workflow_image = p.add_run().add_picture(str(workflow_path), width=Inches(6.45))
    workflow_image._inline.docPr.set("descr", "Risk Radar monitoring flow from issue update through AI detection and human decision to controlled RAID update")
    add_paragraph(doc, "Figure 1. The prototype makes the full control loop visible: monitor, detect, decide, then update.", size=9, color=MUTED, italic=True, after=10)

    add_heading(doc, "What the prototype demonstrates", 2)
    add_bullet(doc, "A RAID workspace with separate Issues, Risks, Assumptions and Decisions registers.")
    add_bullet(doc, "A visible update step that compares four prior/current issue records and reveals each material change in sequence.")
    add_bullet(doc, "Classification of new, worsening or watching risk, blocker and dependency signals.")
    add_bullet(doc, "A structured output: severity, owner, impacted milestone, evidence, likely impact and recommended action.")
    add_bullet(doc, "A human Accept/Reject review: accepted proposals update Risks and every choice is preserved in Decisions.")

    add_callout(doc, "Design principle", "Evidence first", "Every proposed risk must cite the update that triggered it. When the evidence is insufficient, the correct output is 'needs review' - not an invented answer.", fill="F7F3EA", accent=GREEN)


def add_page_three(doc, architecture_path):
    doc.add_page_break()
    add_kicker(doc, "02 · Production vision")
    add_heading(doc, "What would be needed for a real application", 1)
    add_paragraph(doc, "A production Risk Radar would be a controlled delivery-intelligence service, not a general-purpose chat interface. It would connect to approved issue and planning sources, maintain register history, run scheduled or event-driven comparisons, retrieve relevant project context through RAG, and call an AI model through an API for structured proposals that remain subject to human review.", after=10)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(5)
    architecture_image = p.add_run().add_picture(str(architecture_path), width=Inches(6.45))
    architecture_image._inline.docPr.set("descr", "Conceptual Risk Radar production architecture covering sources, backend, AI decision support, and PM controls")
    add_paragraph(doc, "Figure 2. Conceptual production architecture. Technology choices can vary; the control points remain the same.", size=9, color=MUTED, italic=True, after=8)

    add_heading(doc, "Core capabilities", 2)
    table = doc.add_table(rows=1, cols=2)
    set_table_geometry(table, [2500, 6860])
    headers = ["Capability", "Purpose"]
    for cell, text in zip(table.rows[0].cells, headers):
        set_cell_fill(cell, INK)
        set_cell_margins(cell)
        r = cell.paragraphs[0].add_run(text)
        set_run_font(r, size=10, color=WHITE, bold=True)
    rows = [
        ("Sources and backend", "Connect approved delivery tools, normalize and version records, and preserve an auditable history."),
        ("RAG context layer", "Retrieve relevant rules, prior updates, proposals, reviewer edits and decisions for the current analysis."),
        ("Model API and orchestration", "Run scheduled comparisons, call the selected model and require schema-valid proposals."),
        ("Review and write-back", "Let a PM accept, edit or reject; update registers only through explicit, idempotent actions."),
    ]
    for idx, (capability, purpose) in enumerate(rows):
        cells = table.add_row().cells
        set_table_geometry(table, [2500, 6860])
        for cell in cells:
            set_cell_margins(cell, top=100, bottom=100)
            set_cell_fill(cell, WHITE if idx % 2 == 0 else PAPER)
            set_cell_border(cell, top={"val": "single", "sz": "4", "color": LINE}, bottom={"val": "single", "sz": "4", "color": LINE}, left={"val": "single", "sz": "4", "color": LINE}, right={"val": "single", "sz": "4", "color": LINE})
        r1 = cells[0].paragraphs[0].add_run(capability)
        set_run_font(r1, size=10.5, color=INK, bold=True)
        r2 = cells[1].paragraphs[0].add_run(purpose)
        set_run_font(r2, size=10.2, color=MUTED)


def add_page_four(doc):
    doc.add_page_break()
    add_kicker(doc, "03 · AI behaviour")
    add_heading(doc, "A constrained delivery analyst - not a classic AI chat", 1)
    add_callout(
        doc,
        "Product position",
        "The model proposes structured decisions inside a defined workflow",
        "Users do not start from an empty chat box. The backend assembles the project, reporting period, previous and current issue states, milestone plan and existing registers. A RAG layer retrieves relevant rules and prior decisions; the application then calls the selected AI model through an API and validates its fixed-schema response.",
        fill="EEF1F8",
        accent=GREEN,
    )

    add_heading(doc, "How the model should be directed", 2)
    add_bullet(doc, "Ground the request in issue and RAID records, including prior updates and baselines.", bold_prefix="Ground")
    add_bullet(doc, "Retrieve approved definitions and relevant prior reviewer decisions through RAG.", bold_prefix="Retrieve")
    add_bullet(doc, "Require structured JSON so the backend can reject incomplete responses.", bold_prefix="Require")
    add_bullet(doc, "Use conservative instructions: cite evidence, do not invent owners and return 'needs review' when uncertain.", bold_prefix="Use")
    add_bullet(doc, "Keep every output as a proposal until a programme owner approves it.", bold_prefix="Keep")

    add_heading(doc, "Example output contract", 2)
    code = """{
  \"signal_type\": \"dependency\",
  \"change\": \"worsening\",
  \"severity\": \"critical\",
  \"owner\": \"Maya Chen\",
  \"impacted_milestone\": \"Pilot launch - 12 Sep\",
  \"evidence\": \"No revised API handoff date is confirmed\",
  \"recommended_action\": \"Request a dated recovery plan\",
  \"confidence\": 0.86,
  \"requires_human_review\": true,
  \"human_decision\": null
}"""
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [CONTENT_DXA])
    cell = table.cell(0, 0)
    set_cell_fill(cell, INK)
    set_cell_margins(cell, top=105, bottom=105, start=180, end=180)
    p = cell.paragraphs[0]
    p.paragraph_format.line_spacing = 1.05
    for index, line_text in enumerate(code.splitlines()):
        r = p.add_run(line_text)
        set_run_font(r, name=MONO, size=8.0, color=WHITE)
        if index < len(code.splitlines()) - 1:
            r.add_break()

    add_heading(doc, "How past decisions improve future proposals", 2)
    add_bullet(doc, "Store updates, proposals, PM edits and Accept/Reject outcomes with project and model metadata.")
    add_bullet(doc, "Retrieve only relevant, recent records that the current user is permitted to access.")
    add_bullet(doc, "Use outcomes as evaluation data to improve retrieval and prompts. RAG retrieves context; it does not retrain the model. Fine-tuning would be a separate governed step.")

def add_page_five(doc):
    doc.add_page_break()
    add_kicker(doc, "04 · Monitoring and controls")
    add_heading(doc, "Controls that make the product credible", 1)
    add_paragraph(doc, "The hardest part is not generating text. It is earning trust in the evidence, controlling access, and making accountability explicit. Production readiness therefore depends on product, data, operational and governance controls working together.", after=10)

    add_heading(doc, "Model monitoring and evaluation", 2)
    add_paragraph(doc, "The model needs its own operating controls, separate from normal application monitoring:", after=5)
    add_bullet(doc, "Quality: precision of raised signals, false-positive rate, missed material changes, evidence accuracy and human acceptance rate.")
    add_bullet(doc, "Reliability: schema-valid response rate, latency, retries, model/API availability and fallback behaviour.")
    add_bullet(doc, "Drift and governance: changes in model behaviour, prompt/template versions, evaluation datasets and approval history.")
    add_bullet(doc, "RAG quality: retrieval relevance, recency, permission filtering and whether cited context actually supports the proposal.")
    add_bullet(doc, "Cost and usage: tokens and cost per project review, with limits by programme and reporting cadence.")

    add_heading(doc, "Required controls", 2)
    controls = [
        ("Access and privacy", "Role-based access, least-privilege connectors, encryption, data residency and retention rules."),
        ("Auditability", "Versioned inputs, prompt/template version, model version, output, PM edits and final approval decision."),
        ("Safe write-back", "Read-only by default. Updating Jira-like records or sending alerts requires explicit approval and idempotent actions."),
        ("Operational resilience", "Retries, timeouts, rate limits, provider fallback, failure queues and a visible manual-review state."),
        ("Feedback loop", "Capture approve/edit/reject decisions to improve retrieval, prompts and evaluation datasets over time."),
    ]
    for title, body in controls:
        p = add_paragraph(doc, after=5, line=1.15)
        r1 = p.add_run(f"{title}. ")
        set_run_font(r1, bold=True, color=INK)
        r2 = p.add_run(body)
        set_run_font(r2, color=MUTED)

    doc.add_page_break()
    add_kicker(doc, "05 · Rollout and success")
    add_heading(doc, "A pragmatic path from prototype to product", 1)
    table = doc.add_table(rows=1, cols=4)
    set_table_geometry(table, [920, 2100, 3020, 3320])
    for cell, text in zip(table.rows[0].cells, ["Phase", "Goal", "Capabilities", "Exit criteria"]):
        set_cell_fill(cell, INK)
        set_cell_margins(cell, top=110, bottom=110)
        r = cell.paragraphs[0].add_run(text)
        set_run_font(r, size=9.5, color=WHITE, bold=True)
    phases = [
        ("1", "Prove value", "One programme, manual upload, read-only proposals, PM approval", "Useful signals with acceptable false positives"),
        ("2", "Integrate", "Approved connectors, model API, scheduled runs, history and role-based access", "Stable weekly use and clear ownership"),
        ("3", "Scale safely", "RAG decision context, monitored write-back and model evaluation", "Measured adoption, quality and control effectiveness"),
    ]
    for idx, row in enumerate(phases):
        cells = table.add_row().cells
        set_table_geometry(table, [920, 2100, 3020, 3320])
        for cell in cells:
            set_cell_margins(cell, top=110, bottom=110)
            set_cell_fill(cell, WHITE if idx % 2 == 0 else PAPER)
            set_cell_border(cell, top={"val": "single", "sz": "4", "color": LINE}, bottom={"val": "single", "sz": "4", "color": LINE}, left={"val": "single", "sz": "4", "color": LINE}, right={"val": "single", "sz": "4", "color": LINE})
        for cell, value in zip(cells, row):
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            run = p.add_run(value)
            set_run_font(run, size=9.3, color=INK, bold=(cell is cells[0]))

    add_heading(doc, "How success would be measured", 2)
    add_bullet(doc, "Earlier detection: lead time between the first issue change and a reviewed risk, dependency or blocker signal.")
    add_bullet(doc, "Decision quality: percentage of proposed risks approved, edited or rejected by programme owners.")
    add_bullet(doc, "Delivery efficiency: time saved reviewing issue changes and maintaining weekly Risks and RAID updates.")
    add_bullet(doc, "Trust and adoption: active programmes, repeat usage and evidence-review completion rate.")
    add_bullet(doc, "Operational quality: model cost, latency, reliability and audit completeness.")

    add_callout(doc, "Bottom line", "A focused decision-support product", "Risk Radar should help a programme manager ask better questions earlier. Its value is not autonomous project management; it is faster, evidence-backed attention on the few changes that could affect delivery.", fill="F7F3EA", accent=GREEN)


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    workflow_path = ASSETS / "workflow.png"
    architecture_path = ASSETS / "architecture.png"
    make_workflow_diagram(workflow_path)
    make_architecture_diagram(architecture_path)

    doc = Document()
    configure_document(doc)
    add_cover(doc)
    add_executive_summary(doc)
    add_page_two(doc, workflow_path)
    add_page_three(doc, architecture_path)
    add_page_four(doc)
    add_page_five(doc)

    core = doc.core_properties
    core.title = "Risk Radar - Concept and Production Vision"
    core.subject = "Careem Program Manager application challenge"
    core.keywords = "Risk Radar, AI, programme management, delivery risk, Careem"
    core.comments = "All project data in this document is fictional."
    core.author = "Candidate submission"

    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    main()
