export function publicAssetUrl(path) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) {
    return path;
  }

  const base = import.meta.env.BASE_URL;
  const basePath = base.replace(/^\/+/, "");
  const relativePath = path.replace(/^\/+/, "");
  const assetPath = relativePath.startsWith(basePath)
    ? relativePath.slice(basePath.length)
    : relativePath;

  return `${base}${assetPath}`;
}
