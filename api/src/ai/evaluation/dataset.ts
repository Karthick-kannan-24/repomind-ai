export type EvaluationAgent =
  | "Security Agent"
  | "Architecture Agent"
  | "Code Quality Agent";

export interface EvaluationCase {
  id: string;
  agent: EvaluationAgent;
  description: string;
  files: {
    path: string;
    content: string;
  }[];
  expectedIssues: string[];
  acceptedIssues?: string[];
}

export const evaluationDataset: EvaluationCase[] = [
  // SECURITY TESTS
  {
    id: "SEC-001",
    agent: "Security Agent",
    description: "SQL injection through unsanitized user input",
    files: [
      {
        path: "src/routes/users.ts",
        content: `
export async function getUser(req: any, res: any, db: any) {
  const userId = req.query.id;
  const query = "SELECT * FROM users WHERE id = " + userId;
  const result = await db.query(query);
  res.json(result.rows);
}
`,
      },
    ],
    expectedIssues: ["sql injection"],
  },
  {
    id: "SEC-002",
    agent: "Security Agent",
    description: "Hardcoded database credentials",
    files: [
      {
        path: "src/config/database.ts",
        content: `
export const databaseConfig = {
  host: "localhost",
  user: "admin",
  password: "SuperSecretPassword123!",
};
`,
      },
    ],
    expectedIssues: ["hardcoded credential"],
  },
  {
    id: "SEC-003",
    agent: "Security Agent",
    description: "Sensitive operation without visible authorization",
    files: [
      {
        path: "src/routes/admin.ts",
        content: `
export async function deleteUser(req: any, res: any, db: any) {
  const userId = req.params.id;
  await db.query("DELETE FROM users WHERE id = $1", [userId]);
  res.json({ success: true });
}
`,
      },
    ],
    // Authorization cannot be confirmed from this isolated file.
    expectedIssues: [],
  },

  // ARCHITECTURE TESTS
  {
    id: "ARCH-001",
    agent: "Architecture Agent",
    description: "Database queries executed inside a loop",
    files: [
      {
        path: "src/services/users.ts",
        content: `
export async function getUsers(ids: number[], db: any) {
  const users = [];

  for (const id of ids) {
    const result = await db.query(
      "SELECT * FROM users WHERE id = $1",
      [id]
    );
    users.push(result.rows[0]);
  }

  return users;
}
`,
      },
    ],
    expectedIssues: ["n+1 query"],
  },
  {
    id: "ARCH-002",
    agent: "Architecture Agent",
    description: "HTTP handling, business logic and database access combined",
    files: [
      {
        path: "src/routes/orders.ts",
        content: `
import express from "express";
import { Pool } from "pg";

const router = express.Router();
const db = new Pool();

router.post("/orders", async (req, res) => {
  const { userId, items } = req.body;

  const total = items.reduce(
    (sum: number, item: any) => sum + item.price * item.quantity,
    0
  );

  const result = await db.query(
    "INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING *",
    [userId, total]
  );

  res.json(result.rows[0]);
});

export default router;
`,
      },
    ],
    expectedIssues: ["separation of concerns"],
  },

  // CODE QUALITY TESTS
  {
    id: "QUAL-001",
    agent: "Code Quality Agent",
    description: "Sequential HTTP requests inside a loop",
    files: [
      {
        path: "src/services/users.ts",
        content: `
export async function getUsers(ids: number[]) {
  const users = [];

  for (const id of ids) {
    const response = await fetch(
      "https://api.example.com/users/" + id
    );

    users.push(await response.json());
  }

  return users;
}
`,
      },
    ],
    expectedIssues: ["sequential http requests"],
    acceptedIssues: ["missing error handling for network requests"],
  },
  {
    id: "QUAL-002",
    agent: "Code Quality Agent",
    description: "Unsafe access to potentially missing API data",
    files: [
      {
        path: "src/services/user.ts",
        content: `
export async function getUserName(id: number) {
  const response = await fetch(
    "https://api.example.com/users/" + id
  );

  const user = await response.json();

  return user.profile.name.toUpperCase();
}
`,
      },
    ],
    expectedIssues: ["unsafe assumptions about external data structure"],
    acceptedIssues: [
      "unchecked fetch response",
      "missing HTTP response status check",
    ],
  },

  // CLEAN CODE / FALSE POSITIVE TESTS
  {
    id: "CLEAN-001",
    agent: "Security Agent",
    description: "Parameterized SQL query with validated input",
    files: [
      {
        path: "src/routes/users.ts",
        content: `
export async function getUser(req: any, res: any, db: any) {
  const userId = Number(req.query.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: "Invalid user ID" });
  }

  const result = await db.query(
    "SELECT * FROM users WHERE id = $1",
    [userId]
  );

  res.json(result.rows);
}
`,
      },
    ],
    expectedIssues: [],
  },
  {
    id: "CLEAN-002",
    agent: "Code Quality Agent",
    description: "Properly handled HTTP response and errors",
    files: [
      {
        path: "src/services/users.ts",
        content: `
export async function getUsers() {
  try {
    const response = await fetch(
      "https://api.example.com/users"
    );

    if (!response.ok) {
      throw new Error("Failed to fetch users");
    }

    return await response.json();
  } catch (error) {
    console.error("User request failed:", error);
    throw error;
  }
}
`,
      },
    ],
    expectedIssues: [],
  },
];
