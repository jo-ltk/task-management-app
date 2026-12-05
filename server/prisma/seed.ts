import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";
import { config } from "../src/config";

// Creates the first admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD (there are no
// default credentials). With SEED_DEMO_DATA=true it also adds demo users, projects
// and tasks. Demo users all get SEED_DEMO_PASSWORD.

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Set it in server/.env before seeding.`);
  return value;
}

async function seedAdmin() {
  const email = required("SEED_ADMIN_EMAIL").trim().toLowerCase();
  const password = required("SEED_ADMIN_PASSWORD");
  if (password.length < 8) throw new Error("SEED_ADMIN_PASSWORD must be at least 8 characters");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin ${email} already exists, skipping`);
    return existing;
  }
  const admin = await prisma.user.create({
    data: {
      name: process.env.SEED_ADMIN_NAME ?? "Admin",
      email,
      role: "admin",
      passwordHash: await bcrypt.hash(password, config.bcryptRounds),
    },
  });
  console.log(`Created admin ${email}`);
  return admin;
}

const demoUsers = [
  { key: "u2", name: "Ava Chen", email: "ava@taskflow.dev", role: "user", isActive: true },
  { key: "u3", name: "Liam Park", email: "liam@taskflow.dev", role: "user", isActive: true },
  { key: "u4", name: "Noah Smith", email: "noah@taskflow.dev", role: "user", isActive: true },
  { key: "u5", name: "Mia Torres", email: "mia@taskflow.dev", role: "admin", isActive: true },
  { key: "u6", name: "Ethan Brooks", email: "ethan@taskflow.dev", role: "user", isActive: false },
] as const;

const demoProjects = [
  { key: "website", name: "Website Redesign", description: "Refresh the marketing site and onboarding flow.", members: ["admin", "u2", "u3", "u4", "u5"] },
  { key: "mobile", name: "Mobile App", description: "Ship the first version of the iOS and Android apps.", members: ["admin", "u2", "u5"] },
  { key: "api", name: "API Platform", description: "Public API, docs and developer tooling.", members: ["u3", "u4", "u5"] },
];

// [project, title, description, status, priority, assignee]
type DemoTask = [string, string, string, "todo" | "in_progress" | "completed", "low" | "medium" | "high", string | null];
const demoTasks: DemoTask[] = [
  ["website", "Design landing page hero", "Explore three hero layouts and pick one with the team.", "todo", "high", "u2"],
  ["website", "Write onboarding copy", "Short, friendly copy for the three onboarding steps.", "todo", "low", "u3"],
  ["website", "Set up analytics events", "Track sign-ups, pricing views and CTA clicks.", "todo", "medium", "u4"],
  ["website", "Build pricing table", "Responsive pricing table with monthly and yearly toggle.", "in_progress", "high", "u2"],
  ["website", "Implement dark mode toggle", "Persist the preference and respect the system setting.", "in_progress", "medium", "u5"],
  ["website", "Audit accessibility issues", "Run an audit and list contrast and keyboard problems.", "in_progress", "low", "u3"],
  ["website", "Create brand style guide", "Colors, typography and spacing rules in one document.", "completed", "medium", "u5"],
  ["website", "Migrate to new hosting", "Move DNS and deploy pipeline to the new provider.", "completed", "high", "u4"],
  ["mobile", "Set up navigation shell", "Tab bar and stack navigation for both platforms.", "completed", "high", "u2"],
  ["mobile", "Build login screen", "Email and password form with validation.", "in_progress", "high", "admin"],
  ["mobile", "Push notification prototype", "Verify delivery on a physical device.", "todo", "medium", null],
  ["api", "Draft OpenAPI specification", "Describe the public endpoints and error formats.", "in_progress", "high", "u3"],
  ["api", "Add rate limiting", "Per-key limits with clear response headers.", "todo", "medium", "u4"],
  ["api", "Publish developer docs", "Getting started guide and endpoint reference.", "todo", "low", "u5"],
];

async function seedDemoData(adminId: string) {
  const passwordHash = await bcrypt.hash(required("SEED_DEMO_PASSWORD"), config.bcryptRounds);

  const ids: Record<string, string> = { admin: adminId };
  for (const { key, ...user } of demoUsers) {
    const saved = await prisma.user.upsert({
      where: { email: user.email },
      update: { passwordHash, role: user.role, isActive: user.isActive },
      create: { ...user, passwordHash },
    });
    ids[key] = saved.id;
  }

  if ((await prisma.project.count()) > 0) {
    console.log("Demo users are ready; projects already exist, skipping demo projects and tasks");
    return;
  }

  const projectIds: Record<string, string> = {};
  for (const project of demoProjects) {
    const saved = await prisma.project.create({
      data: {
        name: project.name,
        description: project.description,
        createdById: adminId,
        members: { create: project.members.map((key) => ({ userId: ids[key] })) },
      },
    });
    projectIds[project.key] = saved.id;
  }

  // Next free position in each project + status column.
  const nextPosition: Record<string, number> = {};
  for (const [project, title, description, status, priority, assignee] of demoTasks) {
    const column = `${project}:${status}`;
    const position = nextPosition[column] ?? 0;
    nextPosition[column] = position + 1;
    await prisma.task.create({
      data: {
        title,
        description,
        status,
        priority,
        position,
        projectId: projectIds[project],
        assignedToId: assignee ? ids[assignee] : null,
        createdById: adminId,
      },
    });
  }
  console.log(`Created ${demoUsers.length} demo users, ${demoProjects.length} projects, ${demoTasks.length} tasks`);
}

async function main() {
  const admin = await seedAdmin();
  if (process.env.SEED_DEMO_DATA === "true") {
    await seedDemoData(admin.id);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
