const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export function withBase(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export const storeUrl =
  "https://chromewebstore.google.com/detail/crumbs-page-outline-markd/galemnojdnjhconjmcgnmmdadildchoi";

export function installUrl(
  path: string,
  placement: "header" | "hero" | "closing",
) {
  const campaign =
    path === withBase("/")
      ? "landing_page"
      : path === withBase("/features/")
        ? "features_page"
        : "site";
  return `${storeUrl}?utm_source=crumbs-app&utm_medium=website&utm_campaign=${campaign}&utm_content=${placement}_install`;
}
