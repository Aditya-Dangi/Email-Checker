const docx = require("docx");

function priorityColor(priority) {
  switch (priority) {
    case "P1":
      return "E53935";
    case "P2":
      return "FB8C00";
    case "P3":
      return "FDD835";
    case "P4":
      return "43A047";
    default:
      return "90A4AE";
  }
}

async function buildEmailDocxBuffer(processed) {
  const {
    Document,
    Packer,
    Table,
    TableRow,
    TableCell,
    Paragraph,
    TextRun,
    WidthType,
    AlignmentType,
    BorderStyle,
    ShadingType,
  } = docx;

  const headerCellStyle = {
    shading: { fill: "1976D2", type: ShadingType.CLEAR },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: "1565C0" },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: "1565C0" },
      left: { style: BorderStyle.SINGLE, size: 1, color: "1565C0" },
      right: { style: BorderStyle.SINGLE, size: 1, color: "1565C0" },
    },
  };

  const cellBorders = {
    top: { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" },
    left: { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" },
    right: { style: BorderStyle.SINGLE, size: 1, color: "DDDDDD" },
  };

  const headerRow = new TableRow({
    tableHeader: true,
    children: ["Priority", "Title", "Summary", "Importance"].map(
      (text) =>
        new TableCell({
          ...headerCellStyle,
          children: [
            new Paragraph({
              children: [new TextRun({ text, bold: true, color: "FFFFFF", size: 22 })],
            }),
          ],
        }),
    ),
  });

  const dataRows = processed.map((email) => {
    const pct = Math.min(100, Math.max(0, email.score));
    const filled = Math.min(20, Math.max(0, Math.round(pct / 5)));
    const barText = "\u2588".repeat(filled) + "\u2591".repeat(20 - filled);
    const color = priorityColor(email.priority);

    return new TableRow({
      children: [
        new TableCell({
          borders: cellBorders,
          shading: { fill: color, type: ShadingType.CLEAR },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: email.priority,
                  bold: true,
                  color: "FFFFFF",
                  size: 22,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          borders: cellBorders,
          children: [
            new Paragraph({
              children: [new TextRun({ text: email.title, bold: true, size: 22 })],
            }),
          ],
        }),
        new TableCell({
          borders: cellBorders,
          children: [new Paragraph({ children: [new TextRun({ text: email.summary, size: 20 })] })],
        }),
        new TableCell({
          borders: cellBorders,
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: barText,
                  color,
                  size: 20,
                  font: "Consolas",
                }),
              ],
            }),
            new Paragraph({
              children: [new TextRun({ text: `${Math.round(pct)}%`, size: 18, color: "666666" })],
            }),
          ],
        }),
      ],
    });
  });

  const table = new Table({
    rows: [headerRow, ...dataRows],
    width: { size: 100, type: WidthType.PERCENTAGE },
  });

  const document = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: "Email Triage — AI Results",
                bold: true,
                size: 36,
                color: "1976D2",
              }),
            ],
            spacing: { after: 300 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${processed.length} emails processed`,
                size: 22,
                color: "666666",
              }),
            ],
            spacing: { after: 200 },
          }),
          table,
        ],
      },
    ],
  });

  return Packer.toBuffer(document);
}

module.exports = { buildEmailDocxBuffer, priorityColor };
