import csv
import io
from typing import List
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from . import models


def generate_csv(records: List[models.BMIRecord]) -> io.StringIO:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date (UTC)", "Weight (kg)", "Height (m)", "BMI", "Category", "BMR", "TDEE", "Notes"])
    for r in records:
        writer.writerow([
            r.recorded_at.strftime("%Y-%m-%d %H:%M"),
            r.weight_kg,
            r.height_m,
            r.bmi,
            r.category,
            r.bmr or "-",
            r.tdee or "-",
            r.notes or ""
        ])
    output.seek(0)
    return output


def generate_pdf(user: models.User, records: List[models.BMIRecord]) -> io.BytesIO:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, title=f"BMI Health Report - {user.full_name}")
    styles = getSampleStyleSheet()
    elements = []

    elements.append(Paragraph("Smart BMI & Health Tracker — Personal Report", styles["Title"]))
    elements.append(Spacer(1, 10))
    elements.append(Paragraph(f"<b>Name:</b> {user.full_name}", styles["Normal"]))
    elements.append(Paragraph(f"<b>Email:</b> {user.email}", styles["Normal"]))
    elements.append(Paragraph(f"<b>Target Weight:</b> {user.target_weight_kg or 'Not set'} kg", styles["Normal"]))
    elements.append(Spacer(1, 14))

    if not records:
        elements.append(Paragraph("No BMI records available yet.", styles["Normal"]))
    else:
        data = [["Date", "Weight (kg)", "Height (m)", "BMI", "Category", "TDEE"]]
        for r in records:
            data.append([
                r.recorded_at.strftime("%Y-%m-%d"),
                str(r.weight_kg),
                str(r.height_m),
                str(r.bmi),
                r.category,
                str(r.tdee or "-")
            ])

        table = Table(data, repeatRows=1)
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f172a")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("BOTTOMPADDING", (0, 0), (-1, 0), 8),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f1f5f9")]),
        ]))
        elements.append(table)

    doc.build(elements)
    buffer.seek(0)
    return buffer