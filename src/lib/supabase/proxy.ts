
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type UserRole = "student" | "owner" | "regional_admin";

const ROLE_DESTINATIONS: Record<UserRole, string> = {
  student: "/discover",
  owner: "/owner",
  regional_admin: "/admin",
};

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });

          Object.entries(headers).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value);
          });
        },
      },
    }
  );

  // Validate and refresh the user's session.
  const { data, error } = await supabase.auth.getClaims();

  const userId = !error ? data?.claims?.sub : undefined;

  const pathname = request.nextUrl.pathname;

  const isOwnerRoute = pathname.startsWith("/owner");
  const isAdminRoute = pathname.startsWith("/admin");

  // Public routes do not need role checks.
  if (!isOwnerRoute && !isAdminRoute) {
    return supabaseResponse;
  }

  // Protect owner and admin routes from unauthenticated visitors.
  if (!userId) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";

    return NextResponse.redirect(loginUrl);
  }

  // Fetch the actual role from the database.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  if (profileError || !profile) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  const role = profile.role as UserRole;

  if (!ROLE_DESTINATIONS[role]) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  // Redirect users away from dashboards belonging to other roles.
  if (isOwnerRoute && role !== "owner") {
    const destination = request.nextUrl.clone();
    destination.pathname = ROLE_DESTINATIONS[role];
    destination.search = "";
    return NextResponse.redirect(destination);
  }

  if (isAdminRoute && role !== "regional_admin") {
    const destination = request.nextUrl.clone();
    destination.pathname = ROLE_DESTINATIONS[role];
    destination.search = "";
    return NextResponse.redirect(destination);
  }

  return supabaseResponse;
}
