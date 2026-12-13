import { useWatch } from "react-hook-form";
import { productFormMessages as messages } from "../messages";
import type { PriceMarginProps } from "../properties";
import { formatMargin } from "../product-form.utils";

export function PriceMargin({ control }: PriceMarginProps) {
  const costPrice = useWatch({ control, name: "costPrice" });
  const sellingPrice = useWatch({ control, name: "sellingPrice" });
  const margin = formatMargin(costPrice, sellingPrice);

  return <p className="price-margin">{margin === null ? messages.marginEmpty : messages.margin(margin)}</p>;
}
