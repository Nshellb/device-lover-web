import type { Metadata } from "next";
import { connection } from "next/server";

import { DeviceSpecificationPage } from "@/features/devices/ui/device-specification-page";
import { getHome } from "@/server/devices/api";
import { toDevice } from "@/features/devices/api/adapters";

async function getLatestDevices() {
  // 빌드 때 미리 만들지 않고 요청 때 렌더링한다. 미리 만들면 `next build`가 API를 불러서, 빌드 환경이
  // API에 닿아야 하고(CI·Docker 빌드 실패) API보다 먼저 배포할 수 없다. API 응답은 apiFetch의
  // revalidate(60초)로 캐시되므로 요청마다 API를 부르지는 않는다.
  await connection();
  const home = await getHome();
  return home.devices.map(toDevice);
}

export async function generateMetadata(): Promise<Metadata> {
  const devices = await getLatestDevices();

  if (devices.length === 0) return {};

  const deviceNames = devices.map((device) => device.name).join(" vs ");
  const title = `${deviceNames} 스펙 비교`;
  const description = `${deviceNames}, 가장 최근에 출시된 스마트폰의 주요 사양과 차이점을 한눈에 비교합니다.`;

  return {
    title: { absolute: `${title} | Device Lover` },
    description,
    openGraph: { title, description },
  };
}

export default async function Home() {
  const devices = await getLatestDevices();

  if (devices.length === 0) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-24 text-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          아직 등록된 기기가 없습니다. 잠시 후 다시 확인해주세요.
        </p>
      </main>
    );
  }

  return <DeviceSpecificationPage devices={devices} latest />;
}
