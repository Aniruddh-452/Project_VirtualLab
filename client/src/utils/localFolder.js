// client/src/utils/localFolder.js
// Real VS Code-style Local Folder access using the File System Access API
// (Chrome / Edge / Brave / Opera) with a graceful fallback for other browsers.

const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "build", "__pycache__",
  ".next", ".venv", "venv", ".idea", ".vscode", "target", "out"
]);

const SKIP_EXTS = new Set([
  "png", "jpg", "jpeg", "gif", "webp", "svg", "ico", "bmp",
  "pdf", "zip", "tar", "gz", "rar", "7z", "exe", "dll", "so",
  "class", "jar", "pyc", "pyo", "db", "sqlite", "sqlite3",
  "mp3", "mp4", "wav", "avi", "mov", "woff", "woff2", "ttf", "eot"
]);

const MAX_FILES = 250;
const MAX_DEPTH = 4;
const MAX_FILE_BYTES = 512 * 1024; // 512 KB text limit

export function supportsDirectoryPicker() {
  return typeof window !== "undefined" && typeof window.showDirectoryPicker === "function";
}

function isReadableFile(name) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  if (!name.includes(".")) return true;
  return !SKIP_EXTS.has(ext);
}

export async function scanDirectoryHandle(dirHandle, prefix = "", depth = 0, out = []) {
  if (depth > MAX_DEPTH || out.length >= MAX_FILES) return out;
  const dirs = [];
  const files = [];

  for await (const [name, handle] of dirHandle.entries()) {
    if (handle.kind === "directory") {
      if (!SKIP_DIRS.has(name) && !name.startsWith(".")) {
        dirs.push({ name, handle });
      }
    } else if (handle.kind === "file" && isReadableFile(name)) {
      files.push({ name, handle });
    }
  }

  dirs.sort((a, b) => a.name.localeCompare(b.name));
  files.sort((a, b) => a.name.localeCompare(b.name));

  for (const d of dirs) {
    if (out.length >= MAX_FILES) break;
    const relPath = prefix ? `${prefix}/${d.name}` : d.name;
    out.push({ kind: "directory", name: d.name, path: relPath, depth, handle: d.handle, parentHandle: dirHandle });
    await scanDirectoryHandle(d.handle, relPath, depth + 1, out);
  }

  for (const f of files) {
    if (out.length >= MAX_FILES) break;
    const relPath = prefix ? `${prefix}/${f.name}` : f.name;
    out.push({ kind: "file", name: f.name, path: relPath, depth, handle: f.handle, parentHandle: dirHandle });
  }

  return out;
}

export async function pickLocalFolder() {
  if (supportsDirectoryPicker()) {
    const dirHandle = await window.showDirectoryPicker({ mode: "readwrite" });
    const entries = await scanDirectoryHandle(dirHandle);
    return {
      type: "fsa",
      name: dirHandle.name,
      dirHandle,
      entries,
      canWrite: true
    };
  }

  // Fallback for Firefox/Safari: read-only directory picker input
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.webkitdirectory = true;
    input.multiple = true;
    input.onchange = () => {
      const fileList = Array.from(input.files || []);
      if (!fileList.length) return reject(new DOMException("Cancelled", "AbortError"));
      const rootName = (fileList[0].webkitRelativePath || "Folder").split("/")[0];
      const entries = fileList
        .filter((f) => {
          const parts = (f.webkitRelativePath || f.name).split("/");
          return !parts.some((p) => SKIP_DIRS.has(p)) && isReadableFile(f.name);
        })
        .slice(0, MAX_FILES)
        .map((f) => {
          const rel = (f.webkitRelativePath || f.name).split("/").slice(1).join("/") || f.name;
          return {
            kind: "file",
            name: f.name,
            path: rel,
            depth: Math.max(0, rel.split("/").length - 1),
            file: f
          };
        })
        .sort((a, b) => a.path.localeCompare(b.path));
      resolve({ type: "fallback", name: rootName, dirHandle: null, entries, canWrite: false });
    };
    input.oncancel = () => reject(new DOMException("Cancelled", "AbortError"));
    input.click();
  });
}

export async function readLocalEntry(entry) {
  const file = entry.handle ? await entry.handle.getFile() : entry.file;
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(`File too large (${Math.round(file.size / 1024)} KB). Max 512 KB.`);
  }
  return file.text();
}

export async function writeLocalEntry(entry, content) {
  if (!entry?.handle) {
    throw new Error("Direct disk write requires Chrome or Edge.");
  }
  const writable = await entry.handle.createWritable();
  await writable.write(content);
  await writable.close();
}

export async function createLocalFileAt(rootDirHandle, relativePath, content = "") {
  const parts = relativePath.replace(/\\/g, "/").split("/").map((p) => p.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Enter a valid file name.");
  const fileName = parts.pop();
  let curDir = rootDirHandle;
  for (const seg of parts) {
    curDir = await curDir.getDirectoryHandle(seg, { create: true });
  }
  const fileHandle = await curDir.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(content);
  await writable.close();
  return { fileName, fileHandle, parentHandle: curDir, path: [...parts, fileName].join("/") };
}

export async function createLocalFolderAt(rootDirHandle, relativePath) {
  const parts = relativePath.replace(/\\/g, "/").split("/").map((p) => p.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Enter a valid folder name.");
  let curDir = rootDirHandle;
  for (const seg of parts) {
    curDir = await curDir.getDirectoryHandle(seg, { create: true });
  }
  return parts.join("/");
}

export async function deleteLocalEntry(parentHandle, name) {
  if (!parentHandle) throw new Error("Cannot delete in read-only mode.");
  await parentHandle.removeEntry(name, { recursive: false });
}
