import { jest } from "@jest/globals";

jest.unstable_mockModule("firebase-admin/auth", () => ({
  getAuth: () => ({
    async verifyIdToken(token) {
      if (!["user", "other", "admin"].includes(token)) throw new Error("Invalid token");
      return { uid: token, admin: token === "admin" };
    },
  }),
}));
