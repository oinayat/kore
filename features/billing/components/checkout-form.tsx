import { Button } from "@/components/ui/button";

import { checkoutAction } from "../actions";

type CheckoutFormProps = {
  programmeId: number;
  price: number;
};

export default function CheckoutForm({
  programmeId,
  price,
}: CheckoutFormProps) {
  return (
    <form action={checkoutAction.bind(null, programmeId)}>
      <Button type="submit" size="lg">
        {price > 0 ? `Purchase for $${price.toFixed(2)}` : "Purchase"}
      </Button>
    </form>
  );
}
