const fs = require("fs/promises");
const path = require("path");

const { ensureDir, fileExists } = require("../utils/fs");
const { PROMPTS_DIR } = require("../utils/paths");

function buildPrompt(topic, allTopics) {
  const otherTopics = allTopics
    .filter((t) => t.slug !== topic.slug)
    .map((t) => t.title);

  const linkSuggestions = otherTopics.length
    ? otherTopics
        .slice(0, 8)
        .map((t) => `  [INTERNAL_LINK:${t}]`)
        .join("\n")
    : "  [INTERNAL_LINK:related topic]";

  return `Write a high-quality SEO blog post for a restaurant/business website on Florida's scenic 30A highway.

TARGET KEYWORD: ${topic.title}
TARGET URL SLUG: ${topic.slug}

REQUIREMENTS:
- 1,200 to 2,000 words
- Start with an H1 heading using the target keyword
- Use clear H2 and H3 subheadings to organize sections
- Write in an engaging, natural tone — informative but approachable
- Include bullet-point lists where appropriate
- Include an FAQ section with 3-5 common questions and answers
- Mention Santa Rosa Beach and the 30A area naturally throughout
- Do NOT keyword-stuff — keep it readable and human

INTERNAL LINKING:
Include 2-4 of these placeholders in the article where relevant. Place them
naturally as inline links within paragraph text:

${linkSuggestions}

For example, write something like:
"If you're looking for the perfect meal after a beach day, check out [INTERNAL_LINK:Best Restaurants On 30A]."

OUTPUT FORMAT:
- Return markdown only
- Do NOT wrap the output in code fences
- Start the file with: # ${topic.title}
`;
}

function getPromptPath(slug) {
  return path.join(PROMPTS_DIR, `${slug}.txt`);
}

async function generatePromptForTopic(topic, allTopics, overwrite = false) {
  await ensureDir(PROMPTS_DIR);
  const promptPath = getPromptPath(topic.slug);

  if (!overwrite && (await fileExists(promptPath))) {
    return { slug: topic.slug, promptPath, skipped: true };
  }

  const prompt = buildPrompt(topic, allTopics);
  await fs.writeFile(promptPath, prompt, "utf8");
  return { slug: topic.slug, promptPath, skipped: false };
}

async function generateAllPrompts(topics, overwrite = false) {
  await ensureDir(PROMPTS_DIR);
  const results = [];

  for (const topic of topics) {
    const result = await generatePromptForTopic(topic, topics, overwrite);
    results.push(result);
  }

  return results;
}

module.exports = {
  generateAllPrompts,
  generatePromptForTopic,
  getPromptPath,
};
