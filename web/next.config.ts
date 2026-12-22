import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // admin.vinoargentino.es serves the static admin panel from /public.
  // beforeFiles so it wins over the storefront page at "/".
  async rewrites() {
    const adminHost = [{ type: "host" as const, value: "admin.vinoargentino.es" }];
    return {
      beforeFiles: [
        { source: "/", has: adminHost, destination: "/admin.html" },
        { source: "/login", has: adminHost, destination: "/login.html" },
      ],
    };
  },
  images: {
    // Bottle photos live in the public Supabase storage bucket.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pzzbvinbyzaxrshlmlcn.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
