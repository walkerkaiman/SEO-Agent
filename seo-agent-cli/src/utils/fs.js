const fs = require("fs/promises");
const path = require("path");

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function ensureJsonFile(filePath, defaultValue) {
  const exists = await fileExists(filePath);
  if (!exists) {
    await ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, JSON.stringify(defaultValue, null, 2));
  }
}

async function readJsonFile(filePath, defaultValue) {
  const exists = await fileExists(filePath);
  if (!exists) {
    return defaultValue;
  }

  const raw = await fs.readFile(filePath, "utf8");
  if (!raw.trim()) {
    return defaultValue;
  }

  return JSON.parse(raw);
}

async function writeJsonFile(filePath, value) {
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function listFilesByExtension(dirPath, extension) {
  const exists = await fileExists(dirPath);
  if (!exists) {
    return [];
  }

  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => path.join(dirPath, entry.name))
    .sort((a, b) => a.localeCompare(b));
}

module.exports = {
  ensureDir,
  ensureJsonFile,
  fileExists,
  listFilesByExtension,
  readJsonFile,
  writeJsonFile,
};
