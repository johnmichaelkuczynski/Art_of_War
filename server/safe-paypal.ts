import { Request, Response } from "express";

const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET } = process.env;
const isPayPalConfigured = !!(PAYPAL_CLIENT_ID && PAYPAL_CLIENT_SECRET);

if (isPayPalConfigured) {
  console.log("PayPal configured successfully");
} else {
  console.warn("PayPal not configured - payment functionality disabled");
}

export async function createPaypalOrder(req: Request, res: Response) {
  if (!isPayPalConfigured) {
    return res.status(503).json({ error: "Payment system not configured" });
  }
  try {
    const accessToken = await getPayPalAccessToken();
    const { amount, currency = "USD" } = req.body;
    const response = await fetch("https://api-m.sandbox.paypal.com/v2/checkout/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{ amount: { currency_code: currency, value: amount } }],
      }),
    });
    const order = await response.json();
    return res.json(order);
  } catch (error: any) {
    console.error("PayPal order creation failed:", error);
    return res.status(500).json({ error: "Payment system error" });
  }
}

export async function capturePaypalOrder(req: Request, res: Response) {
  if (!isPayPalConfigured) {
    return res.status(503).json({ error: "Payment system not configured" });
  }
  try {
    const { orderID } = req.params;
    const accessToken = await getPayPalAccessToken();
    const response = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderID}/capture`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });
    const result = await response.json();
    return res.json(result);
  } catch (error: any) {
    console.error("PayPal order capture failed:", error);
    return res.status(500).json({ error: "Payment system error" });
  }
}

export async function loadPaypalDefault(req: Request, res: Response) {
  return res.json({
    clientId: PAYPAL_CLIENT_ID || null,
    configured: isPayPalConfigured,
  });
}

export async function verifyPaypalTransaction(orderID: string): Promise<boolean> {
  if (!isPayPalConfigured) return false;
  try {
    const accessToken = await getPayPalAccessToken();
    const response = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderID}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const order = await response.json();
    return order.status === "COMPLETED";
  } catch {
    return false;
  }
}

async function getPayPalAccessToken(): Promise<string> {
  const credentials = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString("base64");
  const response = await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const data = await response.json() as any;
  return data.access_token;
}
