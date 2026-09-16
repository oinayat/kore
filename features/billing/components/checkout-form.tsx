import { Button } from "@/components/ui/button";
import { formatMinorAmount } from "@/lib/currency";

import { checkoutAction } from "../actions";

type CheckoutFormProps = {
  programmeId: number;
  /** Programme price in minor units (US cents), from the CMS. */
  price: number;
};

export default function CheckoutForm({
  programmeId,
  price,
}: CheckoutFormProps) {
  return (
    <form action={checkoutAction.bind(null, programmeId)}>
      <Button type="submit" size="lg">
        {price > 0 ? `Purchase for ${formatMinorAmount(price)}` : "Purchase"}
      </Button>
    </form>
  );
}
