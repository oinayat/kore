import type { GlobalConfig } from "payload";
import { isAdminOrCoach } from "../access";
import { navLinkFields } from "../blocks/fields/nav-link-fields";

/**
 * Primary site navigation, managed by the coach via the admin panel.
 * Each nav item links to an internal `pages` document or an external URL.
 *
 * Access: read is public (the frontend header fetches nav data to render
 * links); write is restricted to admin/coach. Globals are singletons with
 * no `create`/`delete` operations in Payload, so only `read` and `update`
 * apply here.
 */
export const Header: GlobalConfig = {
  slug: "header",
  label: "Header",
  admin: {
    group: "Site Settings",
    description: "Primary navigation shown in the site header.",
  },
  access: {
    read: () => true,
    update: isAdminOrCoach,
  },
  fields: [
    {
      name: "navItems",
      type: "array",
      label: "Navigation Items",
      fields: navLinkFields,
    },
  ],
};
