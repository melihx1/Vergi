import { useSyncExternalStore } from "react";
import { currentPath, navigate } from "./route";

const sub = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
export function usePathname() {
  return useSyncExternalStore(sub, currentPath, () => "/");
}
export function useRouter() {
  return { push: navigate, replace: navigate, back: () => history.back(), refresh: () => {}, prefetch: () => {} };
}
export function useSearchParams() {
  return new URLSearchParams();
}
export function notFound(): never {
  throw new Error("notFound");
}
