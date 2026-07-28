export const workspaceRoles = ["OWNER", "ADMIN", "DEVELOPER", "VIEWER_CLIENT"] as const;
export const projectStatuses = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"] as const;
export const taskStatuses = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "BLOCKED"] as const;
export const taskPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export const inviteStatuses = ["PENDING", "ACCEPTED", "EXPIRED", "REVOKED"] as const;
export const aiJobStatuses = ["PENDING", "COMPLETED", "FAILED"] as const;
export const notificationTypes = [
  "INVITE",
  "TASK_ASSIGNED",
  "COMMENT_ADDED",
  "REVIEW_COMPLETED",
  "REPORT_READY",
  "ROLE_CHANGED"
] as const;
