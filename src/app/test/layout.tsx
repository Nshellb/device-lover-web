import { notFound } from "next/navigation";

// 시안·UI 실험 페이지. 개발 서버(`next dev`)에서만 열고, 운영 빌드에서는 없는 경로처럼 404.
export default function TestLayout({ children }: LayoutProps<"/test">) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
