const path = require("path");

const ROOT_DIR = path.resolve(__dirname, "../..");
const SRC_DIR = path.join(ROOT_DIR, "src");
const DATA_DIR = path.join(ROOT_DIR, "data");
const CONTENT_DIR = path.join(ROOT_DIR, "content");
const PUBLISHED_DIR = path.join(ROOT_DIR, "published");
const PROMPTS_DIR = path.join(ROOT_DIR, "prompts");

const TOPICS_FILE = path.join(DATA_DIR, "topics.json");
const SCHEDULE_FILE = path.join(DATA_DIR, "schedule.json");
const STATE_FILE = path.join(DATA_DIR, "state.json");
const ENV_FILE = path.join(ROOT_DIR, ".env");

module.exports = {
  ROOT_DIR,
  SRC_DIR,
  DATA_DIR,
  CONTENT_DIR,
  PUBLISHED_DIR,
  PROMPTS_DIR,
  TOPICS_FILE,
  SCHEDULE_FILE,
  STATE_FILE,
  ENV_FILE,
};
