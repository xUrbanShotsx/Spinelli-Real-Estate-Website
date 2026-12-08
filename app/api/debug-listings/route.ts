import { NextResponse } from "next/server";

export async function GET() {
  const BASE = "https://api.agentboxcrm.com.au";
  const headers = {
    "X-Client-ID": process.env.AGENTBOX_CLIENT_ID!,
    "X-API-Key": process.env.AGENTBOX_API_KEY!,
    Accept: "application/json",
  };

  try {
    // All available listings, no filters
    const url1 = `${BASE}/listings?version=2&include=mainImage&filter[status]=Available&limit=50`;
    const res1 = await fetch(url1, { headers, cache: "no-store" });
    const data1 = await res1.json();

    // For Sale specifically
    const url2 = `${BASE}/listings?version=2&include=mainImage&filter[type]=Sale&filter[status]=Available&limit=50`;
    const res2 = await fetch(url2, { headers, cache: "no-store" });
    const data2 = await res2.json();

    const listings1 = data1?.response?.listings ?? [];
    const listings2 = data2?.response?.listings ?? [];

    return NextResponse.json({
      credentials: {
        clientId: process.env.AGENTBOX_CLIENT_ID ? "SET" : "MISSING",
        apiKey: process.env.AGENTBOX_API_KEY ? "SET" : "MISSING",
      },
      allAvailable: {
        httpStatus: res1.status,
        totalItems: data1?.response?.items,
        count: listings1.length,
        propertyTypes: [...new Set(listings1.map((l: Record<string, unknown>) => (l.property as Record<string, unknown>)?.type))],
        listingTypes: [...new Set(listings1.map((l: Record<string, unknown>) => l.type))],
        statuses: [...new Set(listings1.map((l: Record<string, unknown>) => l.status))],
        sample: listings1.slice(0, 3).map((l: Record<string, unknown>) => ({
          id: l.id,
          type: l.type,
          status: l.status,
          propertyType: (l.property as Record<string, unknown>)?.type,
          headline: l.mainHeadline,
        })),
      },
      forSale: {
        httpStatus: res2.status,
        totalItems: data2?.response?.items,
        count: listings2.length,
        propertyTypes: [...new Set(listings2.map((l: Record<string, unknown>) => (l.property as Record<string, unknown>)?.type))],
        sample: listings2.slice(0, 5).map((l: Record<string, unknown>) => ({
          id: l.id,
          type: l.type,
          status: l.status,
          propertyType: (l.property as Record<string, unknown>)?.type,
          headline: l.mainHeadline,
          suburb: ((l.property as Record<string, unknown>)?.address as Record<string, unknown>)?.suburb,
        })),
      },
      rawResponseKeys: data1?.response ? Object.keys(data1.response) : "no response key",
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
