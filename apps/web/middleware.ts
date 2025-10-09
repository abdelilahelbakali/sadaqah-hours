import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  publicRoutes: [
    "/",
    "/help",
    "/onboarding",
    "/sign-in(.*)",
    "/sign-up(.*)",
  ],
});

export const config = {
  matcher: [
    // protect everything in app/ except _next/static, _next/image, assets
    "/((?!_next/static|_next/image|favicon.ico|assets/).*)",
  ],
};
