import { ImageResponse } from "next/og";
import { iconArt } from "@/lib/iconArt";

export async function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }];
}

export async function GET(
  _req: Request,
  ctx: RouteContext<"/icons/[size]">
) {
  const { size } = await ctx.params;
  const n = Number(size) || 192;
  return new ImageResponse(iconArt(n, false), { width: n, height: n });
}
