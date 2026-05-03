import { NextResponse, type NextRequest, type NextFetchEvent } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const hasClerk =
  !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!process.env.CLERK_SECRET_KEY;

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/listing/(.*)",
  "/api/stripe/webhook",
  "/api/qr/(.*)",
  "/pricing",
  "/manifesto",
]);

const withClerk = clerkMiddleware((auth, req) => {
  if (!isPublicRoute(req)) auth().protect();
});

export default function middleware(req: NextRequest, evt: NextFetchEvent) {
  if (hasClerk) return withClerk(req, evt);

  // No Clerk keys: render the marketing site, redirect anything authed to /.
  if (isPublicRoute(req) || req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/", req.url));
}

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
