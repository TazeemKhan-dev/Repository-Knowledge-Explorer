import { cookies } from "next/headers";

const ADMIN_COOKIE = "admin-auth";

export function clearAdminSession() {
  const cookieStore = cookies();
  cookieStore.set(ADMIN_COOKIE, "", {
    path: "/",
    expires: new Date(0),
  });
}
