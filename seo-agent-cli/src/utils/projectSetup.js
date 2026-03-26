const fs = require("fs/promises");

const { ensureDir, ensureJsonFile, fileExists } = require("./fs");
const {
  CONTENT_DIR,
  DATA_DIR,
  ENV_FILE,
  PROMPTS_DIR,
  PUBLISHED_DIR,
  SCHEDULE_FILE,
  STATE_FILE,
  TOPICS_FILE,
} = require("./paths");

const DEFAULT_ENV = `SITE_URL=https://www.thetable30a.com
SQUARESPACE_ADMIN_URL=https://www.thetable30a.squarespace.com/config/pages
POST_FREQUENCY=1
`;

const DEFAULT_STATE = {
  last_run: null,
};

async function initializeProjectStructure() {
  await ensureDir(DATA_DIR);
  await ensureDir(CONTENT_DIR);
  await ensureDir(PUBLISHED_DIR);
  await ensureDir(PROMPTS_DIR);

  await ensureJsonFile(TOPICS_FILE, []);
  await ensureJsonFile(SCHEDULE_FILE, []);
  await ensureJsonFile(STATE_FILE, DEFAULT_STATE);

  if (!(await fileExists(ENV_FILE))) {
    await fs.writeFile(ENV_FILE, DEFAULT_ENV, "utf8");
  }
}

module.exports = {
  initializeProjectStructure,
};
