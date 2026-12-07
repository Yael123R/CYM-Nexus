"use client";

import { useEffect, useState } from "react";

import type {
  CreateOrderAction,
  CreateOrderActionResult,
} from "@/lib/orders/new-order-types";

import NewOrderForm from "./form";
import OrderResult from "./order-result";

type CreatedOrder = Extract<CreateOrderActionResult, { ok: true }>;

interface NewOrderProps {
  createOrderAction: CreateOrderAction;
}

export default function NewOrder({ createOrderAction }: NewOrderProps) {
  const [created, setCreated] = useState<CreatedOrder | null>(null);

  useEffect(() => {
    if (created) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [created]);

  if (created) {
    return (
      <OrderResult
        order={created.order}
        trackingUrl={created.trackingUrl}
        onReset={() => setCreated(null)}
      />
    );
  }

  return (
    <NewOrderForm
      createOrderAction={createOrderAction}
      onCreated={setCreated}
    />
  );
}
