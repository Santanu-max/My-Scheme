/* =========================================================
   RICH TEXT
   The scheme text in the dataset was converted from web pages
   and still contains leftovers: **bold**, <br>, &gt; &amp;,
   "> quotes", "- bullets", "# headings", [links](url), empty
   list items and flattened tables. This turns that text into
   clean, readable content.
========================================================= */

const INK = "#212b36";

/* ---------------------------------------------------------
   TEXT CLEANING
--------------------------------------------------------- */

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

const decodeEntities = (value) =>
  value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    const lower = code.toLowerCase();

    if (lower.startsWith("#x")) {
      return String.fromCodePoint(parseInt(lower.slice(2), 16));
    }

    if (lower.startsWith("#")) {
      return String.fromCodePoint(parseInt(lower.slice(1), 10));
    }

    return ENTITIES[lower] ?? match;
  });

const cleanRaw = (raw) => {
  let text = String(raw ?? "").replace(/\r\n?/g, "\n");

  // The data is sometimes encoded many times (&amp;amp;amp;...), so collapse
  // repeated "amp;" first and then decode until stable
  text = text.replace(/&(?:amp;)+/gi, "&amp;");

  for (let pass = 0; pass < 40; pass += 1) {
    const decoded = decodeEntities(text);
    if (decoded === text) break;
    text = decoded;
  }

  // "Courses:******" / "****Note" -> proper **bold** markers
  text = text
    .replace(/(\S)\*{3,}(?=[ \t]|$)/gm, "$1**")
    .replace(/(^|[ \t])\*{3,}(?=\S)/gm, "$1**");

  // <br> -> new line, list/paragraph tags -> new line, other known tags removed
  text = text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(?:li|p|div|tr)\b[^>]*>/gi, "\n")
    .replace(
      /<\/?(?:ul|ol|span|strong|b|em|i|u|table|thead|tbody|td|th|h[1-6]|a|font|sup|sub)\b[^>]*>/gi,
      " "
    );

  // Broken markdown links: keep a usable URL, otherwise just the label
  text = text.replace(/\[([^\]]*)\]\(([^)]*)\)/g, (match, label, target) => {
    const value = target.trim();
    if (/^(?:https?:\/\/|www\.)\S+$/i.test(value)) return match;
    const url = value.match(/(?:https?:\/\/|www\.)[^\s)]+/i);
    return url ? `[${label}](${url[0]})` : label;
  });

  // "...800/-2. Next point" -> next point on its own line
  text = text.replace(/(\/-)(?=\d{1,2}\.\s+\S)/g, "$1\n");

  // Markdown escapes such as \_ \* \( \)
  text = text.replace(/\\([*_[\]()#>`~\-.!|])/g, "$1");

  // "Applicant:Step 01:" and "Process:The" glued together
  text = text.replace(/([a-z)]):(?=[A-Z])/g, "$1: ");

  // "Step 01: ... Step 02: ..." becomes a numbered list
  if (/\bStep[\s-]*\d+\s*[:.]/i.test(text)) {
    text = text.replace(/\s*\bStep[\s-]*\d+\s*[:.]?\s*/gi, "\n1. ");
  }

  return text;
};

/* ---------------------------------------------------------
   INLINE: **bold**, [text](url), bare links
--------------------------------------------------------- */

const toHref = (value) => {
  const url = String(value || "").trim();
  if (/^https?:\/\//i.test(url)) return url;
  if (/^www\./i.test(url)) return `https://${url}`;
  return null;
};

const TOKEN =
  /(\[[^\]]+\]\((?:https?:\/\/|www\.)[^)\s]+\)|\*\*[^*]+?\*\*|__[^_]+?__|(?:https?:\/\/|www\.)[^\s<>"')\]]+)/gi;

const linkClass =
  "break-words font-medium text-green-700 underline decoration-green-200 underline-offset-2 hover:text-green-800";

function Inline({ text }) {
  const source = String(text || "").replace(/\*{3,}/g, "");

  return source.split(TOKEN).map((part, index) => {
    if (!part) return null;

    const md = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (md) {
      const href = toHref(md[2]);
      return href ? (
        <a key={index} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {md[1].replace(/\*+/g, "")}
        </a>
      ) : (
        <span key={index}>{md[1]}</span>
      );
    }

    if (/^(\*\*|__)/.test(part) && part.length > 4) {
      return (
        <strong key={index} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    const clean = part.replace(/[.,;:!?]+$/, "");
    const href = toHref(clean);
    if (href && clean === part.replace(/[.,;:!?]+$/, "") && /^(https?:\/\/|www\.)/i.test(part)) {
      return (
        <span key={index}>
          <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {clean}
          </a>
          {part.slice(clean.length)}
        </span>
      );
    }

    return <span key={index}>{part.replace(/\*+/g, "")}</span>;
  });
}

/* ---------------------------------------------------------
   FLATTENED TABLES
   "**Class****Rate**V₹750/-VI₹750/-"  ->  real table
--------------------------------------------------------- */

const tryFlattenedTable = (line) => {
  const head = line.match(/^((?:\*\*[^*]+?\*\*){2,})(.*)$/);
  if (!head) return null;

  const cells = [...head[1].matchAll(/\*\*([^*]+?)\*\*/g)].map((m) =>
    m[1].trim()
  );
  const tail = head[2].trim();

  // Real table headers are short words, not stray "** [" fragments
  if (!cells.every((cell) => /[A-Za-z]{2}/.test(cell))) return null;

  if (cells.length === 2 && tail) {
    const rowPattern = /([^₹]+?)\s*(₹\s?[\d,]+(?:\.\d+)?(?:\s?\/-)?)/g;
    const rows = [...tail.matchAll(rowPattern)].map((m) => [
      m[1].trim(),
      m[2].trim(),
    ]);

    const rebuilt = rows.map((r) => r.join("")).join("").replace(/\s+/g, "");

    if (rows.length && rebuilt === tail.replace(/\s+/g, "")) {
      return { type: "table", head: cells, rows };
    }
  }

  // Could not split it safely: header line, then the rest as text.
  const blocks = [{ type: "p", text: `**${cells.join(" | ")}**` }];
  if (tail) blocks.push({ type: "p", text: tail });
  return { type: "multi", blocks };
};

/* ---------------------------------------------------------
   BLOCK PARSER
--------------------------------------------------------- */

const ORDERED = /^\s*\d+[.)]\s+(.*)$/;
const BULLET = /^\s*[-*•–]\s+(.*)$/;
const HEADING = /^\s{0,3}#{1,6}\s+(.*)$/;
const RULE = /^\s*(?:[-_*]\s*){3,}$/;
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const EMPTY_ITEM = /^[\d\s.\-–:*]*$/;

const splitRow = (line) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());

function parseBlocks(raw) {
  const lines = cleanRaw(raw).split("\n");
  const blocks = [];
  let list = null;

  const closeList = () => {
    list = null;
  };

  const addItem = (type, text) => {
    if (EMPTY_ITEM.test(text)) return; // "2. 1" or "3. " leftovers

    if (!list || list.type !== type) {
      list = { type, items: [] };
      blocks.push(list);
    }
    list.items.push(text.trim());
  };

  for (let i = 0; i < lines.length; i += 1) {
    // quotes: "> text" -> "text"
    let line = lines[i].replace(/^\s*(?:>\s*)+/, "");

    if (!line.trim()) continue; // blank lines keep the current list open

    if (RULE.test(line) && !line.includes("|")) {
      closeList();
      continue;
    }

    // pipe table
    if (line.includes("|") && i + 1 < lines.length && TABLE_SEPARATOR.test(lines[i + 1])) {
      const head = splitRow(line);
      const rows = [];
      i += 2;
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      i -= 1;
      closeList();
      blocks.push({ type: "table", head, rows });
      continue;
    }

    const heading = line.match(HEADING);
    if (heading) {
      closeList();
      blocks.push({ type: "h", text: heading[1].replace(/\*+/g, "").trim() });
      continue;
    }

    const ordered = line.match(ORDERED);
    if (ordered) {
      addItem("ol", ordered[1]);
      continue;
    }

    const bullet = line.match(BULLET);
    if (bullet) {
      addItem("ul", bullet[1]);
      continue;
    }

    closeList();

    const flat = tryFlattenedTable(line.trim());
    if (flat?.type === "table") {
      blocks.push(flat);
    } else if (flat?.type === "multi") {
      blocks.push(...flat.blocks);
    } else if (!EMPTY_ITEM.test(line)) {
      blocks.push({ type: "p", text: line.trim() });
    }
  }

  return blocks;
}

/* ---------------------------------------------------------
   RENDER
--------------------------------------------------------- */

export default function RichText({ text }) {
  if (!text) return null;

  const blocks = parseBlocks(text);
  if (!blocks.length) return null;

  return (
    <div className="space-y-3 text-base leading-7" style={{ color: INK }}>
      {blocks.map((block, index) => {
        if (block.type === "ol") {
          return (
            <ol key={index} className="list-decimal space-y-2 pl-6">
              {block.items.map((item, i) => (
                <li key={i}>
                  <Inline text={item} />
                </li>
              ))}
            </ol>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-6">
              {block.items.map((item, i) => (
                <li key={i}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "h") {
          return (
            <h3 key={index} className="pt-2 text-lg font-semibold">
              {block.text}
            </h3>
          );
        }

        if (block.type === "table") {
          return (
            <div key={index} className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm sm:text-base">
                <thead>
                  <tr>
                    {block.head.map((cell, i) => (
                      <th key={i} className="border border-slate-200 bg-slate-50 px-4 py-2.5 font-semibold">
                        <Inline text={cell} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <td key={c} className="border border-slate-200 px-4 py-2.5">
                          <Inline text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p key={index}>
            <Inline text={block.text} />
          </p>
        );
      })}
    </div>
  );
}
