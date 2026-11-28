
import type { SourceFile } from "./source-fetcher.service.js";

export interface TechStack {
  languages: string[];
  frameworks: string[];
  libraries: string[];
  databases: string[];
  tools: string[];
}

export function detectTechStack(
  files: SourceFile[],
  primaryLanguage?: string | null
): TechStack {
  const stack: TechStack = {
    languages: [],
    frameworks: [],
    libraries: [],
    databases: [],
    tools: [],
  };

  const add = (category: keyof TechStack, value: string) => {
    if (!stack[category].includes(value)) {
      stack[category].push(value);
    }
  };

  if (primaryLanguage) {
    add("languages", primaryLanguage);
  }

  const paths = files.map((file) => file.path.toLowerCase());

  const packageFile = files.find(
    (file) => file.path === "package.json"
  );

  let dependencies: Record<string, string> = {};

  if (packageFile) {
    try {
      const pkg = JSON.parse(packageFile.content);

      dependencies = {
        ...pkg.dependencies,
        ...pkg.devDependencies,
      };
    } catch {
      // Ignore invalid package.json
    }
  }

  const has = (name: string) => Boolean(dependencies[name]);

  // JavaScript / TypeScript frameworks
  if (has("next")) add("frameworks", "Next.js");
  if (has("react")) add("libraries", "React");
  if (has("react-dom")) add("libraries", "React DOM");
  if (has("express")) add("frameworks", "Express");
  if (has("nestjs") || has("@nestjs/core")) add("frameworks", "NestJS");
  if (has("vue")) add("frameworks", "Vue");
  if (has("@angular/core")) add("frameworks", "Angular");
  if (has("svelte")) add("frameworks", "Svelte");
  if (has("tailwindcss")) add("libraries", "Tailwind CSS");
  if (has("typescript")) add("languages", "TypeScript");
  if (has("prisma") || has("@prisma/client")) add("libraries", "Prisma");
  if (has("mongoose")) add("libraries", "Mongoose");
  if (has("sequelize")) add("libraries", "Sequelize");
  if (has("drizzle-orm")) add("libraries", "Drizzle ORM");
  if (has("socket.io")) add("libraries", "Socket.IO");
  if (has("bullmq")) add("libraries", "BullMQ");
  if (has("ioredis") || has("redis")) add("databases", "Redis");
  if (has("pg")) add("databases", "PostgreSQL");
  if (has("mysql2")) add("databases", "MySQL");
  if (has("mongodb")) add("databases", "MongoDB");

  // Framework detection from repository files
  if (paths.some((path) => path.includes("artisan"))) {
    add("frameworks", "Laravel");
    add("languages", "PHP");
  }

  if (paths.some((path) => path.includes("manage.py"))) {
    add("frameworks", "Django");
    add("languages", "Python");
  }

  if (paths.some((path) => path.endsWith(".go"))) {
    add("languages", "Go");
  }

  if (paths.some((path) => path.endsWith(".java"))) {
    add("languages", "Java");
  }

  if (paths.some((path) => path.endsWith(".py"))) {
    add("languages", "Python");
  }

  if (paths.some((path) => path.endsWith(".php"))) {
    add("languages", "PHP");
  }

  // Tooling detection
  if (paths.some((path) => path.includes("dockerfile"))) {
    add("tools", "Docker");
  }

  if (paths.some((path) => path.includes(".github/workflows/"))) {
    add("tools", "GitHub Actions");
  }

  if (paths.some((path) => path.includes("terraform"))) {
    add("tools", "Terraform");
  }

  if (paths.some((path) => path.includes("nginx"))) {
    add("tools", "Nginx");
  }

  return stack;
}
