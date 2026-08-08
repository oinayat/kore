import { getPayload } from "payload";
import config from "@payload-config";

import type { Header, Footer } from "@/payload-types";

async function getPayloadClient() {
  return getPayload({ config });
}

export async function getHeader(): Promise<Header> {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "header", depth: 1 });
}

export async function getFooter(): Promise<Footer> {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "footer", depth: 1 });
}
