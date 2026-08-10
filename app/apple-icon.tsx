import createKoreIconSvg from "@/components/brand/icon-svg";
import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={createKoreIconSvg()} width={180} height={180} alt="Kore" />,
    {
      ...size,
    },
  );
}
