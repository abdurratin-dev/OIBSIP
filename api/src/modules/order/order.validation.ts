/**
 * Order module — Validation rules for order requests.
 * Manual JavaScript/TypeScript validation — no Zod library.
 */
import { isValidObjectId } from "../../shared/validators/common.validator.js";

/**
 * Validates order placement request body.
 */
export function placeOrderInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;

  if (!Array.isArray(d.items) || d.items.length === 0) {
    errors.items = "At least one order item is required";
  } else {
    for (let i = 0; i < d.items.length; i++) {
      const item = d.items[i];
      const prefix = `items[${i}]`;

      if (!item || typeof item !== "object") {
        errors[prefix] = "Invalid order item";
        continue;
      }

      const it = item as Record<string, unknown>;

      if (!isValidObjectId(it.baseId)) {
        errors[`${prefix}.baseId`] = "Valid base ID is required";
      }
      if (!isValidObjectId(it.sauceId)) {
        errors[`${prefix}.sauceId`] = "Valid sauce ID is required";
      }
      if (!isValidObjectId(it.cheeseId)) {
        errors[`${prefix}.cheeseId`] = "Valid cheese ID is required";
      }

      if (
        typeof it.quantity !== "number" ||
        !Number.isInteger(it.quantity) ||
        it.quantity < 1
      ) {
        errors[`${prefix}.quantity`] = "Quantity must be a positive integer";
      }

      if (it.vegetableIds !== undefined) {
        if (!Array.isArray(it.vegetableIds)) {
          errors[`${prefix}.vegetableIds`] = "Vegetable IDs must be an array";
        } else {
          for (const vid of it.vegetableIds) {
            if (!isValidObjectId(vid)) {
              errors[`${prefix}.vegetableIds`] = "Invalid vegetable ID";
              break;
            }
          }
        }
      }
    }
  }

  if (d.deliveryAddress) {
    const addr = d.deliveryAddress as Record<string, unknown>;
    if (addr.street && typeof addr.street !== "string") {
      errors["deliveryAddress.street"] = "Street must be a string";
    }
    if (addr.city && typeof addr.city !== "string") {
      errors["deliveryAddress.city"] = "City must be a string";
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validates order status update request body.
 */
export function updateOrderStatusInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;
  const validStatuses = [
    "Order Received",
    "In Kitchen",
    "Sent to Delivery",
  ];

  if (!d.status || typeof d.status !== "string") {
    errors.status = "Status is required";
  } else if (!validStatuses.includes(d.status)) {
    errors.status = `Invalid status. Must be one of: ${validStatuses.join(", ")}`;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
