import { z } from "zod";

const workflowPermissionSchema = z.object({
  actor: z.string().trim().min(1),
  assignee: z.string().trim().min(1),
  stage: z.enum(["verifier", "approver", "deliverer", "recipient"]),
  status: z.enum(["active", "completed", "cancelled", "rejected"]),
}).strict();

/** Checks a workflow decision against the validated current assignment. */
export const canDecideWorkflow = (permission) => {
  const result = workflowPermissionSchema.safeParse(permission);
  return result.success && result.data.status === "active" &&
    result.data.actor.toLowerCase() === result.data.assignee.toLowerCase();
};

