import type { Access, FieldAccess } from "payload";

/**
 * Admin and coach users can access all content.
 */
export const isAdminOrCoach: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (user.role === "admin" || user.role === "coach") return true;
  return false;
};

/**
 * Only admin users can access.
 */
export const isAdmin: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (user.role === "admin") return true;
  return false;
};

/**
 * Customers can only access their own data.
 */
export const isSelf: Access = ({ req: { user } }) => {
  if (!user) return false;
  if (user.role === "admin" || user.role === "coach") return true;
  return {
    id: {
      equals: user.id,
    },
  };
};

/**
 * Field-level access: only admin/coach can edit.
 */
export const isAdminOrCoachField: FieldAccess = ({ req: { user } }) => {
  if (!user) return false;
  if (user.role === "admin" || user.role === "coach") return true;
  return false;
};

/**
 * Public read access, admin/coach write access.
 */
export const publicRead: Access = ({ req: { user } }) => {
  if (user?.role === "admin" || user?.role === "coach") return true;
  return {
    _status: {
      equals: "published",
    },
  };
};
