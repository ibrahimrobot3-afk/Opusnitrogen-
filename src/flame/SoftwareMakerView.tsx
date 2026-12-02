import { useMemo, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FilePlus2,
  FolderCode,
  Loader2,
  MessageSquare,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Wrench,
  Zap,
} from "lucide-react";
import type { FlameMode } from "./types";
import { copyText, downloadText } from "./utils";

interface SoftwareFile {
  path: string;
  language: string;
  content: string;
}

interface SoftwareStarter {
  id: string;
  name: string;
  stack: string;
  files: SoftwareFile[];
}

const STARTER_KITS: SoftwareStarter[] = [
  {
    id: "web-glass-app",
    name: "Liquid-Glass Telemetry App",
    stack: "Web App (HTML/CSS/JS)",
    files: [
      {
        path: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Opus Signal Lab</title>
</head>
<body>
  <main class="glass-shell">
    <h1>Opus Signal Generator</h1>
    <p class="sub">Zero-dependency real-time DSP canvas</p>
    <canvas id="scope" width="520" height="190"></canvas>
    <div class="controls">
      <label>Freq <input id="freq" type="range" min="1" max="12" step="0.5" value="3.5" /></label>
      <button id="toggle">Pause</button>
    </div>
  </main>
</body>
</html>`,
      },
      {
        path: "styles.css",
        language: "css",
        content: `* { box-sizing: border-box; font-family: system-ui, sans-serif; }
body {
  margin: 0; min-height: 100vh; display: grid; place-items: center;
  background: radial-gradient(circle at 20% 20%, #1d4ed8 0%, #090d1a 70%);
  color: #f8fafc;
}
.glass-shell {
  width: min(580px, 92vw); padding: 24px; border-radius: 24px;
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}
h1 { margin: 0 0 4px; font-size: 1.25rem; }
.sub { margin: 0 0 14px; font-size: 0.85rem; color: #94a3b8; }
canvas { width: 100%; border-radius: 14px; background: #040711; border: 1px solid rgba(255,255,255,0.1); }
.controls { margin-top: 12px; display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 0.85rem; }
button { background: #3b82f6; color: white; border: 0; border-radius: 999px; padding: 8px 16px; font-weight: 600; cursor: pointer; }`,
      },
      {
        path: "app.js",
        language: "javascript",
        content: `const canvas = document.getElementById("scope");
const ctx = canvas.getContext("2d");
const freqEl = document.getElementById("freq");
const toggleBtn = document.getElementById("toggle");

let running = true;
let phase = 0;

toggleBtn.addEventListener("click", () => {
  running = !running;
  toggleBtn.textContent = running ? "Pause" : "Resume";
});

function render() {
  if (running) phase += 0.06;
  const f = Number(freqEl.value || 3.5);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = 0; x < canvas.width; x++) {
    const y = canvas.height / 2 + Math.sin((x / canvas.width) * Math.PI * 2 * f + phase) * 58;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  requestAnimationFrame(render);
}
render();`,
      },
    ],
  },
  {
    id: "ts-engine",
    name: "TypeScript Cache + Tests",
    stack: "TypeScript / Node",
    files: [
      {
        path: "lruCache.ts",
        language: "typescript",
        content: `export class LruCache<K, V> {
  private map = new Map<K, V>();
  constructor(private readonly capacity: number) {
    if (capacity < 1) throw new Error("Capacity must be >= 1");
  }

  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined;
    const val = this.map.get(key)!;
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) {
      const oldest = this.map.keys().next().value as K;
      this.map.delete(oldest);
    }
    this.map.set(key, value);
  }

  size(): number {
    return this.map.size;
  }
}

const cache = new LruCache<string, number>(2);
cache.set("a", 1);
cache.set("b", 2);
cache.get("a");
cache.set("c", 3);
console.log("cache.get('b') =", cache.get("b"));
console.log("cache.get('a') =", cache.get("a"));
console.log("cache.size() =", cache.size());`,
      },
    ],
  },
  {
    id: "python-suite",
    name: "Python Pathfinder + Assert",
    stack: "Python 3",
    files: [
      {
        path: "dijkstra.py",
        language: "python",
        content: `import heapq

def shortest_paths(graph: dict[str, list[tuple[str, int]]], start: str) -> dict[str, int]:
    dist = {start: 0}
    pq = [(0, start)]
    while pq:
        d, node = heapq.heappop(pq)
        if d > dist.get(node, 10**9):
            continue
        for nxt, weight in graph.get(node, []):
            nd = d + weight
            if nd < dist.get(nxt, 10**9):
                dist[nxt] = nd
                heapq.heappush(pq, (nd, nxt))
    return dist

if __name__ == "__main__":
    g = {
        "A": [("B", 4), ("C", 2)],
        "B": [("D", 5)],
        "C": [("B", 1), ("D", 8)],
        "D": [],
    }
    res = shortest_paths(g, "A")
    assert res["D"] == 8, f"Expected 8, got {res['D']}"
    print("Verified shortest paths:", res)`,
      },
    ],
  },
];

function guessLanguage(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  if (ext === "ts" || ext === "tsx") return "typescript";
  if (ext === "js" || ext === "jsx") return "javascript";
  if (ext === "py") return "python";
  if (ext === "html") return "html";
  if (ext === "css") return "css";
  if (ext === "json") return "json";
  if (ext === "rs") return "rust";
  if (ext === "c" || ext === "h") return "c";
  if (ext === "cpp" || ext === "hpp") return "cpp";
  return ext || "text";
}

function parseGeneratedProjectFiles(rawText: string): SoftwareFile[] {
  const files: SoftwareFile[] = [];

  // 1. Check <opus_artifact> HTML wrapper
  const artMatch = rawText.match(/<(?:opus|flame)_artifact[^>]*title="([^"]*)"[^>]*>([\s\S]*?)<\/(?:opus|flame)_artifact>/i);
  if (artMatch) {
    files.push({
      path: `${artMatch[1].toLowerCase().replace(/[^a-z0-9]+/g, "-") || "app"}.html`,
      language: "html",
      content: artMatch[2].trim(),
    });
  }

  // 2. Parse fenced code blocks with `// filename:` or `# filename:` or info string
  const fenceRe = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  let idx = 1;
  while ((match = fenceRe.exec(rawText)) !== null) {
    const langTag = (match[1] || "txt").toLowerCase();
    let code = match[2].trim();
    if (!code) continue;

    let detectedPath = "";
    const firstLineEnd = code.indexOf("\n");
    const firstLine = firstLineEnd >= 0 ? code.slice(0, firstLineEnd) : code;
    const hdr = firstLine.match(/^(?:\/\/|#|<!--)\s*filename\s*:\s*([^\s>]+)/i);
    if (hdr) {
      detectedPath = hdr[1].trim();
      code = firstLineEnd >= 0 ? code.slice(firstLineEnd + 1).trim() : "";
    } else {
      const ext =
        langTag === "typescript" || langTag === "ts"
          ? "ts"
          : langTag === "javascript" || langTag === "js"
          ? "js"
          : langTag === "python" || langTag === "py"
          ? "py"
          : langTag || "txt";
      detectedPath = `module_${idx}.${ext}`;
      idx++;
    }

    if (detectedPath && !files.some((f) => f.path === detectedPath)) {
      files.push({
        path: detectedPath,
        language: guessLanguage(detectedPath),
        content: code,
      });
    }
  }

  return files;
}

interface SoftwareMakerViewProps {
  onSendToChat: (prompt: string, mode?: FlameMode) => void;
}

export function SoftwareMakerView({ onSendToChat }: SoftwareMakerViewProps) {
  const [starterId, setStarterId] = useState(STARTER_KITS[0].id);
  const [files, setFiles] = useState<SoftwareFile[]>(() => structuredClone(STARTER_KITS[0].files));
  const [activePath, setActivePath] = useState(STARTER_KITS[0].files[0].path);
  const [stack, setStack] = useState("Web App (HTML/CSS/JS)");
  const [includeTests, setIncludeTests] = useState(true);
  const [liquidGlass, setLiquidGlass] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [building, setBuilding] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [addingFile, setAddingFile] = useState(false);

  const [consoleOut, setConsoleOut] = useState<string>("Ready — Free Software Maker Studio (Gemini 4 Flash Free).");
  const [consoleError, setConsoleError] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile = useMemo(
    () => files.find((f) => f.path === activePath) ?? files[0] ?? null,
    [files, activePath]
  );

  const loadStarter = (kit: SoftwareStarter) => {
    const cloned = structuredClone(kit.files);
    setStarterId(kit.id);
    setStack(kit.stack);
    setFiles(cloned);
    setActivePath(cloned[0]?.path || "");
    setPreviewHtml(null);
    setConsoleError(false);
    setConsoleOut(`Loaded starter "${kit.name}".`);
  };

  const updateActiveContent = (nextContent: string) => {
    if (!activeFile) return;
    setFiles((prev) =>
      prev.map((f) => (f.path === activeFile.path ? { ...f, content: nextContent } : f))
    );
  };

  const handleAddFile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFileName.trim().replace(/^\/+/, "");
    if (!clean) return;
    if (files.some((f) => f.path === clean)) {
      setActivePath(clean);
      setAddingFile(false);
      setNewFileName("");
      return;
    }
    const created: SoftwareFile = {
      path: clean,
      language: guessLanguage(clean),
      content: "",
    };
    setFiles((prev) => [...prev, created]);
    setActivePath(clean);
    setAddingFile(false);
    setNewFileName("");
  };

  const handleDeleteFile = (path: string) => {
    if (files.length <= 1) return;
    const next = files.filter((f) => f.path !== path);
    setFiles(next);
    if (activePath === path) setActivePath(next[0].path);
  };

  const handleBuildWithAi = async (mode: "new" | "upgrade") => {
    const task = prompt.trim();
    if (!task && mode === "new") return;
    setBuilding(true);
    setConsoleError(false);
    setConsoleOut(
      mode === "upgrade"
        ? "Upgrading & hardening project with Free Gemini 4 Flash…"
        : `Building complete ${stack} project with Free Gemini 4 Flash…`
    );

    const existingBundle = files
      .map((f) => `\`\`\`${f.language}\n// filename: ${f.path}\n${f.content}\n\`\`\``)
      .join("\n\n");

    const composed =
      mode === "upgrade"
        ? `Upgrade, fix any bugs, and improve this project${task ? ` according to: ${task}` : ""}.\nReturn ALL updated files as markdown code blocks with \`// filename: <path>\` on the first line of each block. Zero placeholders.\n\nCurrent Project:\n${existingBundle}`
        : `Build a complete, zero-stub multi-file ${stack} software project for:\n${task}\n\nRequirements:\n- Output EVERY file as a separate markdown code block starting with \`// filename: <path>\` (or \`# filename: <path>\` for Python).\n${includeTests ? "- Include runnable unit tests or assertions.\n" : ""}${liquidGlass ? "- Use sleek Blue Liquid Glass aesthetics if producing UI/HTML/CSS.\n" : ""}- Complete runnable code with zero TODOs.`;

    try {
      const res = await fetch("/api/flame/chat-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction:
            "You are Opus Software Maker. Output complete multi-file production code with `// filename: path` headers inside fenced code blocks.",
          contents: [{ role: "user", parts: [{ text: composed }] }],
          tier: "code",
          effort: "high",
          mode: "code",
          webSearch: false,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        throw new Error(data.error || `Build request failed (${res.status})`);
      }

      const parsed = parseGeneratedProjectFiles(data.text);
      if (parsed.length === 0) {
        setFiles([{ path: "solution.md", language: "markdown", content: data.text }]);
        setActivePath("solution.md");
        setConsoleOut("Generated response saved to solution.md (100% Free).");
      } else {
        setFiles(parsed);
        setActivePath(parsed[0].path);
        setPreviewHtml(null);
        setConsoleOut(
          `Built ${parsed.length} file(s): ${parsed.map((p) => p.path).join(", ")} — ready to preview or run.`
        );
      }
      setPrompt("");
    } catch (err) {
      setConsoleError(true);
      setConsoleOut(err instanceof Error ? err.message : "Could not generate software.");
    } finally {
      setBuilding(false);
    }
  };

  const handleCheckSyntax = async () => {
    if (!activeFile) return;
    setConsoleError(false);
    setConsoleOut(`Checking syntax for ${activeFile.path}…`);
    try {
      const loader = activeFile.path.endsWith(".tsx")
        ? "tsx"
        : activeFile.path.endsWith(".jsx")
        ? "jsx"
        : activeFile.path.endsWith(".ts")
        ? "ts"
        : activeFile.path.endsWith(".css")
        ? "css"
        : "js";
      const res = await fetch("/api/opus/check-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: activeFile.content, loader }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        valid?: boolean;
        errors?: Array<{ line?: number; text?: string }>;
        error?: string;
      };
      if (json.valid) {
        setConsoleOut(`Syntax OK (${activeFile.path}) — 0 errors.`);
      } else {
        setConsoleError(true);
        const msg = json.errors?.map((e) => `Line ${e.line || "?"}: ${e.text}`).join("\n") || json.error || "Syntax check failed.";
        setConsoleOut(msg);
      }
    } catch (err) {
      setConsoleError(true);
      setConsoleOut(err instanceof Error ? err.message : "Syntax check failed.");
    }
  };

  const handleRunPython = async () => {
    const pyFile = files.find((f) => f.language === "python") ?? activeFile;
    if (!pyFile) return;
    setConsoleError(false);
    setConsoleOut(`Running ${pyFile.path} in Python sandbox…`);
    try {
      const res = await fetch("/api/opus/run-python", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: pyFile.content }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        stdout?: string;
        stderr?: string;
        exitCode?: number;
        error?: string;
      };
      const out = [json.stdout, json.stderr].filter(Boolean).join("\n").trim();
      setConsoleError(Boolean(json.error || (json.exitCode && json.exitCode !== 0)));
      setConsoleOut(out || json.error || `Exited with status ${json.exitCode ?? 0}`);
    } catch (err) {
      setConsoleError(true);
      setConsoleOut(err instanceof Error ? err.message : "Python run failed.");
    }
  };

  const handleRunJsSandbox = async () => {
    const target = files.find((f) => f.language === "javascript" || f.language === "typescript") ?? activeFile;
    if (!target) return;
    setConsoleError(false);
    try {
      const res = await fetch("/api/opus/check-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: target.content,
          loader: target.path.endsWith(".ts") ? "ts" : "js",
        }),
      });
      const compiled = (await res.json().catch(() => ({}))) as {
        valid?: boolean;
        js?: string;
        errors?: Array<{ text?: string }>;
      };
      if (!compiled.valid) {
        setConsoleError(true);
        setConsoleOut(compiled.errors?.map((e) => e.text).join("\n") || "Compilation failed.");
        return;
      }

      const jsSource = (compiled.js || target.content).replace(/export\s+/g, "");
      const logs: string[] = [];
      const workerCode = `
        const out = [];
        const fmt = (v) => typeof v === 'string' ? v : JSON.stringify(v);
        console.log = (...a) => out.push(a.map(fmt).join(' '));
        console.error = (...a) => out.push('ERR: ' + a.map(fmt).join(' '));
        try {
          ${jsSource}
          self.postMessage({ ok: true, out });
        } catch (err) {
          self.postMessage({ ok: false, error: err && err.message ? err.message : String(err), out });
        }
      `;
      const blobUrl = URL.createObjectURL(new Blob([workerCode], { type: "application/javascript" }));
      const worker = new Worker(blobUrl);
      const timer = setTimeout(() => {
        worker.terminate();
        URL.revokeObjectURL(blobUrl);
        setConsoleError(true);
        setConsoleOut("Execution timed out after 3 seconds.");
      }, 3000);
      worker.onmessage = (ev: MessageEvent<{ ok: boolean; out: string[]; error?: string }>) => {
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(blobUrl);
        const text = [...logs, ...(ev.data.out || [])].join("\n");
        if (!ev.data.ok) {
          setConsoleError(true);
          setConsoleOut(`${text ? text + "\n" : ""}Runtime Error: ${ev.data.error}`);
        } else {
          setConsoleOut(text || "Executed cleanly (no console output).");
        }
      };
    } catch (err) {
      setConsoleError(true);
      setConsoleOut(err instanceof Error ? err.message : "Sandbox execution failed.");
    }
  };

  const handleLaunchPreview = () => {
    const htmlFile = files.find((f) => f.language === "html");
    const cssFiles = files.filter((f) => f.language === "css").map((f) => f.content).join("\n");
    const jsFiles = files
      .filter((f) => f.language === "javascript")
      .map((f) => f.content)
      .join("\n");

    const baseHtml =
      htmlFile?.content ||
      `<!DOCTYPE html><html><head><meta charset="UTF-8"/></head><body><div id="app" style="padding:24px;font-family:sans-serif">Preview Ready</div></body></html>`;

    const withCss = cssFiles
      ? baseHtml.includes("</head>")
        ? baseHtml.replace("</head>", `<style>${cssFiles}</style></head>`)
        : `<style>${cssFiles}</style>${baseHtml}`
      : baseHtml;

    const full = jsFiles
      ? withCss.includes("</body>")
        ? withCss.replace("</body>", `<script>${jsFiles}<\/script></body>`)
        : `${withCss}<script>${jsFiles}<\/script>`
      : withCss;

    setPreviewHtml(full);
    setConsoleError(false);
    setConsoleOut("Rendered multi-file Web App inside live sandbox preview.");
  };

  return (
    <div className="mx-auto w-full max-w-[1160px] flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 text-(--ink)">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flame-prose text-2xl sm:text-3xl font-semibold tracking-tight">
            Software Maker Studio
          </h1>
          <p className="mt-1 text-sm text-(--muted)">
            Build multi-file apps, TypeScript engines, APIs, and Python tools — check syntax, run sandboxes, and preview live 100% free.
          </p>
        </div>

        <span className="opus-chip-pop inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
          <Zap className="h-3.5 w-3.5" />
          100% Free Tier Studio
        </span>
      </div>

      {/* Generator & Options Bar */}
      <div className="flame-glass rounded-[22px] p-4 space-y-3">
        <div className="opus-menu-stagger flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {STARTER_KITS.map((kit) => (
              <button
                key={kit.id}
                type="button"
                onClick={() => loadStarter(kit)}
                className={`opus-press rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                  starterId === kit.id
                    ? "bg-(--accent) text-(--accent-ink)"
                    : "border border-(--hairline) bg-(--surface) text-(--muted) hover:text-(--ink)"
                }`}
              >
                {kit.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={stack}
              onChange={(e) => setStack(e.target.value)}
              aria-label="Target tech stack"
              className="rounded-xl border border-(--hairline) bg-(--surface) px-2.5 py-1 text-xs font-medium outline-none"
            >
              <option value="Web App (HTML/CSS/JS)">Web App (HTML/CSS/JS)</option>
              <option value="TypeScript / Node">TypeScript / Node</option>
              <option value="React + Tailwind">React + Tailwind</option>
              <option value="Python 3 + Tests">Python 3 + Tests</option>
              <option value="Embedded C / Rust">Embedded C / Rust</option>
            </select>

            <button
              type="button"
              onClick={() => setIncludeTests((v) => !v)}
              className={`opus-press inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium ${
                includeTests
                  ? "bg-(--accent)/15 text-(--accent)"
                  : "border border-(--hairline) bg-(--surface) text-(--muted)"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Unit Tests</span>
            </button>

            <button
              type="button"
              onClick={() => setLiquidGlass((v) => !v)}
              className={`opus-press inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-medium ${
                liquidGlass
                  ? "bg-(--accent)/15 text-(--accent)"
                  : "border border-(--hairline) bg-(--surface) text-(--muted)"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Liquid Glass</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && prompt.trim()) {
                e.preventDefault();
                void handleBuildWithAi("new");
              }
            }}
            placeholder="Describe any app, API, algorithm, or game to build completely from scratch…"
            className="min-w-0 flex-1 rounded-xl border border-(--hairline) bg-(--surface) px-3.5 py-2 text-xs outline-none focus:border-(--accent)"
          />
          <button
            type="button"
            disabled={building || !prompt.trim()}
            onClick={() => void handleBuildWithAi("new")}
            className="flame-send opus-press inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-45"
          >
            {building ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Code2 className="h-3.5 w-3.5" />}
            <span>{building ? "Building…" : "Build Software Free"}</span>
          </button>
          <button
            type="button"
            disabled={building}
            onClick={() => void handleBuildWithAi("upgrade")}
            className="opus-press inline-flex items-center justify-center gap-1.5 rounded-xl border border-(--hairline) bg-(--surface) px-3.5 py-2 text-xs font-semibold hover:bg-(--field) whitespace-nowrap shrink-0 disabled:opacity-45"
          >
            <Wrench className="h-3.5 w-3.5 text-(--accent)" />
            <span>AI Upgrade &amp; Debug</span>
          </button>
        </div>
      </div>

      {/* IDE Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* File Explorer */}
        <div className="lg:col-span-3 flame-glass rounded-[22px] p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-(--muted)">
              <FolderCode className="h-3.5 w-3.5 text-(--accent)" />
              Project Files ({files.length})
            </span>
            <button
              type="button"
              onClick={() => setAddingFile((a) => !a)}
              title="Add file"
              className="opus-press grid h-7 w-7 place-items-center rounded-lg bg-(--field) hover:text-(--accent)"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {addingFile && (
            <form onSubmit={handleAddFile} className="opus-menu-down flex gap-1.5">
              <input
                autoFocus
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="src/utils.ts"
                className="min-w-0 flex-1 rounded-lg border border-(--hairline) bg-(--surface) px-2.5 py-1 text-xs font-mono outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-(--accent) px-2.5 py-1 text-xs font-semibold text-(--accent-ink)"
              >
                Add
              </button>
            </form>
          )}

          <div className="opus-menu-stagger space-y-1 flex-1 overflow-y-auto max-h-[300px] lg:max-h-[420px]">
            {files.map((f) => {
              const active = f.path === activeFile?.path;
              return (
                <div
                  key={f.path}
                  className={`group flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-1.5 text-xs ${
                    active ? "bg-(--field-active) font-semibold" : "hover:bg-(--field)"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActivePath(f.path)}
                    className="min-w-0 flex-1 truncate text-left font-mono"
                  >
                    {f.path}
                  </button>
                  {files.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(f.path)}
                      aria-label={`Delete ${f.path}`}
                      className="opacity-60 sm:opacity-0 sm:group-hover:opacity-100 p-0.5 hover:text-rose-500"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              onSendToChat(
                `Review, optimize, and expand this software project:\n\n${files
                  .map((f) => `\`\`\`${f.language}\n// filename: ${f.path}\n${f.content}\n\`\`\``)
                  .join("\n\n")}`,
                "code"
              )
            }
            className="opus-press mt-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-(--hairline) bg-(--surface) py-2 px-3 text-xs font-semibold hover:bg-(--field)"
          >
            <MessageSquare className="h-3.5 w-3.5 text-(--accent)" />
            <span>Open Full Project in Chat</span>
          </button>
        </div>

        {/* Code Editor + Output */}
        <div className="lg:col-span-9 flex flex-col gap-3">
          <div className="opus-code-glass overflow-hidden rounded-[22px]">
            {/* Editor Toolbar */}
            <div className="opus-code-header-glass flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
              <span className="flame-mono text-xs font-semibold text-white">
                {activeFile?.path || "untitled"}
              </span>

              <div className="opus-action-bar flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCheckSyntax()}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 whitespace-nowrap"
                >
                  <ShieldCheck className="h-3 w-3 text-emerald-300" />
                  <span>Check Syntax</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleRunJsSandbox()}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 whitespace-nowrap"
                >
                  <Play className="h-3 w-3 text-sky-300" />
                  <span>Run JS/TS</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleRunPython()}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 whitespace-nowrap"
                >
                  <Terminal className="h-3 w-3 text-amber-300" />
                  <span>Run Python</span>
                </button>
                <button
                  type="button"
                  onClick={handleLaunchPreview}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-500/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  <Eye className="h-3 w-3" />
                  <span>{previewHtml ? "Refresh Preview" : "Live Preview"}</span>
                </button>
                {activeFile && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        void copyText(activeFile.content).then((ok) => {
                          if (!ok) return;
                          setCopiedPath(activeFile.path);
                          setTimeout(() => setCopiedPath(null), 1200);
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] text-white hover:bg-white/20"
                    >
                      {copiedPath === activeFile.path ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadText(activeFile.path.split("/").pop() || "file.txt", activeFile.content)}
                      aria-label="Download file"
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] text-white hover:bg-white/20"
                    >
                      <Download className="h-3 w-3" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Editable Code Surface */}
            {activeFile && (
              <textarea
                value={activeFile.content}
                onChange={(e) => updateActiveContent(e.target.value)}
                spellCheck={false}
                className="flame-mono h-[280px] sm:h-[320px] w-full resize-y border-0 bg-transparent p-4 text-xs leading-relaxed text-[#e8edf7] outline-none"
              />
            )}

            {/* Console Output */}
            <div className="opus-code-footer-glass px-4 py-2.5">
              <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-[#9ba7bd]">
                <span>Sandbox Console</span>
                {previewHtml && (
                  <button
                    type="button"
                    onClick={() => setPreviewHtml(null)}
                    className="text-sky-300 hover:underline"
                  >
                    Hide Preview
                  </button>
                )}
              </div>
              <pre
                className={`flame-mono whitespace-pre-wrap text-xs ${
                  consoleError ? "text-rose-300" : "text-emerald-200"
                }`}
              >
                {consoleOut}
              </pre>
            </div>
          </div>

          {previewHtml && (
            <div className="opus-menu-up overflow-hidden rounded-[22px] border border-(--hairline) bg-(--surface) shadow-lg">
              <div className="flex items-center justify-between border-b border-(--hairline) px-4 py-2 text-xs font-semibold">
                <span>Live Sandboxed Preview</span>
                <button
                  type="button"
                  onClick={() => setPreviewHtml(null)}
                  className="text-(--muted) hover:text-(--ink)"
                >
                  Close
                </button>
              </div>
              <iframe
                title="Software Maker Live Preview"
                sandbox="allow-scripts allow-forms allow-modals"
                srcDoc={previewHtml}
                className="h-[340px] w-full border-0 bg-white"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
