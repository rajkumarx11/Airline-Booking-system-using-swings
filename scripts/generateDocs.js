import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mdPath = path.join(__dirname, '..', 'project_report.md');
const htmlPath = path.join(__dirname, '..', 'project_report.html');
const pdfPath = path.join(__dirname, '..', 'project_report.pdf');
const docxPath = path.join(__dirname, '..', 'project_report.docx');

let mdContent = fs.readFileSync(mdPath, 'utf8');

// Basic Markdown to HTML converter function with academic styling
function markdownToHtml(md) {
  // Replace page-break div tags
  md = md.replace(/<div page-break-before="always"><\/div>/g, '<div class="page-break"></div>');

  // Convert Code Blocks
  md = md.replace(/```([a-z]*)\n([\s\S]*?)```/g, (match, lang, code) => {
    const escapedCode = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `<pre class="code-block"><code>${escapedCode}</code></pre>`;
  });

  // Convert Tables
  md = md.replace(/\n\|(.+)\|\n\|[-:\s|]+\|\n((?:\|.+\|\n?)+)/g, (match, headerLine, bodyLines) => {
    const headers = headerLine.split('|').filter(h => h.trim() !== '').map(h => `<th>${h.trim()}</th>`).join('');
    const rows = bodyLines.trim().split('\n').map(line => {
      const cells = line.split('|').filter(c => c.trim() !== '').map(c => `<td>${c.trim()}</td>`).join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    return `<table class="report-table"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
  });

  // Convert Headings
  md = md.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  md = md.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  md = md.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  md = md.replace(/^#### (.*$)/gim, '<h4>$1</h4>');

  // Convert Bold & Italic
  md = md.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
  md = md.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  md = md.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // Convert Horizontal Rules
  md = md.replace(/^---$/gim, '<hr/>');

  // Convert Paragraphs / Line Breaks
  const paragraphs = md.split(/\n\n+/);
  const htmlResult = paragraphs.map(p => {
    p = p.trim();
    if (p.startsWith('<h') || p.startsWith('<table') || p.startsWith('<pre') || p.startsWith('<hr') || p.startsWith('<div')) {
      return p;
    }
    // Check if bullet list
    if (p.includes('\n- ') || p.startsWith('- ')) {
      const items = p.split('\n').map(line => {
        if (line.trim().startsWith('- ')) {
          return `<li>${line.trim().substring(2)}</li>`;
        }
        return line;
      }).join('');
      return `<ul>${items}</ul>`;
    }
    if (p.includes('\n1. ') || /^\d+\.\s/.test(p)) {
      const items = p.split('\n').map(line => {
        const match = line.trim().match(/^\d+\.\s+(.*)/);
        if (match) {
          return `<li>${match[1]}</li>`;
        }
        return line;
      }).join('');
      return `<ol>${items}</ol>`;
    }
    return `<p>${p.replace(/\n/g, '<br/>')}</p>`;
  }).join('\n');

  return htmlResult;
}

const bodyHtml = markdownToHtml(mdContent);

const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Airline Booking System - Project Report</title>
<style>
  @page {
    size: A4;
    margin: 20mm 20mm 20mm 20mm;
  }
  body {
    font-family: 'Calibri', 'Arial', sans-serif;
    font-size: 11.5pt;
    line-height: 1.5;
    color: #111111;
    margin: 0;
    padding: 0;
    background: #ffffff;
  }
  h1 {
    font-size: 20pt;
    color: #0f172a;
    text-align: center;
    margin-top: 15pt;
    margin-bottom: 12pt;
    text-transform: uppercase;
    font-weight: bold;
  }
  h2 {
    font-size: 16pt;
    color: #1e293b;
    border-bottom: 1.5pt solid #0284c7;
    padding-bottom: 4pt;
    margin-top: 18pt;
    margin-bottom: 10pt;
  }
  h3 {
    font-size: 13pt;
    color: #334155;
    margin-top: 14pt;
    margin-bottom: 6pt;
  }
  h4 {
    font-size: 11.5pt;
    color: #475569;
    margin-top: 10pt;
    margin-bottom: 4pt;
  }
  p {
    margin-top: 0;
    margin-bottom: 8pt;
    text-align: justify;
  }
  ul, ol {
    margin-top: 0;
    margin-bottom: 8pt;
    padding-left: 24pt;
  }
  li {
    margin-bottom: 4pt;
  }
  hr {
    border: none;
    border-top: 1px solid #cbd5e1;
    margin: 15pt 0;
  }
  .page-break {
    page-break-before: always;
    break-before: page;
  }
  .report-table {
    width: 100%;
    border-collapse: collapse;
    margin: 12pt 0;
    font-size: 10.5pt;
  }
  .report-table th, .report-table td {
    border: 1px solid #94a3b8;
    padding: 6pt 8pt;
    text-align: left;
  }
  .report-table th {
    background-color: #f1f5f9;
    font-weight: bold;
    color: #0f172a;
  }
  .report-table tr:nth-child(even) {
    background-color: #f8fafc;
  }
  .code-block {
    background-color: #0f172a;
    color: #f8fafc;
    padding: 10pt 12pt;
    border-radius: 4px;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 9.5pt;
    line-height: 1.4;
    overflow-x: auto;
    white-space: pre-wrap;
    word-break: break-all;
    margin: 10pt 0;
  }
  a {
    color: #0284c7;
    text-decoration: none;
  }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;

fs.writeFileSync(htmlPath, fullHtml, 'utf8');
console.log('Successfully generated project_report.html');
