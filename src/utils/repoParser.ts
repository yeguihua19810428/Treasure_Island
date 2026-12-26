import type { GradeId, UnitData, VocabEntry } from '../types';

function inferGrade(label: string): GradeId {
  if (/九|9|grade\s*9/i.test(label)) return '9A';
  if (/八下|八年级下|8b|grade\s*8\s*b/i.test(label)) return '8B';
  if (/八|8|grade\s*8/i.test(label)) return '8A';
  if (/七下|七年级下|7b|grade\s*7\s*b/i.test(label)) return '7B';
  return '7A';
}

function continentForGrade(gradeId: GradeId): string {
  switch (gradeId) {
    case '7B':
      return 'sakura-town';
    case '8A':
      return 'golden-ruins';
    case '8B':
      return 'moonlight-ruins';
    case '9A':
      return 'cloud-citadel';
    default:
      return 'candy-forest';
  }
}

function gradeLabelForId(gradeId: GradeId): string {
  switch (gradeId) {
    case '7B':
      return '七年级下册';
    case '8A':
      return '八年级上册';
    case '8B':
      return '八年级下册';
    case '9A':
      return '九年级上册';
    default:
      return '七年级上册';
  }
}

function cleanCell(v: unknown): string {
  return String(v ?? '').trim();
}

/** RFC-4180 compliant single-line CSV/TSV splitter handling quotes and escaped "" */
function splitDelimitedLine(line: string, sep: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === sep && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function isHeaderWord(word: string, meaning: string): boolean {
  const w = word.toLowerCase();
  if (/^(word|english|english word|term|vocab|vocabulary|单词|英文|词汇)$/.test(w)) return true;
  if (/^(meaning|chinese|translation|def|definition|中文|中文释义|释义|翻译)$/.test(meaning.trim())) return true;
  return false;
}

function dedupeWords(words: VocabEntry[]): VocabEntry[] {
  const seen = new Set<string>();
  const out: VocabEntry[] = [];
  for (const w of words) {
    const key = w.word.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(w);
    }
  }
  return out;
}

function normalizeEntry(
  raw: Record<string, unknown>,
  unitId: string,
  gradeId: GradeId,
  index: number
): VocabEntry | null {
  const word = cleanCell(raw.word ?? raw.term ?? raw.english ?? raw.en ?? raw['单词'] ?? raw['英文']);
  const meaning = cleanCell(
    raw.meaning ??
      raw.translation ??
      raw.chinese ??
      raw.zh ??
      raw.def ??
      raw['释义'] ??
      raw['中文'] ??
      raw['中文释义']
  );
  if (!word || !meaning || !/[A-Za-z]/.test(word)) return null;
  if (isHeaderWord(word, meaning)) return null;

  const phonetic = cleanCell(raw.phonetic ?? raw.ipa ?? raw['音标']) || '';
  const pos = cleanCell(raw.pos ?? raw.partOfSpeech ?? raw['词性']) || '';
  const exampleEn =
    cleanCell(raw.exampleEn ?? raw.example ?? raw.sentence ?? raw['例句']) ||
    `Try using "${word}" in a short sentence today.`;
  const exampleZh =
    cleanCell(raw.exampleZh ?? raw.sentenceZh ?? raw['例句翻译']) ||
    `试着用 “${word}”（${meaning}）造一个短句。`;

  return {
    id: `${unitId}-gh-${index + 1}`,
    word,
    phonetic,
    pos,
    meaning,
    exampleEn,
    exampleZh,
    unitId,
    gradeId,
  };
}

export function isMeaningConflicting(a: VocabEntry, b: VocabEntry): boolean {
  if (a.word.toLowerCase() === b.word.toLowerCase()) return true;
  if (a.meaning.trim() === b.meaning.trim()) return true;
  const splitMeanings = (m: string) =>
    m
      .split(/[；;,，、/]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  const setA = new Set(splitMeanings(a.meaning));
  return splitMeanings(b.meaning).some((tok) => setA.has(tok));
}

export function parseTextbookContent(filePath: string, rawContent: string): UnitData[] {
  const content = rawContent.replace(/^\uFEFF/, '');
  const lower = filePath.toLowerCase();
  const baseName = (filePath.split('/').pop() || 'custom').replace(/\.[^.]+$/, '');
  const inferredGrade = inferGrade(filePath);
  const safeSlug = baseName.replace(/[^A-Za-z0-9\u4e00-\u9fa5_-]/g, '-').slice(0, 32) || 'unit';

  if (lower.endsWith('.json')) {
    try {
      const parsed = JSON.parse(content) as unknown;
      if (Array.isArray(parsed)) {
        const unitId = `gh-${safeSlug}`;
        const words = dedupeWords(
          parsed
            .map((item, idx) =>
              item && typeof item === 'object'
                ? normalizeEntry(item as Record<string, unknown>, unitId, inferredGrade, idx)
                : null
            )
            .filter((x): x is VocabEntry => x !== null)
        );
        if (words.length === 0) return [];
        return [
          {
            id: unitId,
            continentId: continentForGrade(inferredGrade),
            gradeId: inferredGrade,
            gradeLabel: gradeLabelForId(inferredGrade),
            code: '仓库词表',
            title: baseName,
            topicZh: `来自 ${filePath}`,
            words,
            previewSentences: words.slice(0, 3).map((w) => ({ en: w.exampleEn, zh: w.exampleZh })),
            source: 'github',
          },
        ];
      }
      if (parsed && typeof parsed === 'object') {
        const obj = parsed as { units?: unknown[]; words?: unknown[]; vocab?: unknown[] };
        if (Array.isArray(obj.units)) {
          const result: UnitData[] = [];
          obj.units.forEach((rawUnit, uIdx) => {
            if (!rawUnit || typeof rawUnit !== 'object') return;
            const u = rawUnit as Record<string, unknown>;
            const title = cleanCell(u.title ?? u.name ?? `Unit ${uIdx + 1}`);
            const gradeId = inferGrade(cleanCell(u.grade ?? filePath));
            const unitId = `gh-${safeSlug}-${uIdx + 1}`;
            const rawWords = Array.isArray(u.words) ? u.words : Array.isArray(u.vocab) ? u.vocab : [];
            const words = dedupeWords(
              rawWords
                .map((w, idx) =>
                  w && typeof w === 'object'
                    ? normalizeEntry(w as Record<string, unknown>, unitId, gradeId, idx)
                    : null
                )
                .filter((x): x is VocabEntry => x !== null)
            );
            if (words.length === 0) return;
            result.push({
              id: unitId,
              continentId: continentForGrade(gradeId),
              gradeId,
              gradeLabel: gradeLabelForId(gradeId),
              code: cleanCell(u.code) || `Unit ${uIdx + 1}`,
              title,
              topicZh: cleanCell(u.topicZh ?? u.topic) || `来自 ${filePath}`,
              words,
              previewSentences: words.slice(0, 3).map((w) => ({ en: w.exampleEn, zh: w.exampleZh })),
              source: 'github',
            });
          });
          return result;
        }
        if (Array.isArray(obj.words)) {
          return parseTextbookContent(filePath, JSON.stringify(obj.words));
        }
        if (Array.isArray(obj.vocab)) {
          return parseTextbookContent(filePath, JSON.stringify(obj.vocab));
        }
      }
    } catch {
      return [];
    }
  }

  if (lower.endsWith('.csv') || lower.endsWith('.tsv')) {
    const sep = lower.endsWith('.tsv') ? '\t' : ',';
    const lines = content
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return [];
    const headers = splitDelimitedLine(lines[0], sep).map((h) => cleanCell(h).toLowerCase());
    const looksLikeHeader = headers.some((h) =>
      /^(word|english|term|meaning|translation|chinese|zh|en|单词|释义|中文|例句)$/.test(h)
    );
    const startIdx = looksLikeHeader ? 1 : 0;
    const unitId = `gh-${safeSlug}`;
    const words: VocabEntry[] = [];
    for (let i = startIdx; i < lines.length; i++) {
      const cells = splitDelimitedLine(lines[i], sep);
      const row: Record<string, unknown> = {};
      if (looksLikeHeader) {
        headers.forEach((h, idx) => {
          row[h] = cells[idx] ?? '';
        });
      }
      if (!row.word && cells[0]) row.word = cells[0];
      if (!row.meaning && cells[1]) row.meaning = cells[1];
      const entry = normalizeEntry(row, unitId, inferredGrade, i);
      if (entry) words.push(entry);
    }
    const deduped = dedupeWords(words);
    if (deduped.length === 0) return [];
    return [
      {
        id: unitId,
        continentId: continentForGrade(inferredGrade),
        gradeId: inferredGrade,
        gradeLabel: gradeLabelForId(inferredGrade),
        code: '仓库词表',
        title: baseName,
        topicZh: `来自 ${filePath}`,
        words: deduped,
        previewSentences: deduped.slice(0, 3).map((w) => ({ en: w.exampleEn, zh: w.exampleZh })),
        source: 'github',
      },
    ];
  }

  // Markdown / TXT line parser supporting "## Unit X" sections and "word - 中文" / table rows
  const lines = content.split(/\r?\n/);
  const sections: Array<{ title: string; words: VocabEntry[] }> = [];
  let current = { title: baseName, words: [] as VocabEntry[] };
  sections.push(current);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const heading = line.match(/^#{1,3}\s+(.+)$/);
    if (heading) {
      current = { title: heading[1].trim(), words: [] };
      sections.push(current);
      continue;
    }
    if (line.startsWith('|') && line.endsWith('|') && !/^[|\s:-]+$/.test(line)) {
      const cols = line
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      if (cols.length >= 2 && /[A-Za-z]/.test(cols[0]) && /[\u4e00-\u9fa5]/.test(cols[1])) {
        const unitId = `gh-${safeSlug}-${sections.length}`;
        const entry = normalizeEntry(
          { word: cols[0], meaning: cols[1], exampleEn: cols[2] || '' },
          unitId,
          inferredGrade,
          current.words.length
        );
        if (entry) current.words.push(entry);
      }
      continue;
    }
    const kv = line.match(
      /^[-*\d.]*\s*([A-Za-z][A-Za-z\s'-]{0,30})\s*(?:[-–—:：\t]|\/[^/]+\/)\s*([\u4e00-\u9fa5].{0,40})$/
    );
    if (kv) {
      const unitId = `gh-${safeSlug}-${sections.length}`;
      const entry = normalizeEntry(
        { word: kv[1], meaning: kv[2] },
        unitId,
        inferredGrade,
        current.words.length
      );
      if (entry) current.words.push(entry);
    }
  }

  return sections
    .map((s) => ({ ...s, words: dedupeWords(s.words) }))
    .filter((s) => s.words.length > 0)
    .map((s, idx) => ({
      id: `gh-${safeSlug}-${idx + 1}`,
      continentId: continentForGrade(inferredGrade),
      gradeId: inferredGrade,
      gradeLabel: gradeLabelForId(inferredGrade),
      code: '仓库同步',
      title: s.title,
      topicZh: `来自 ${filePath}`,
      words: s.words,
      previewSentences: s.words.slice(0, 3).map((w) => ({ en: w.exampleEn, zh: w.exampleZh })),
      source: 'github' as const,
    }));
}
