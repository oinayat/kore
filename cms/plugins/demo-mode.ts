import type {
  CollectionBeforeOperationHook,
  CollectionConfig,
  Config,
  GlobalBeforeOperationHook,
  GlobalConfig,
  Plugin,
} from "payload";
import { APIError } from "payload";

/**
 * Demo-mode lockdown for Payload.
 *
 * Three layers, in order of importance:
 *
 * 1. `access` deny on every collection/global — the UX layer. The Admin Panel
 *    responds dynamically to access control (hides "Create New", grays out
 *    Save, hides Delete), so you get a believable read-only admin panel with
 *    zero custom components. REST and GraphQL also respect access control.
 *
 * 2. `beforeOperation` throw on every collection/global — the actual security
 *    boundary. Payload's Local API (used by Server Actions and scripts) skips
 *    access control by default, so layer 1 alone leaves every server action
 *    able to write. Hooks run regardless of `overrideAccess`, so throwing here
 *    catches the Local API, REST, GraphQL, the admin panel and any script.
 *    Throwing (rather than returning) means there is no "succeeded but did
 *    nothing" state to debug.
 *
 * 3. `lockDocuments: false` — Payload writes a row to
 *    `payload-locked-documents` the moment someone opens an admin edit screen.
 *    In demo that is an unwanted write (and an error on a read-only database).
 *    Concurrency does not matter when nobody can save.
 *
 * `allowWritesTo` exempts the auth collection: `login` is a separate operation
 * name so it is never caught by the write set, but Payload session storage
 * performs `update` writes into the users collection during login and
 * refresh — blanket-blocking `update` there breaks demo logins. Even for
 * exempt collections, `create` and `delete` still throw, so account creation
 * stays impossible at the data layer.
 *
 * Register this plugin LAST in `config.plugins`, and only map over
 * `config.collections`/`config.globals` as your own code defines them: plugins
 * run before Payload injects the internal `payload-preferences`,
 * `payload-locked-documents` and `payload-migrations` tables, so admin
 * preferences and migrations keep working. Registering last also wraps any
 * collections other plugins added.
 */
const COLLECTION_WRITE_OPS = new Set(["create", "update", "delete"]);
const GLOBAL_WRITE_OPS = new Set(["update", "restoreVersion"]);

export type DemoModePluginOptions = {
  enabled: boolean;
  /** Collection slugs whose `update` operations stay allowed (auth/session writes). */
  allowWritesTo?: string[];
};

export function demoMode(options: DemoModePluginOptions): Plugin {
  const { enabled, allowWritesTo = [] } = options;

  if (!enabled) {
    return (config) => config;
  }

  const deny = () => false;

  const blockCollection: (
    slug: string,
    exempt: boolean,
  ) => CollectionBeforeOperationHook =
    (slug, exempt) =>
    ({ operation }) => {
      if (
        COLLECTION_WRITE_OPS.has(operation) &&
        (!exempt || operation !== "update")
      ) {
        throw new APIError(
          `Demo mode: ${operation} on "${slug}" is disabled.`,
          403,
        );
      }
    };

  const blockGlobal: GlobalBeforeOperationHook = ({ operation }) => {
    if (GLOBAL_WRITE_OPS.has(operation)) {
      throw new APIError("Demo mode: writes are disabled.", 403);
    }
  };

  return (config: Config): Config => ({
    ...config,
    collections: (config.collections ?? []).map(
      (collection): CollectionConfig => {
        const exempt = allowWritesTo.includes(collection.slug);
        return {
          ...collection,
          lockDocuments: false,
          access: {
            ...collection.access,
            create: deny,
            update: deny,
            delete: deny,
          },
          hooks: {
            ...collection.hooks,
            beforeOperation: [
              ...(collection.hooks?.beforeOperation ?? []),
              blockCollection(collection.slug, exempt),
            ],
          },
        };
      },
    ),
    globals: (config.globals ?? []).map((global): GlobalConfig => {
      return {
        ...global,
        access: {
          ...global.access,
          update: deny,
        },
        hooks: {
          ...global.hooks,
          beforeOperation: [
            ...(global.hooks?.beforeOperation ?? []),
            blockGlobal,
          ],
        },
      };
    }),
  });
}
