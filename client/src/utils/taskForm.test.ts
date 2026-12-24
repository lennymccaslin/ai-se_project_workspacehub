import { describe, expect, it } from "vitest";
import { buildTaskUpdatePayload, type TaskFormState } from "./taskForm";

const form: TaskFormState = {
  projectId: "project-1",
  title: "Assigned task",
  description: "Work in progress",
  status: "in_progress",
  priority: "high",
  assignedTo: "member-1",
  dueDate: "2027-01-15",
};

describe("buildTaskUpdatePayload", () => {
  it("omits privileged fields when a member saves an assigned task", () => {
    expect(buildTaskUpdatePayload(form, "member")).toEqual({
      title: "Assigned task",
      description: "Work in progress",
      status: "in_progress",
      priority: "high",
      dueDate: "2027-01-15",
    });
  });

  it.each(["owner", "admin"] as const)(
    "preserves project and assignment updates for an %s",
    (role) => {
      expect(
        buildTaskUpdatePayload({ ...form, assignedTo: "", dueDate: "" }, role),
      ).toEqual({
        ...form,
        assignedTo: null,
        dueDate: null,
      });
    },
  );
});
