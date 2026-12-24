const assert = require("node:assert/strict");
const { test } = require("node:test");
const { Comment } = require("../src/models/Comment");
const { Task } = require("../src/models/Task");
const { listTasks } = require("../src/services/taskService");

test("task lists retain member scoping and comment counts", async (t) => {
  const tasks = [
    {
      _id: "task-1",
      organizationId: "org-1",
      projectId: "project-1",
      assignedTo: "member-1",
    },
    {
      _id: "task-2",
      organizationId: "org-1",
      projectId: "project-2",
      assignedTo: "member-2",
    },
    {
      _id: "task-3",
      organizationId: "org-2",
      projectId: "project-1",
      assignedTo: "member-1",
    },
  ];
  const comments = [
    { taskId: "task-1", organizationId: "org-1" },
    { taskId: "task-1", organizationId: "org-1" },
    { taskId: "task-2", organizationId: "org-1" },
    { taskId: "task-1", organizationId: "org-2" },
  ];

  t.mock.method(Task, "find", (query) => ({
    sort: async () =>
      tasks
        .filter((task) =>
          Object.entries(query).every(([key, value]) => task[key] === value),
        )
        .map((task) => ({ ...task, toObject: () => ({ ...task }) })),
  }));
  t.mock.method(Comment, "find", (query) => ({
    select: () => ({
      lean: async () =>
        comments.filter(
          (comment) =>
            comment.organizationId === query.organizationId &&
            query.taskId.$in.includes(comment.taskId),
        ),
    }),
  }));

  const member = {
    organizationId: "org-1",
    userId: "member-1",
    role: "member",
  };
  const owner = { organizationId: "org-1", userId: "owner-1", role: "owner" };

  assert.deepEqual(await listTasks(member), [{ ...tasks[0], commentCount: 2 }]);
  assert.deepEqual(await listTasks(owner), [
    { ...tasks[0], commentCount: 2 },
    { ...tasks[1], commentCount: 1 },
  ]);
  assert.deepEqual(await listTasks(owner, "project-2"), [
    { ...tasks[1], commentCount: 1 },
  ]);
  assert.deepEqual(await listTasks(member, "project-2"), []);
});
