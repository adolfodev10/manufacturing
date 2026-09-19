export const REPORT_CSS = `
  @page {
    size: A4 portrait;
    margin: 12mm 10mm 12mm 10mm;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  html, body {
    width: 210mm;
    min-height: 297mm;
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    font-size: 9.5pt;
    line-height: 1.4;
    color: #1a1a1a;
    background: #fff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .doc { width: 100%; padding: 6mm 0; }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 4mm;
    border-bottom: 2px solid #1f2937;
    margin-bottom: 5mm;
  }

  .header-left { flex: 1; }

  .company-name {
    font-size: 13pt;
    font-weight: 700;
    color: #111827;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    line-height: 1.2;
  }

  .company-meta {
    font-size: 8pt;
    color: #4b5563;
    margin-top: 2mm;
    line-height: 1.6;
  }

  .company-meta .row { display: flex; gap: 4mm; margin-top: 1mm; }
  .company-meta .label { color: #6b7280; }
  .company-meta strong { color: #374151; font-weight: 600; }

  .header-right {
    text-align: right;
    padding-left: 6mm;
    border-left: 1px solid #e5e7eb;
    min-width: 48mm;
  }

  .header-right .doc-type {
    font-size: 7pt;
    font-weight: 700;
    color: #4b5563;
    text-transform: uppercase;
    letter-spacing: 1.2px;
  }

  .header-right .doc-ref {
    font-size: 14pt;
    font-weight: 700;
    color: #111827;
    margin: 1.5mm 0;
    font-family: "Courier New", monospace;
    letter-spacing: 0.5px;
  }

  .header-right .doc-date {
    font-size: 7.5pt;
    color: #6b7280;
  }

  .title { text-align: center; margin-bottom: 5mm; }
  .title h1 {
    font-size: 13pt;
    font-weight: 700;
    color: #111827;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .title .subtitle {
    font-size: 10pt;
    color: #4b5563;
    margin-top: 1.5mm;
  }
  .title .scope {
    font-size: 8pt;
    color: #9ca3af;
    margin-top: 1mm;
    font-style: italic;
  }

  .metrics {
    display: grid;
    gap: 2mm;
    margin-bottom: 5mm;
  }
  .metrics.cols-4 { grid-template-columns: repeat(4, 1fr); }
  .metrics.cols-5 { grid-template-columns: repeat(5, 1fr); }

  .metric {
    border: 1px solid #e5e7eb;
    background: #fafafa;
    padding: 3mm 2mm;
    text-align: center;
  }
  .metric .label {
    font-size: 6.5pt;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    display: block;
  }
  .metric .value {
    font-size: 12pt;
    font-weight: 700;
    color: #111827;
    display: block;
    margin-top: 1.5mm;
    font-family: "Courier New", monospace;
  }

  .section-label {
    font-size: 7pt;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 1.2px;
    padding-bottom: 1mm;
    border-bottom: 1px solid #e5e7eb;
    margin: 4mm 0 2mm;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.5pt;
    margin-bottom: 4mm;
  }

  thead th {
    background: #1f2937;
    color: #fff;
    font-size: 7pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    padding: 2.5mm 2mm;
    text-align: left;
    border-right: 1px solid #374151;
  }
  thead th:last-child { border-right: none; }
  thead th.center { text-align: center; }
  thead th.right { text-align: right; }

  tbody td {
    padding: 2mm;
    border-bottom: 1px solid #e5e7eb;
    vertical-align: middle;
  }
  tbody tr:nth-child(even) { background: #fafafa; }
  tbody tr.row-today {
    background: #f3f4f6;
    border-left: 3px solid #111827;
  }
  tbody tr.row-today td { font-weight: 600; }

  tr.group-header td {
    background: #f3f4f6;
    padding: 2mm;
    border-top: 1.5px solid #d1d5db;
    border-bottom: 1px solid #e5e7eb;
    font-size: 8pt;
  }
  .group-date {
    font-weight: 700;
    color: #111827;
    font-family: "Courier New", monospace;
    letter-spacing: 0.3px;
  }
  .group-info {
    float: right;
    color: #6b7280;
    font-size: 7.5pt;
  }

  .cell-op { font-size: 8pt; color: #374151; }
  .cell-prod { font-weight: 500; color: #111827; }
  .cell-cat { color: #6b7280; font-size: 8pt; }
  .cell-num {
    text-align: center;
    font-family: "Courier New", monospace;
    font-size: 8.5pt;
  }
  .cell-money {
    text-align: right;
    font-family: "Courier New", monospace;
    font-weight: 600;
    font-size: 8.5pt;
  }
  .cell-date {
    color: #6b7280;
    font-family: "Courier New", monospace;
    font-size: 7.5pt;
  }
  .cell-day { text-transform: capitalize; font-weight: 500; }
  .cell-muted { color: #9ca3af; }
  .cell-rank {
    text-align: center;
    font-weight: 700;
    font-family: "Courier New", monospace;
    color: #111827;
    width: 8%;
  }

  table.top-table thead th { background: #374151; }

  tfoot td {
    background: #f3f4f6;
    font-weight: 700;
    padding: 2.5mm 2mm;
    border-top: 2px solid #1f2937;
    border-bottom: none;
    font-family: "Courier New", monospace;
    font-size: 9pt;
  }
  tfoot td.right { text-align: right; }
  tfoot td.center { text-align: center; }

  .perf-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 1.5mm;
    margin-bottom: 5mm;
  }
  .perf-item {
    border: 1px solid #e5e7eb;
    background: #fafafa;
    padding: 2mm 1mm;
    text-align: center;
  }
  .perf-item.perf-today {
    background: #f3f4f6;
    border-color: #111827;
    border-width: 1.5px;
  }
  .perf-day {
    font-size: 6.5pt;
    font-weight: 700;
    color: #6b7280;
    letter-spacing: 0.6px;
  }
  .perf-count {
    font-size: 12pt;
    font-weight: 700;
    color: #111827;
    margin: 1mm 0;
    font-family: "Courier New", monospace;
  }
  .perf-rev {
    font-size: 6pt;
    color: #9ca3af;
    font-family: "Courier New", monospace;
  }

  .details-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4mm;
    margin-bottom: 5mm;
  }
  .detail-box {
    border: 1px solid #e5e7eb;
    background: #fafafa;
    padding: 3.5mm 4mm;
  }
  .detail-box .title {
    font-size: 7pt;
    font-weight: 700;
    color: #374151;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding-bottom: 1.5mm;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 2.5mm;
  }
  .detail-row {
    display: flex;
    justify-content: space-between;
    font-size: 8.5pt;
    padding: 1mm 0;
  }
  .detail-row .label { color: #6b7280; }
  .detail-row .value {
    font-weight: 600;
    color: #111827;
    font-family: "Courier New", monospace;
    font-size: 8.5pt;
  }

  .footer {
    margin-top: 8mm;
    padding-top: 4mm;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  .footer-left { font-size: 7pt; color: #9ca3af; line-height: 1.6; }
  .footer-right { text-align: center; }
  .signature-line {
    width: 55mm;
    border-bottom: 1px solid #6b7280;
    margin-bottom: 1.5mm;
  }
  .signature-label {
    font-size: 7pt;
    color: #6b7280;
    letter-spacing: 0.3px;
  }
  .footer-legal {
    text-align: center;
    font-size: 6.5pt;
    color: #9ca3af;
    margin-top: 5mm;
    padding-top: 2mm;
    border-top: 1px dashed #e5e7eb;
    letter-spacing: 0.3px;
  }

  @media print {
    table, tr, td, th { page-break-inside: avoid; }
    tr.group-header { page-break-after: avoid; }
  }
`;