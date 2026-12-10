import { NextResponse } from "next/server";

export async function GET() {
  const BASE = "https://api.zenu.com.au/api/v1";
  const id = process.env.ZENU_API_ID;
  const token = process.env.ZENU_API_TOKEN;

  if (!id || !token) {
    return NextResponse.json({ error: "ZENU_API_ID or ZENU_API_TOKEN not set" }, { status: 500 });
  }

  const encoded = Buffer.from(`${id}:${token}`).toString("base64");
  const headers = { Authorization: `Basic ${encoded}`, Accept: "application/json" };

  async function hit(label: string, url: string) {
    try {
      const res = await fetch(url, { headers, cache: "no-store" });
      const json = await res.json();
      return { label, status: res.status, success: json.success, pagination: json.pagination, count: (json.data ?? []).length, sample: (json.data ?? []).slice(0, 3), raw: json.success === false ? json : undefined };
    } catch (e) {
      return { label, error: String(e) };
    }
  }

  const [all, forSale, forLease, sold] = await Promise.all([
    hit("all (no filter)", `${BASE}/listings?page[size]=5`),
    hit("for sale (Residential, On Market)", `${BASE}/listings?filter[category]=Residential&filter[method]=Sale&filter[status]=On Market&page[size]=5`),
    hit("for lease (Residential, On Market)", `${BASE}/listings?filter[category]=Residential&filter[method]=Lease&filter[status]=On Market&page[size]=5`),
    hit("sold (Residential, Settled)", `${BASE}/listings?filter[category]=Residential&filter[status]=Settled&page[size]=5`),
  ]);

  return NextResponse.json({
    credentials: { ZENU_API_ID: id ? "SET" : "MISSING", ZENU_API_TOKEN: token ? "SET" : "MISSING" },
    all,
    forSale,
    forLease,
    sold,
  });
}
