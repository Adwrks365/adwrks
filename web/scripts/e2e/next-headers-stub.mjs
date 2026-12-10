import { cookieJar } from "./leads-crm-state.mjs";

export async function cookies() {
  return {
    get(name) {
      const v = cookieJar.get(name);
      return v ? { value: v } : undefined;
    },
    set(name, value) {
      cookieJar.set(name, value);
    },
  };
}