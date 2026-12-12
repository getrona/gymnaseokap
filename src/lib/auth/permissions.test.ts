import { describe, it, expect, vi, beforeEach } from "vitest";
import * as sessionModule from "./session";
import { getAllowedDepartmentIds, requireDepartmentAccess } from "./permissions";
import { db } from "@/db";

// Mock the session module
vi.mock("./session", () => ({
  requireUser: vi.fn(),
  requireSuperAdmin: vi.fn(),
  getSession: vi.fn(),
}));

// Mock the db
vi.mock("@/db", () => ({
  db: {
    select: vi.fn(),
    query: {
      departmentAdmins: {
        findFirst: vi.fn(),
      },
    },
  },
}));

describe("permissions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAllowedDepartmentIds", () => {
    it("returns ['*'] for super_admin", async () => {
      vi.mocked(sessionModule.requireUser).mockResolvedValue({
        user: {
          id: "user1",
          role: "super_admin",
          isActive: true,
          name: "Admin",
          email: "admin@example.com",
          emailVerified: false,
          image: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          mustChangePassword: false,
        },
        session: {} as never,
      });

      const result = await getAllowedDepartmentIds();
      expect(result).toEqual(["*"]);
    });

    it("returns assigned department IDs for dept_admin", async () => {
      vi.mocked(sessionModule.requireUser).mockResolvedValue({
        user: {
          id: "user2",
          role: "dept_admin",
          isActive: true,
          name: "Dept Admin",
          email: "dept@example.com",
          emailVerified: false,
          image: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          mustChangePassword: false,
        },
        session: {} as never,
      });

      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            { departmentId: "dept1" },
            { departmentId: "dept2" },
          ]),
        }),
      });

      vi.mocked(db.select).mockImplementation(mockSelect);

      const result = await getAllowedDepartmentIds();
      expect(result).toEqual(["dept1", "dept2"]);
    });

    it("throws for inactive user", async () => {
      vi.mocked(sessionModule.requireUser).mockRejectedValue(
        new Error("Account inactive")
      );

      await expect(getAllowedDepartmentIds()).rejects.toThrow(
        "Account inactive"
      );
    });
  });

  describe("requireDepartmentAccess", () => {
    it("allows super_admin to access any department", async () => {
      vi.mocked(sessionModule.requireUser).mockResolvedValue({
        user: {
          id: "user1",
          role: "super_admin",
          isActive: true,
          name: "Admin",
          email: "admin@example.com",
          emailVerified: false,
          image: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          mustChangePassword: false,
        },
        session: {} as never,
      });

      await expect(
        requireDepartmentAccess("any-dept-id")
      ).resolves.toBeUndefined();
    });

    it("allows dept_admin to access assigned department", async () => {
      vi.mocked(sessionModule.requireUser).mockResolvedValue({
        user: {
          id: "user2",
          role: "dept_admin",
          isActive: true,
          name: "Dept Admin",
          email: "dept@example.com",
          emailVerified: false,
          image: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          mustChangePassword: false,
        },
        session: {} as never,
      });

      vi.mocked(db.query.departmentAdmins.findFirst).mockResolvedValue({
        userId: "user2",
        departmentId: "dept1",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(requireDepartmentAccess("dept1")).resolves.toBeUndefined();
    });

    it("denies dept_admin access to non-assigned department", async () => {
      vi.mocked(sessionModule.requireUser).mockResolvedValue({
        user: {
          id: "user2",
          role: "dept_admin",
          isActive: true,
          name: "Dept Admin",
          email: "dept@example.com",
          emailVerified: false,
          image: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          mustChangePassword: false,
        },
        session: {} as never,
      });

      vi.mocked(db.query.departmentAdmins.findFirst).mockResolvedValue(
        undefined
      );

      await expect(requireDepartmentAccess("dept-other")).rejects.toThrow(
        "Forbidden: user does not have access to department dept-other"
      );
    });

    it("denies inactive user", async () => {
      vi.mocked(sessionModule.requireUser).mockRejectedValue(
        new Error("Account inactive")
      );

      await expect(requireDepartmentAccess("dept1")).rejects.toThrow(
        "Account inactive"
      );
    });
  });
});
