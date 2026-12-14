ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS driver_receipt_amount numeric;
COMMENT ON COLUMN public.orders.driver_receipt_amount IS 'Store receipt amount (before tax) entered by the driver; owner still confirms the final price.';

CREATE OR REPLACE FUNCTION public.get_driver_orders()
RETURNS TABLE(
  id uuid, status public.order_status, created_at timestamptz,
  store_name text, store_address text,
  customer_name text, customer_phone text,
  delivery_address text, delivery_city text, delivery_postal_code text, delivery_instructions text,
  delivery_type text, delivery_scheduled_at timestamptz, delivery_window text,
  payment_method text, amount_to_collect numeric, receipt_amount numeric, items jsonb
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
#variable_conflict use_column
BEGIN
  IF NOT (public.has_role(auth.uid(), 'driver') OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'not_authorized' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT o.id, o.status, o.created_at,
    s.name, s.address,
    p.full_name, p.phone,
    o.delivery_address, o.delivery_city, o.delivery_postal_code, o.delivery_instructions,
    o.delivery_type, o.delivery_scheduled_at, o.delivery_window,
    o.payment_method,
    CASE WHEN o.payment_method = 'cod' AND COALESCE(o.payment_status, 'pending') <> 'captured'
         THEN COALESCE(o.final_total, o.total) END,
    o.driver_receipt_amount,
    COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'name', oi.product_name, 'quantity', oi.quantity,
        'substituted_name', oi.substituted_name, 'store_note', oi.store_note
      ) ORDER BY oi.created_at, oi.id)
      FROM public.order_items oi WHERE oi.order_id = o.id
    ), '[]'::jsonb)
  FROM public.orders o
  LEFT JOIN public.stores s ON s.id = o.store_id
  LEFT JOIN public.profiles p ON p.id = o.user_id
  WHERE COALESCE(o.status, 'pending') IN ('pending', 'confirmed', 'preparing', 'out_for_delivery')
    AND COALESCE(o.payment_status, 'pending') NOT IN ('awaiting_payment', 'failed', 'cancelled', 'canceled')
  ORDER BY o.created_at ASC, o.id ASC;
END;
$$;

CREATE OR REPLACE FUNCTION public.driver_set_order_status(_order_id uuid, _status public.order_status)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'driver') OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'not_authorized' USING ERRCODE = '42501';
  END IF;
  IF _status NOT IN ('out_for_delivery', 'delivered') THEN
    RAISE EXCEPTION 'Drivers can only mark an order on the way or delivered';
  END IF;
  UPDATE public.orders o SET status = _status
  WHERE o.id = _order_id
    AND COALESCE(o.status, 'pending') IN ('pending', 'confirmed', 'preparing', 'out_for_delivery')
    AND COALESCE(o.payment_status, 'pending') NOT IN ('awaiting_payment', 'failed', 'cancelled', 'canceled');
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order is not a current order';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.driver_set_receipt_amount(_order_id uuid, _amount numeric)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT (public.has_role(auth.uid(), 'driver') OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'not_authorized' USING ERRCODE = '42501';
  END IF;
  IF _amount IS NULL OR _amount <= 0 OR _amount > 100000 THEN
    RAISE EXCEPTION 'Enter a valid purchase amount';
  END IF;
  UPDATE public.orders o SET driver_receipt_amount = round(_amount, 2)
  WHERE o.id = _order_id
    AND COALESCE(o.status, 'pending') IN ('pending', 'confirmed', 'preparing', 'out_for_delivery')
    AND COALESCE(o.payment_status, 'pending') NOT IN ('awaiting_payment', 'failed', 'cancelled', 'canceled');
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order is not a current order';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_driver_orders() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.driver_set_order_status(uuid, public.order_status) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.driver_set_receipt_amount(uuid, numeric) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_driver_orders() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.driver_set_order_status(uuid, public.order_status) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.driver_set_receipt_amount(uuid, numeric) TO authenticated, service_role;