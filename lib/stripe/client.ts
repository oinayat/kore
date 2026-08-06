import "server-only"; // Enforces server-only usage
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is not defined in environment variables");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  // CRITICAL: Pin the API version to prevent breaking changes
  apiVersion: "2026-07-29.dahlia",
  typescript: true,
});

export default stripe;
