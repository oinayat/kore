import createKoreIconSvg from "@/components/brand/icon-svg";
import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={createKoreIconSvg()} width={64} height={64} alt="Kore" />,
    {
      ...size,
    },
  );
}
