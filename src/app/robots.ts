import type { MetadataRoute } from "next";

import { SITE_URL } from "@/shared/seo/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // /test는 운영에서 404라 Disallow로 경로를 알릴 필요가 없다.
    rules: { userAgent: "*", allow: "/" },
    host: SITE_URL,
  };
}
