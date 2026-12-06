import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes the Supabase session cookie on every request and blocks
// unauthenticated access to admin routes (the real authorization check still
// happens at the database via RLS — this is just the UX-level gate).
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
                {
                      cookies: {
                              getAll() {
                                        return request.cookies.getAll();
                                                },
                                                        setAll(cookiesToSet) {
                                                                  cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                                                                            response = NextResponse.next({ request });
                                                                                      cookiesToSet.forEach(({ name, value, options }) =>
                                                                                                  response.cookies.set(name, value, options)
                                                                                                            );
                                                                                                                    },
                                                                                                                          },
                                                                                                                              }
                                                                                                                                );

                                                                                                                                  const {
                                                                                                                                      data: { user },
                                                                                                                                        } = await supabase.auth.getUser();

                                                                                                                                          const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
                                                                                                                                            const isLoginRoute = request.nextUrl.pathname === "/admin/login";

                                                                                                                                              if (isAdminRoute && !isLoginRoute && !user) {
                                                                                                                                                  const redirectUrl = new URL("/admin/login", request.url);
                                                                                                                                                      redirectUrl.searchParams.set("next", request.nextUrl.pathname);
                                                                                                                                                          return NextResponse.redirect(redirectUrl);
                                                                                                                                                            }

                                                                                                                                                              // Deliberately not redirecting an already-authenticated user away from
                                                                                                                                                                // /admin/login: a signed-in user with no profiles row (not yet provisioned
                                                                                                                                                                  // as staff/admin) must still be able to reach the login page — the
                                                                                                                                                                    // protected layout shows a clear message instead of bouncing them back
                                                                                                                                                                      // here, so redirecting on this side too would loop the two forever.

                                                                                                                                                                        return response;
                                                                                                                                                                        }

                                                                                                                                                                        export const config = {
                                                                                                                                                                          matcher: ["/admin/:path*"],
                                                                                                                                                                          };
                                                                                                                                                                          