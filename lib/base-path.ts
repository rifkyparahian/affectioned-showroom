/**
 * The page is served at affectioned.com/profile: the storefront rewrites
 * /profile/* to this app. Next applies it to routes and /_next assets; plain
 * <img> / metadata paths to files in public/ must prefix it by hand.
 */
export const BASE_PATH = "/profile";
