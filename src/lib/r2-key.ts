export function r2KeyFromUrl(url: string): string {
  const pathname =
    url.startsWith("http://") || url.startsWith("https://")
      ? new URL(url).pathname
      : url;
  return pathname.split("/").filter(Boolean).pop() ?? "";
}
