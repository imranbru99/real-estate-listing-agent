import { redirect } from "next/navigation";

export function withQuery(path: string, key: string, code: string) {
  const [pathname, search = ""] = path.split("?");
  const params = new URLSearchParams(search);
  params.set(key, code);
  return `${pathname}?${params.toString()}`;
}

export function fail(path: string, code: string): never {
  redirect(withQuery(path, "error", code));
}

export function ok(path: string, code: string): never {
  redirect(withQuery(path, "notice", code));
}
