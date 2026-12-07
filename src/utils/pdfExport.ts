import { jsPDF } from 'jspdf';
import { ResumeData } from '../types/resume';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [15, 23, 42];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [isNaN(r) ? 15 : r, isNaN(g) ? 23 : g, isNaN(b) ? 42 : b];
}

function cleanText(value: string): string {
  return (value || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2026/g, '...')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getContactParts(data: ResumeData): string[] {
  const { email, phone, location, website, linkedin } = data.personal;
  return [email, phone, location, linkedin, website]
    .map((item) => cleanText(item))
    .filter(Boolean);
}

function formatDateRange(start: string, end: string, current?: boolean): string {
  const s = cleanText(start);
  const e = current ? 'Present' : cleanText(end);
  if (s && e) return `${s} - ${e}`;
  return s || e || '';
}

function detectImageFormat(dataUrl: string): 'JPEG' | 'PNG' | null {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  if (dataUrl.startsWith('data:image/png')) return 'PNG';
  if (dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) {
    return 'JPEG';
  }
  return 'PNG';
}

export function getPdfFilename(data: ResumeData): string {
  const rawName = cleanText(data.personal.fullName) || 'Resume';
  const safe = rawName
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .trim()
    .replace(/\s+/g, '_');
  return `${safe || 'Resume'}_Resume.pdf`;
}

export function exportResumeToPdf(data: ResumeData): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const isCompact = data.styling.density === 'compact';
  const marginX = isCompact ? 14 : 16;
  const marginTop = isCompact ? 14 : 16;
  const marginBottom = isCompact ? 13 : 15;
  const contentWidth = pageWidth - marginX * 2;
  const [ar, ag, ab] = hexToRgb(data.styling.accentColor || '#1E3A5F');
  const ink: [number, number, number] = [15, 23, 42];
  const muted: [number, number, number] = [71, 85, 105];
  const ruleColor: [number, number, number] = [218, 223, 230];

  const baseFont = data.styling.template === 'classic' ? 'times' : 'helvetica';
  const bodySize = isCompact ? 9.5 : 10;
  const lineH = isCompact ? 4.3 : 4.8;
  const sectionGap = isCompact ? 5 : 6.5;

  const hasPhoto =
    data.styling.showPhoto && Boolean(detectImageFormat(data.personal.photoDataUrl));
  const photoFormat = detectImageFormat(data.personal.photoDataUrl);

  const drawWrapped = (
    text: string,
    x: number,
    y: number,
    maxW: number,
    fontSize: number,
    lineHeight: number,
    color: [number, number, number],
    fontStyle: 'normal' | 'bold' | 'italic' = 'normal',
    ensurePage?: (needed: number) => void,
    getY?: () => number,
    setY?: (next: number) => void
  ): number => {
    const cleaned = cleanText(text);
    if (!cleaned) return y;
    doc.setFont(baseFont, fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(cleaned, maxW) as string[];
    let cursor = y;
    for (const line of lines) {
      if (ensurePage && getY && setY) {
        setY(cursor);
        ensurePage(lineHeight + 1);
        cursor = getY();
      }
      doc.text(line, x, cursor);
      cursor += lineHeight;
    }
    return cursor;
  };

  if (data.styling.template === 'modern') {
    // --- MODERN SPLIT TEMPLATE (2-Column Vector PDF) ---
    let headerY = marginTop;
    const photoSize = 22;
    const headerTextWidth = hasPhoto ? contentWidth - photoSize - 8 : contentWidth;

    doc.setFont(baseFont, 'bold');
    doc.setFontSize(isCompact ? 20 : 22);
    doc.setTextColor(ink[0], ink[1], ink[2]);
    const nameLines = doc.splitTextToSize(
      cleanText(data.personal.fullName) || 'Your Name',
      headerTextWidth
    ) as string[];
    for (const line of nameLines) {
      doc.text(line, marginX, headerY + 6);
      headerY += 7.5;
    }

    if (cleanText(data.personal.jobTitle)) {
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(11.5);
      doc.setTextColor(ar, ag, ab);
      doc.text(cleanText(data.personal.jobTitle), marginX, headerY + 2);
      headerY += 6;
    }

    const contactParts = getContactParts(data);
    if (contactParts.length > 0) {
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(muted[0], muted[1], muted[2]);
      const contactLines = doc.splitTextToSize(
        contactParts.join('  |  '),
        headerTextWidth
      ) as string[];
      for (const line of contactLines) {
        doc.text(line, marginX, headerY + 2);
        headerY += 4.2;
      }
    }

    if (hasPhoto && photoFormat) {
      try {
        doc.addImage(
          data.personal.photoDataUrl,
          photoFormat,
          pageWidth - marginX - photoSize,
          marginTop,
          photoSize,
          photoSize
        );
        headerY = Math.max(headerY, marginTop + photoSize + 2);
      } catch {
        // Ignore malformed uploaded images gracefully
      }
    }

    headerY += 2.5;
    doc.setDrawColor(ar, ag, ab);
    doc.setLineWidth(0.6);
    doc.line(marginX, headerY, pageWidth - marginX, headerY);

    const bodyStartY = headerY + 7;
    const leftW = Math.round(contentWidth * 0.64);
    const colGap = 8;
    const rightX = marginX + leftW + colGap;
    const rightW = contentWidth - leftW - colGap;

    // Vertical column divider on Page 1
    doc.setDrawColor(ruleColor[0], ruleColor[1], ruleColor[2]);
    doc.setLineWidth(0.25);
    doc.line(marginX + leftW + colGap / 2, bodyStartY - 2, marginX + leftW + colGap / 2, pageHeight - marginBottom);

    let leftY = bodyStartY;
    const ensureLeft = (needed: number) => {
      if (leftY + needed > pageHeight - marginBottom) {
        doc.addPage();
        leftY = marginTop;
      }
    };

    const drawLeftHeading = (title: string) => {
      ensureLeft(11);
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(ar, ag, ab);
      doc.text(title.toUpperCase(), marginX, leftY);
      leftY += 2;
      doc.setDrawColor(ruleColor[0], ruleColor[1], ruleColor[2]);
      doc.setLineWidth(0.25);
      doc.line(marginX, leftY, marginX + leftW, leftY);
      leftY += 4.8;
    };

    if (cleanText(data.personal.summary)) {
      drawLeftHeading('Profile');
      leftY = drawWrapped(
        data.personal.summary,
        marginX,
        leftY,
        leftW,
        bodySize,
        lineH,
        muted,
        'normal',
        ensureLeft,
        () => leftY,
        (v) => {
          leftY = v;
        }
      );
      leftY += sectionGap - 1;
    }

    if (data.experience.length > 0) {
      drawLeftHeading('Work Experience');
      for (const exp of data.experience) {
        ensureLeft(14);
        const dateRange = formatDateRange(exp.startDate, exp.endDate, exp.current);
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(bodySize + 0.5);
        doc.setTextColor(ink[0], ink[1], ink[2]);
        doc.text(cleanText(exp.role) || 'Role', marginX, leftY);

        if (dateRange) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(muted[0], muted[1], muted[2]);
          doc.text(dateRange, marginX + leftW, leftY, { align: 'right' });
        }
        leftY += 4.3;

        const orgMeta = [cleanText(exp.company), cleanText(exp.location)]
          .filter(Boolean)
          .join(' - ');
        if (orgMeta) {
          doc.setFont(baseFont, 'italic');
          doc.setFontSize(9.2);
          doc.setTextColor(ar, ag, ab);
          doc.text(orgMeta, marginX, leftY);
          leftY += 4.5;
        }

        const bullets = exp.highlights.map(cleanText).filter(Boolean);
        for (const bullet of bullets) {
          ensureLeft(lineH + 1);
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(bodySize - 0.3);
          doc.setTextColor(ink[0], ink[1], ink[2]);
          doc.text('-', marginX + 1.5, leftY);
          leftY = drawWrapped(
            bullet,
            marginX + 5,
            leftY,
            leftW - 5,
            bodySize - 0.3,
            lineH - 0.2,
            ink,
            'normal',
            ensureLeft,
            () => leftY,
            (v) => {
              leftY = v;
            }
          );
          leftY += 0.6;
        }
        leftY += 3;
      }
      leftY += 1.5;
    }

    if (data.projects.length > 0) {
      drawLeftHeading('Projects');
      for (const proj of data.projects) {
        ensureLeft(12);
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(bodySize + 0.2);
        doc.setTextColor(ink[0], ink[1], ink[2]);
        doc.text(cleanText(proj.name) || 'Project', marginX, leftY);
        if (cleanText(proj.date)) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(muted[0], muted[1], muted[2]);
          doc.text(cleanText(proj.date), marginX + leftW, leftY, { align: 'right' });
        }
        leftY += 4.2;

        const sub = [cleanText(proj.role), cleanText(proj.link)].filter(Boolean).join(' | ');
        if (sub) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8.6);
          doc.setTextColor(ar, ag, ab);
          doc.text(sub, marginX, leftY);
          leftY += 4.2;
        }

        if (cleanText(proj.description)) {
          leftY = drawWrapped(
            proj.description,
            marginX,
            leftY,
            leftW,
            bodySize - 0.3,
            lineH - 0.2,
            muted,
            'normal',
            ensureLeft,
            () => leftY,
            (v) => {
              leftY = v;
            }
          );
        }
        leftY += 3;
      }
    }

    // Right sidebar always starts on Page 1
    doc.setPage(1);
    let rightY = bodyStartY;

    const drawRightHeading = (title: string) => {
      if (rightY > pageHeight - marginBottom - 12) return false;
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(ar, ag, ab);
      doc.text(title.toUpperCase(), rightX, rightY);
      rightY += 2;
      doc.setDrawColor(ruleColor[0], ruleColor[1], ruleColor[2]);
      doc.setLineWidth(0.25);
      doc.line(rightX, rightY, rightX + rightW, rightY);
      rightY += 4.8;
      return true;
    };

    const validSkills = data.skills.filter((s) => cleanText(s.category) || cleanText(s.items));
    if (validSkills.length > 0 && drawRightHeading('Skills')) {
      for (const grp of validSkills) {
        if (rightY > pageHeight - marginBottom - 8) break;
        if (cleanText(grp.category)) {
          doc.setFont(baseFont, 'bold');
          doc.setFontSize(9);
          doc.setTextColor(ink[0], ink[1], ink[2]);
          const catLines = doc.splitTextToSize(cleanText(grp.category), rightW) as string[];
          for (const line of catLines) {
            doc.text(line, rightX, rightY);
            rightY += 4;
          }
        }
        if (cleanText(grp.items)) {
          rightY = drawWrapped(
            grp.items,
            rightX,
            rightY,
            rightW,
            8.7,
            4.1,
            muted,
            'normal'
          );
        }
        rightY += 2.5;
      }
      rightY += 3;
    }

    if (data.education.length > 0 && drawRightHeading('Education')) {
      for (const edu of data.education) {
        if (rightY > pageHeight - marginBottom - 12) break;
        rightY = drawWrapped(
          edu.degree || 'Degree',
          rightX,
          rightY,
          rightW,
          9.2,
          4.1,
          ink,
          'bold'
        );
        rightY = drawWrapped(
          edu.institution,
          rightX,
          rightY,
          rightW,
          8.7,
          4.0,
          muted,
          'normal'
        );
        const eduMeta = [
          formatDateRange(edu.startDate, edu.endDate),
          cleanText(edu.score),
        ]
          .filter(Boolean)
          .join(' | ');
        if (eduMeta) {
          rightY = drawWrapped(eduMeta, rightX, rightY, rightW, 8.3, 3.8, [ar, ag, ab], 'normal');
        }
        rightY += 3;
      }
      rightY += 2;
    }

    if (data.certifications.length > 0 && drawRightHeading('Certifications')) {
      for (const cert of data.certifications) {
        if (rightY > pageHeight - marginBottom - 10) break;
        rightY = drawWrapped(cert.title, rightX, rightY, rightW, 9, 4, ink, 'bold');
        const cMeta = [cleanText(cert.issuer), cleanText(cert.year)]
          .filter(Boolean)
          .join(' - ');
        if (cMeta) {
          rightY = drawWrapped(cMeta, rightX, rightY, rightW, 8.4, 3.8, muted, 'normal');
        }
        rightY += 2.5;
      }
      rightY += 2;
    }

    if (data.languages.length > 0 && drawRightHeading('Languages')) {
      for (const lang of data.languages) {
        if (rightY > pageHeight - marginBottom - 6) break;
        const label = [cleanText(lang.name), cleanText(lang.proficiency)]
          .filter(Boolean)
          .join(' - ');
        rightY = drawWrapped(label, rightX, rightY, rightW, 8.8, 4.1, muted, 'normal');
      }
    }
  } else {
    // --- CLASSIC EDITORIAL & EXECUTIVE MINIMAL (Single-Column Vector PDF) ---
    const isClassic = data.styling.template === 'classic';
    let y = marginTop;

    const ensureSpace = (needed: number) => {
      if (y + needed > pageHeight - marginBottom) {
        doc.addPage();
        y = marginTop;
      }
    };

    const drawSectionHeader = (title: string) => {
      ensureSpace(12);
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(isClassic ? 10.5 : 9.8);
      doc.setTextColor(ar, ag, ab);
      doc.text(title.toUpperCase(), marginX, y);
      y += 2;
      doc.setDrawColor(isClassic ? ar : ruleColor[0], isClassic ? ag : ruleColor[1], isClassic ? ab : ruleColor[2]);
      doc.setLineWidth(isClassic ? 0.45 : 0.3);
      doc.line(marginX, y, pageWidth - marginX, y);
      y += isCompact ? 4.8 : 5.5;
    };

    // Header
    const photoSize = 20;
    const contactParts = getContactParts(data);

    if (isClassic) {
      if (hasPhoto && photoFormat) {
        try {
          doc.addImage(
            data.personal.photoDataUrl,
            photoFormat,
            pageWidth / 2 - photoSize / 2,
            y,
            photoSize,
            photoSize
          );
          y += photoSize + 4;
        } catch {
          // Ignore malformed image
        }
      }

      doc.setFont(baseFont, 'bold');
      doc.setFontSize(isCompact ? 21 : 24);
      doc.setTextColor(ink[0], ink[1], ink[2]);
      doc.text(cleanText(data.personal.fullName) || 'Your Name', pageWidth / 2, y + 5, {
        align: 'center',
      });
      y += 8.5;

      if (cleanText(data.personal.jobTitle)) {
        doc.setFont(baseFont, 'italic');
        doc.setFontSize(11.5);
        doc.setTextColor(ar, ag, ab);
        doc.text(cleanText(data.personal.jobTitle), pageWidth / 2, y + 1, {
          align: 'center',
        });
        y += 5.5;
      }

      if (contactParts.length > 0) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(9);
        doc.setTextColor(muted[0], muted[1], muted[2]);
        const contactLines = doc.splitTextToSize(
          contactParts.join('  |  '),
          contentWidth
        ) as string[];
        for (const line of contactLines) {
          doc.text(line, pageWidth / 2, y + 1, { align: 'center' });
          y += 4.2;
        }
      }

      y += 2;
      doc.setDrawColor(ar, ag, ab);
      doc.setLineWidth(0.5);
      doc.line(marginX, y, pageWidth - marginX, y);
      y += sectionGap;
    } else {
      // Minimal Left-Aligned Header
      const textMaxW = hasPhoto ? contentWidth - photoSize - 6 : contentWidth;
      const startY = y;

      doc.setFont(baseFont, 'bold');
      doc.setFontSize(isCompact ? 20 : 22);
      doc.setTextColor(ink[0], ink[1], ink[2]);
      doc.text(cleanText(data.personal.fullName) || 'Your Name', marginX, y + 5.5);
      y += 8.5;

      if (cleanText(data.personal.jobTitle)) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(11);
        doc.setTextColor(ar, ag, ab);
        doc.text(cleanText(data.personal.jobTitle), marginX, y + 1);
        y += 5.2;
      }

      if (contactParts.length > 0) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(muted[0], muted[1], muted[2]);
        const contactLines = doc.splitTextToSize(
          contactParts.join('  /  '),
          textMaxW
        ) as string[];
        for (const line of contactLines) {
          doc.text(line, marginX, y + 1);
          y += 4.2;
        }
      }

      if (hasPhoto && photoFormat) {
        try {
          doc.addImage(
            data.personal.photoDataUrl,
            photoFormat,
            pageWidth - marginX - photoSize,
            startY,
            photoSize,
            photoSize
          );
          y = Math.max(y, startY + photoSize + 2);
        } catch {
          // Ignore malformed image
        }
      }

      y += sectionGap - 1;
    }

    // Summary
    if (cleanText(data.personal.summary)) {
      drawSectionHeader('Professional Summary');
      y = drawWrapped(
        data.personal.summary,
        marginX,
        y,
        contentWidth,
        bodySize,
        lineH,
        ink,
        'normal',
        ensureSpace,
        () => y,
        (v) => {
          y = v;
        }
      );
      y += sectionGap - 1;
    }

    // Experience
    if (data.experience.length > 0) {
      drawSectionHeader('Work Experience');
      for (const exp of data.experience) {
        ensureSpace(14);
        const dateRange = formatDateRange(exp.startDate, exp.endDate, exp.current);
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(bodySize + 0.5);
        doc.setTextColor(ink[0], ink[1], ink[2]);
        doc.text(cleanText(exp.role) || 'Role', marginX, y);

        if (dateRange) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(9);
          doc.setTextColor(muted[0], muted[1], muted[2]);
          doc.text(dateRange, pageWidth - marginX, y, { align: 'right' });
        }
        y += 4.4;

        const org = [cleanText(exp.company), cleanText(exp.location)]
          .filter(Boolean)
          .join(' - ');
        if (org) {
          doc.setFont(baseFont, isClassic ? 'italic' : 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(muted[0], muted[1], muted[2]);
          doc.text(org, marginX, y);
          y += 4.6;
        }

        const bullets = exp.highlights.map(cleanText).filter(Boolean);
        for (const bullet of bullets) {
          ensureSpace(lineH + 1);
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(bodySize);
          doc.setTextColor(ink[0], ink[1], ink[2]);
          doc.text('-', marginX + 2, y);
          y = drawWrapped(
            bullet,
            marginX + 6,
            y,
            contentWidth - 6,
            bodySize,
            lineH,
            ink,
            'normal',
            ensureSpace,
            () => y,
            (v) => {
              y = v;
            }
          );
          y += 0.5;
        }
        y += 3;
      }
      y += 2;
    }

    // Projects
    if (data.projects.length > 0) {
      drawSectionHeader('Projects');
      for (const proj of data.projects) {
        ensureSpace(12);
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(bodySize + 0.3);
        doc.setTextColor(ink[0], ink[1], ink[2]);
        const titleLine = [cleanText(proj.name), cleanText(proj.role)]
          .filter(Boolean)
          .join(' - ');
        doc.text(titleLine || 'Project', marginX, y);

        const rightMeta = [cleanText(proj.link), cleanText(proj.date)]
          .filter(Boolean)
          .join(' | ');
        if (rightMeta) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8.8);
          doc.setTextColor(muted[0], muted[1], muted[2]);
          doc.text(rightMeta, pageWidth - marginX, y, { align: 'right' });
        }
        y += 4.5;

        if (cleanText(proj.description)) {
          y = drawWrapped(
            proj.description,
            marginX,
            y,
            contentWidth,
            bodySize,
            lineH,
            ink,
            'normal',
            ensureSpace,
            () => y,
            (v) => {
              y = v;
            }
          );
        }
        y += 3;
      }
      y += 2;
    }

    // Education
    if (data.education.length > 0) {
      drawSectionHeader('Education');
      for (const edu of data.education) {
        ensureSpace(11);
        const dateRange = formatDateRange(edu.startDate, edu.endDate);
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(bodySize + 0.3);
        doc.setTextColor(ink[0], ink[1], ink[2]);
        doc.text(cleanText(edu.degree) || 'Degree', marginX, y);

        if (dateRange) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(9);
          doc.setTextColor(muted[0], muted[1], muted[2]);
          doc.text(dateRange, pageWidth - marginX, y, { align: 'right' });
        }
        y += 4.4;

        const inst = [
          cleanText(edu.institution),
          cleanText(edu.location),
          cleanText(edu.score),
        ]
          .filter(Boolean)
          .join('  |  ');
        if (inst) {
          y = drawWrapped(
            inst,
            marginX,
            y,
            contentWidth,
            9.3,
            4.3,
            muted,
            'normal',
            ensureSpace,
            () => y,
            (v) => {
              y = v;
            }
          );
        }
        y += 2.5;
      }
      y += 2;
    }

    // Skills
    const validSkills = data.skills.filter((s) => cleanText(s.category) || cleanText(s.items));
    if (validSkills.length > 0) {
      drawSectionHeader('Skills');
      for (const grp of validSkills) {
        ensureSpace(6);
        const prefix = cleanText(grp.category) ? `${cleanText(grp.category)}: ` : '';
        const items = cleanText(grp.items);
        if (prefix) {
          doc.setFont(baseFont, 'bold');
          doc.setFontSize(bodySize);
          doc.setTextColor(ink[0], ink[1], ink[2]);
          const prefixW = doc.getTextWidth(prefix);
          doc.text(prefix, marginX, y);
          doc.setFont(baseFont, 'normal');
          doc.setTextColor(muted[0], muted[1], muted[2]);
          const lines = doc.splitTextToSize(items, contentWidth - prefixW) as string[];
          if (lines.length > 0) {
            doc.text(lines[0], marginX + prefixW, y);
            y += lineH;
            for (let i = 1; i < lines.length; i++) {
              ensureSpace(lineH);
              doc.text(lines[i], marginX, y);
              y += lineH;
            }
          } else {
            y += lineH;
          }
        } else {
          y = drawWrapped(
            items,
            marginX,
            y,
            contentWidth,
            bodySize,
            lineH,
            muted,
            'normal',
            ensureSpace,
            () => y,
            (v) => {
              y = v;
            }
          );
        }
        y += 1;
      }
      y += sectionGap - 2;
    }

    // Certifications & Languages
    if (data.certifications.length > 0) {
      drawSectionHeader('Certifications');
      for (const cert of data.certifications) {
        ensureSpace(6);
        const label = [cleanText(cert.title), cleanText(cert.issuer)]
          .filter(Boolean)
          .join(' - ');
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(bodySize);
        doc.setTextColor(ink[0], ink[1], ink[2]);
        doc.text(label, marginX, y);
        if (cleanText(cert.year)) {
          doc.setTextColor(muted[0], muted[1], muted[2]);
          doc.text(cleanText(cert.year), pageWidth - marginX, y, { align: 'right' });
        }
        y += lineH + 0.5;
      }
      y += sectionGap - 2;
    }

    if (data.languages.length > 0) {
      drawSectionHeader('Languages');
      const langSummary = data.languages
        .map((l) =>
          [cleanText(l.name), cleanText(l.proficiency)].filter(Boolean).join(' (') +
          (cleanText(l.proficiency) ? ')' : '')
        )
        .filter(Boolean)
        .join('   |   ');
      y = drawWrapped(
        langSummary,
        marginX,
        y,
        contentWidth,
        bodySize,
        lineH,
        muted,
        'normal',
        ensureSpace,
        () => y,
        (v) => {
          y = v;
        }
      );
    }
  }

  const filename = getPdfFilename(data);
  doc.save(filename);
  return filename;
}
