function parsePosition(cell) {
  cell = String(cell ?? "");
  const aliases = {
    GK: "GK", G: "GK", TW: "GK", TOR: "GK", POR: "GK", P: "GK", K: "GK",
    CB: "CB", LB: "LB", RB: "RB", WB: "WB", LWB: "LWB", RWB: "RWB",
    DF: "DF", D: "DF", DEF: "DF", ABW: "DF", DIF: "DF", V: "DF",
    DM: "DM", CM: "CM", AM: "AM", LM: "LM", RM: "RM",
    MF: "MF", M: "MF", MED: "MF", MC: "CM", MD: "DM", ME: "LM",
    LW: "LW", RW: "RW", FW: "FW", F: "FW", A: "FW", ATT: "FW", DEL: "FW", ST: "ST", CF: "CF", S: "FW"
  };
  const codes = [...cell.matchAll(/\|([A-Z]{1,3})\]\]/g)].map(match => match[1]);
  const mapped = [...new Set(codes.map(code => aliases[code]).filter(Boolean))];
  if (mapped.length) return mapped.join("/");
  const plain = cell.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, "$2").toLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  const tokens = plain.toUpperCase().match(/\b(GK|G|TW|TOR|POR|P|K|CB|LB|RB|WB|LWB|RWB|DF|D|DEF|ABW|DIF|V|DM|CM|AM|LM|RM|MF|M|MED|MC|MD|ME|FW|F|A|ATT|DEL|ST|CF|S)\b/g) ?? [];
  const mappedTokens = [...new Set(tokens.map(code => aliases[code]).filter(Boolean))];
  if (mappedTokens.length) return mappedTokens.join("/");
  const categories = [];
  if (/goalkeeper|goal keeper|keeper|torwart|torh[uü]ter|portero|portiere|gardien|doelman|goleiro|kaleci|bramkarz|вратарь|воротар|brank[aá]r|kapus|portar|вратар|vratar|golman|τερματοφύλακας|m[aå]lvakt|m[aå]lmand/.test(plain)) categories.push("GK");
  if (/defender|defence|defense|abwehr|verteidiger|defensa|difensore|d[eé]fenseur|verdediger|defensor|defans|obro[nń]ca|защитник|захисник|obr[aá]nce|v[eé]d[oő]|funda[sș]|защитник|brani[cč]|odbramben|αμυντικ|f[oö]rsvarare|forsvar/.test(plain)) categories.push("DF");
  if (/midfielder|midfield|mittelfeld|centrocampista|centrocampo|milieu|middenvelder|meio.?campista|orta saha|pomocnik|полузащитник|півзахисник|z[aá]lo[zž]n[ií]k|k[oö]z[eé]pp[aá]ly[aá]s|mijloca[sș]|полузащитник|vezni|αμυντικ|mittf[aä]ltare|midtbane/.test(plain)) categories.push("MF");
  if (/forward|striker|st[uü]rmer|delantero|attaccante|attaquant|aanvaller|atacante|forvet|napastnik|нападающий|нападник|[uú]to[cč]n[ií]k|csat[aá]r|atacant|нападател|napada[cč]|napada[cč]|επιθετικ|anfallare|angriper/.test(plain)) categories.push("FW");
  return [...new Set(categories)].join("/");
}

function parseAge(cells) {
  for (const cell of cells) {
    const templates = [...cell.matchAll(/\{\{\s*(?:birth date and age2?|birth date)\s*\|([^{}]+)\}\}/gi)];
    for (const template of templates) {
      const args = template[1].split("|").map(value => value.trim());
      const dates = [];
      for (let index = 0; index <= args.length - 3; index++) {
        const year = Number(args[index]), month = Number(args[index + 1]), day = Number(args[index + 2]);
        if (year >= 1900 && year <= 2026 && month >= 1 && month <= 12 && day >= 1 && day <= 31) dates.push({ year, month, day });
      }
      const birth = dates.at(-1);
      if (birth) {
        let age = 2026 - birth.year;
        if (birth.month > 12 || (birth.month === 12 && birth.day > 29)) age--;
        if (age >= 15 && age <= 50) return age;
      }
    }
    const iso = cell.match(/\b((?:19|20)\d{2})-(\d{1,2})-(\d{1,2})\b/);
    if (iso) {
      let age = 2026 - Number(iso[1]);
      if (Number(iso[2]) > 12 || (Number(iso[2]) === 12 && Number(iso[3]) > 29)) age--;
      if (age >= 15 && age <= 50) return age;
    }
  }
  return null;
}

function stripTemplates(value) {
  let output = "", cursor = 0;
  while (cursor < value.length) {
    if (value.slice(cursor, cursor + 2) !== "{{") {
      output += value[cursor++];
      continue;
    }
    let depth = 0, end = cursor;
    for (; end < value.length - 1; end++) {
      const pair = value.slice(end, end + 2);
      if (pair === "{{") { depth++; end++; continue; }
      if (pair === "}}" ) { depth--; end++; if (depth === 0) break; }
    }
    if (depth !== 0) break;
    cursor = end + 1;
  }
  return output;
}

function parsePlayerName(cell) {
  const cleaned = String(cell ?? "")
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/'''?/g, "")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s*\([^)]*(?:vice[- ]?captain|captain|loan)[^)]*\)\s*/gi, " ");
  const sortName = cleaned.match(/\{\{\s*sortname\s*\|([^{}]+)\}\}/i);
  if (sortName) {
    const parts = sortName[1].split("|").map(part => part.trim()).filter(Boolean);
    if (parts.length) return parts.slice(0, 2).join(" ").replace(/\s+/g, " ").trim();
  }
  const links = [...cleaned.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)];
  const match = links.find(item => {
    const target = item[1].trim();
    const label = (item[2] ?? target).trim();
    return !/^(?:file|image|category|wikipedia):/i.test(target)
      && !/^(?:vice[- ]?captain|captain|loan|on loan)$/i.test(label);
  });
  if (match) return (match[2] ?? match[1]).replace(/\s+/g, " ").trim();
  const plainTemplate = cleaned.match(/\{\{\s*(?:nowrap|nobold|small|plainlist|player|footballer)\s*\|([^{}]+)\}\}/i);
  const value = plainTemplate ? plainTemplate[1] : stripTemplates(cleaned);
  return value
    .replace(/\{\{[^{}]*\}\}/g, " ")
    .replace(/\[\[|\]\]/g, " ")
    .replace(/\s+/g, " ").trim();
}
function cleanTableCell(value) {
  return value.replace(/^(?:style|class|rowspan|colspan|scope|data-[a-z0-9_-]+)\s*=\s*[^|]*\|\s*/i, "").trim();
}

function splitTableCells(value) {
  const cells = [];
  let start = 0, templates = 0, links = 0;
  for (let index = 0; index < value.length; index++) {
    const pair = value.slice(index, index + 2);
    if (pair === "{{") { templates++; index++; continue; }
    if (pair === "}}" && templates > 0) { templates--; index++; continue; }
    if (pair === "[[") { links++; index++; continue; }
    if (pair === "]]" && links > 0) { links--; index++; continue; }
    if (value[index] === "|" && templates === 0 && links === 0) {
      cells.push(value.slice(start, index).trim());
      if (value[index + 1] === "|") index++;
      start = index + 1;
    }
  }
  cells.push(value.slice(start).trim());
  return cells.filter(Boolean);
}

function tableRows(table) {
  const normalized = table.replace(/\s*\|-\s*/g, "\n|-\n");
  const chunks = normalized.split(/\n\|-[^\n]*\n/);
  const rows = [];
  let headers = [];
  for (const chunk of chunks) {
    const cells = [];
    for (const rawLine of chunk.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (line.startsWith("!")) {
        const header = line.slice(1).trim();
        headers = header.split(/\s*!!\s*/).map(cleanTableCell);
        continue;
      }
      if (!line.startsWith("|")) continue;
      const content = line.slice(1).trim();
      if (!content || content === "}") continue;
      cells.push(...splitTableCells(content).map(cleanTableCell));
    }
    if (cells.length) rows.push({ cells, headers: [...headers] });
  }
  return rows;
}
function parseTemplateSquad(wikitext) {
  const players = [];
  const templateNames = new Set(["football squad player", "football squad player2", "fb squad player", "squad player"]);
  let cursor = 0;
  while ((cursor = wikitext.indexOf("{{", cursor)) >= 0) {
    let depth = 0, end = cursor;
    for (; end < wikitext.length - 1; end++) {
      if (wikitext.slice(end, end + 2) === "{{") { depth++; end++; continue; }
      if (wikitext.slice(end, end + 2) === "}}") { depth--; end++; if (depth === 0) break; }
    }
    if (depth !== 0) break;
    const body = wikitext.slice(cursor + 2, end - 1);
    const split = body.indexOf("|");
    const templateName = (split < 0 ? body : body.slice(0, split)).trim().toLowerCase();
    if (templateNames.has(templateName)) {
      const args = split < 0 ? "" : body.slice(split + 1);
      const positionMatch = args.match(/(?:^|\|)\s*(?:pos|position)\s*=\s*([A-Z]{1,3})\b/i)
        ?? args.match(/(?:^|\|)\s*(GK|CB|LB|RB|WB|DM|CM|AM|LW|RW|CF|ST|DF|MF|FW)\s*(?:\||$)/i);
      const linkMatch = args.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
      if (positionMatch && linkMatch) {
        const name = (linkMatch[2] ?? linkMatch[1]).replace(/<[^>]+>/g, "").trim();
        const position = parsePosition(positionMatch[1]);
        if (name && position) players.push({ name, position, age: parseAge([args]) });
      }
    }
    cursor = end + 1;
  }
  return players;
}

function parseSquad(wikitext, isLikelyPlayerName = () => true) {
  const headings = [
    /^={2,3}\s*First[- ]team squad\s*={2,3}\s*$/im,
    /^={2,3}\s*First[- ]team\s*={2,3}\s*$/im,
    /^={2,3}\s*Current squad\s*={2,3}\s*$/im,
    /^={2,3}\s*Current team\s*={2,3}\s*$/im,
    /^={2}\s*Squad statistics\s*={2}\s*$/im,
    /^={2}\s*Squad\s*={2}\s*$/im,
    /^={2}\s*Players\s*={2}\s*$/im,
    /^={3}\s*Squad\s*={3}\s*$/im
  ];
  let section = "";
  for (const headingPattern of headings) {
    const match = headingPattern.exec(wikitext);
    if (!match) continue;
    const level = match[0].match(/^=+/)[0].length;
    const rest = wikitext.slice(match.index + match[0].length);
    const stopLevel = level === 3 ? 2 : level;
    const nextHeading = new RegExp("^={" + stopLevel + "}[^\\n]*?={" + stopLevel + "}\\s*$", "m").exec(rest);
    section = nextHeading ? rest.slice(0, nextHeading.index) : rest;
    break;
  }
  const tablePattern = /\{\|[\s\S]*?\n\|\}/g;
  const sectionTables = section ? [...section.matchAll(tablePattern)].map(match => match[0]) : [];
  const pageTables = [...wikitext.matchAll(tablePattern)].map(match => match[0]);
  const tables = sectionTables.length ? sectionTables : pageTables;
  const players = parseTemplateSquad(section || wikitext);
  const nameHeaders = /^(?:player|name|footballer|squad member|spieler|joueur|nom|jugador|nombre|giocatore|jogador|nome|spelare|spelers|naam|oyuncu)$/i;
  const positionHeaders = /^(?:pos\.?|position(?:\\(s\\))?|positions|posicion|posición|positione|posizione|posizione di gioco|puesto|ruolo|rolle|functie|função|funcao|mevki)$/i;
  for (const { cells, headers } of tables.flatMap(tableRows)) {
    if (cells.length < 2) continue;
    let positionIndex = headers.findIndex(header => positionHeaders.test(header.replace(/<[^>]+>/g, "").trim()));
    let nameIndex = headers.findIndex(header => nameHeaders.test(header.replace(/<[^>]+>/g, "").trim()));
    // Only accept roster tables whose column headings explicitly identify
    // both the player and position. Guessing from arbitrary season-page tables
    // can turn clubs, transfer destinations and staff roles into fake players.
    if (positionIndex < 0 || nameIndex < 0 || nameIndex === positionIndex) continue;
    const name = parsePlayerName(cells[nameIndex]);
    const position = parsePosition(cells[positionIndex]);
    if (!name || !position || name.length > 80) continue;
    players.push({ name, position, age: parseAge(cells) });
  }
  const seen = new Set();
  return players.filter(player => isLikelyPlayerName(player.name)).filter(player => {
    const key = player.name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export { parseSquad };
