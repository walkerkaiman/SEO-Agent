#!/usr/bin/env node

const { Command } = require("commander");

const { registerInitCommand } = require("./commands/init");
const { registerTopicsCommand } = require("./commands/topics");
const { registerPromptsCommand } = require("./commands/prompts");
const { registerScanCommand } = require("./commands/scan");
const { registerLinkCommand } = require("./commands/link");
const { registerScheduleCommand } = require("./commands/schedule");
const { registerStatusCommand } = require("./commands/status");
const { registerPublishCommand } = require("./commands/publish");

async function main() {
  const program = new Command();

  program
    .name("seo-agent-cli")
    .description(
      "Plan, organize, link, schedule, and publish SEO content for Squarespace"
    )
    .version("2.0.0");

  registerInitCommand(program);
  registerTopicsCommand(program);
  registerPromptsCommand(program);
  registerScanCommand(program);
  registerLinkCommand(program);
  registerScheduleCommand(program);
  registerStatusCommand(program);
  registerPublishCommand(program);

  await program.parseAsync(process.argv);
}

main().catch((error) => {
  console.error(`[error] ${error.message}`);
  process.exitCode = 1;
});
