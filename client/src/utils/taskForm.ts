import type { Task, TaskUpdatePayload, UserRole } from "../types/models";
import { isPrivilegedRole } from "./permissions";

export interface TaskFormState {
  projectId: string;
  title: string;
  description: string;
  status: Task["status"];
  priority: Task["priority"];
  assignedTo: string;
  dueDate: string;
}

export const buildTaskUpdatePayload = (
  formState: TaskFormState,
  role: UserRole | undefined,
): TaskUpdatePayload => ({
  title: formState.title,
  description: formState.description,
  status: formState.status,
  priority: formState.priority,
  dueDate: formState.dueDate || null,
  ...(isPrivilegedRole(role)
    ? {
        projectId: formState.projectId,
        assignedTo: formState.assignedTo || null,
      }
    : {}),
});
