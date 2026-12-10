import { notFound } from "next/navigation";
import {
  residentialSaleProperties,
  soldProperties,
  residentialRentProperties,
  commercialProperties,
  businessListings,
} from "@/lib/data";
import { fetchListing, mapListing } from "@/lib/zenu";
import EnquiryPage from "./EnquiryPage";
import type { Property } from "@/lib/types";

const staticProperties = [
  ...residentialSaleProperties,
  ...soldProperties,
  ...residentialRentProperties,
  ...commercialProperties,
  ...businessListings,
];

export const dynamicParams = true;

export function generateStaticParams() {
  return staticProperties.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let property: Property | undefined = staticProperties.find((p) => p.id === id);
  if (!property) {
    try { property = mapListing(await fetchListing(id)); } catch {}
  }
  if (!property) return {};
  return {
    title: `Enquire — ${property.address}, ${property.suburb} | Spinelli Real Estate`,
  };
}

export default async function PropertyEnquirePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let property: Property | undefined = staticProperties.find((p) => p.id === id);
  if (!property) {
    try { property = mapListing(await fetchListing(id)); } catch {}
  }
  if (!property) notFound();
  return <EnquiryPage property={property} />;
}
