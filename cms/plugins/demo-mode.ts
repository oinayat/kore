import type { Config, Plugin } from "payload";

/**
 * When NEXT_PUBLIC_DEMO_MODE=true, makes the entire CMS read-only:
 * denies create/update/delete on every collection and global, while leaving
 * all read access untouched. The seed script uses the Local API, which
 * bypasses access control, so seeding still works in demo mode.
 */
export const demoMode: Plugin = (config: Config): Config => {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") return config;

  const deny = () => false;

  return {
    ...config,
    collections: (config.collections ?? []).map((collection) => ({
      ...collection,
      access: {
        ...collection.access,
        create: deny,
        update: deny,
        delete: deny,
      },
    })),
    globals: (config.globals ?? []).map((global) => ({
      ...global,
      access: { ...global.access, update: deny },
    })),
  };
};
