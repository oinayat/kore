import type { Access, FieldAccess } from "payload";
import type { User } from "../../payload-types";

const isStaff = (user?: User | null) =>
  user?.role === "admin" || user?.role === "coach";

/**
 * Admin dashboard access.
 * Only admin and coach can enter /admin.
 */
export const isAdminOrCoachAdmin = ({
  req: { user },
}: {
  req: {
    user?: User | null;
  };
}) => {
  return isStaff(user);
};

/**
 * Admin and coach users can access all content.
 */
export const isAdminOrCoach: Access = ({ req: { user } }) => {
  return isStaff(user);
};

/**
 * Only admin users can access.
 */
export const isAdmin: Access = ({ req: { user } }) => {
  return user?.role === "admin";
};

/**
 * Customers can only access their own data.
 */
export const isSelf: Access = ({ req: { user } }) => {
  if (!user) return false;

  if (isStaff(user)) return true;

  return {
    id: {
      equals: user.id,
    },
  };
};

/**
 * Field-level access.
 */
export const isAdminOrCoachField: FieldAccess = ({ req: { user } }) => {
  return isStaff(user);
};

/**
 * Public read access, admin/coach write access.
 */
export const publicRead: Access = ({ req: { user } }) => {
  if (isStaff(user)) return true;

  return {
    _status: {
      equals: "published",
    },
  };
};
