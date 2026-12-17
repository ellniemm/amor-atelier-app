import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/pembukuan/:path*",
    "/orders/:path*",
    "/daily-log/:path*",
    "/daily-report/:path*",
    "/api/pembukuan/:path*",
    "/api/orders/:path*",
    "/api/daily-log/:path*",
    "/api/report/:path*",
    "/api/daily-report/:path*",
  ],
};
