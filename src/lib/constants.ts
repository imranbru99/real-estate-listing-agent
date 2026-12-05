export const LISTING_STATUSES = ["draft", "active", "pending", "sold"] as const;
export const COPY_STATUSES = ["draft", "approved"] as const;
export const PROPERTY_TYPES = [
  "Single family",
  "Condo",
  "Townhouse",
  "Ranch",
  "Craftsman",
  "Multi-family",
] as const;
export const JOB_STATUSES = ["pending", "processing", "completed", "failed"] as const;

export const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  active: "Active",
  pending: "Pending",
  sold: "Sold",
  approved: "Approved",
  ADMIN: "Admin",
  STAFF: "Broker",
  USER: "Agent",
  pending_job: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

export function labelOf(value: string) {
  return STATUS_LABELS[value] ?? value;
}
