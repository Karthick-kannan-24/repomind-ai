
import { isFrontendFile } from "./frontend-file-filter.js";

export type InterfaceType = "web" | "telegram" | "discord" | "unknown";

export interface RepositoryFile {
  path: string;
  content: string;
}

const telegramPatterns = [
  /\btelegraf\b/i,
  /\bnode-telegram-bot-api\b/i,
  /\bgrammy\b/i,
  /\btelegrambot\b/i,
  /\bbot\.command\s*\(/i,
  /\bbot\.on\s*\(/i,
  /\bctx\.reply\s*\(/i,
  /\bctx\.answerCbQuery\s*\(/i,
  /\breply_markup\b/i,
  /\bInlineKeyboardMarkup\b/i,
  /\bcallback_query\b/i,
  /\bgetUpdates\b/i,
];

const discordPatterns = [
  /\bdiscord\.js\b/i,
  /\bClient\s*\(\s*\{[\s\S]*intents/i,
  /\bSlashCommandBuilder\b/i,
  /\bChatInputCommandInteraction\b/i,
  /\binteraction\.reply\s*\(/i,
  /\bGatewayIntentBits\b/i,
];

export function detectInterfaceType(
  files: RepositoryFile[],
): InterfaceType {
  const source = files
    .map((file) => `${file.path}\n${file.content}`)
    .join("\n");

  if (telegramPatterns.some((pattern) => pattern.test(source))) {
    return "telegram";
  }

  if (discordPatterns.some((pattern) => pattern.test(source))) {
    return "discord";
  }

  if (files.some((file) => isFrontendFile(file.path))) {
    return "web";
  }

  return "unknown";
}

export function selectInterfaceFiles(
  files: RepositoryFile[],
  type: InterfaceType,
): RepositoryFile[] {
  if (type === "web") {
    return files.filter((file) => isFrontendFile(file.path));
  }

  if (type === "telegram") {
    return files.filter((file) => {
      const source = `${file.path}\n${file.content}`;
      return (
        telegramPatterns.some((pattern) => pattern.test(source)) ||
        /(^|\/)(bot|handlers?|commands?|keyboards?|middlewares?|middleware|scenes|conversations)(\/|\.|$)/i.test(
          file.path.replace(/\\/g, "/"),
        )
      );
    });
  }

  if (type === "discord") {
    return files.filter((file) => {
      const source = `${file.path}\n${file.content}`;
      return (
        discordPatterns.some((pattern) => pattern.test(source)) ||
        /(^|\/)(commands?|events?|interactions?|handlers?)(\/|\.|$)/i.test(
          file.path.replace(/\\/g, "/"),
        )
      );
    });
  }

  return [];
}
