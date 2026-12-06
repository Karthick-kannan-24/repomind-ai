import type { Prisma } from "../../generated/prisma/client.js";

interface CreateNotificationInput {
  userId: string;
  jobId: string;
  type: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  title: string;
  message: string;
}

export async function createNotification(
  tx: Prisma.TransactionClient,
  input: CreateNotificationInput,
) {
  return tx.notification.upsert({
    where: {
      jobId_type: {
        jobId: input.jobId,
        type: input.type,
      },
    },
    create: input,
    update: {},
  });
}