const dotenv = require("dotenv");

const { ENV_FILE } = require("./paths");

dotenv.config({ path: ENV_FILE, quiet: true });

function getConfig() {
  return {
    siteUrl: process.env.SITE_URL || "",
    squarespaceAdminUrl:
      process.env.SQUARESPACE_ADMIN_URL ||
      "https://www.thetable30a.squarespace.com/config/pages",
    postFrequency:
      Number.parseInt(process.env.POST_FREQUENCY || "1", 10) || 1,
  };
}

module.exports = {
  getConfig,
};
