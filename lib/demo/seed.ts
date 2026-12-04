/**
 * Professional fictional seed for Demo Mode.
 * Expand when the main product screens/routes are defined.
 */

export type DemoSaleCampaign = {
  id: string;
  name: string;
  status: "draft" | "scheduled" | "active" | "ended";
  discountPercent: number;
  startsAt: string;
  endsAt: string;
  storeName: string;
};

export type DemoSeed = {
  campaigns: DemoSaleCampaign[];
  companyName: string;
};

export const DEMO_SEED: DemoSeed = {
  companyName: "Northline Outfitters",
  campaigns: [
    {
      id: "cmp-1001",
      name: "Spring Essentials Sale",
      status: "active",
      discountPercent: 20,
      startsAt: "2026-03-01T00:00:00.000Z",
      endsAt: "2026-03-15T23:59:59.000Z",
      storeName: "Northline Outfitters",
    },
    {
      id: "cmp-1002",
      name: "Weekend Flash — Accessories",
      status: "scheduled",
      discountPercent: 15,
      startsAt: "2026-03-21T00:00:00.000Z",
      endsAt: "2026-03-23T23:59:59.000Z",
      storeName: "Northline Outfitters",
    },
    {
      id: "cmp-1003",
      name: "Clearance — Winter Layers",
      status: "ended",
      discountPercent: 35,
      startsAt: "2026-01-10T00:00:00.000Z",
      endsAt: "2026-01-31T23:59:59.000Z",
      storeName: "Northline Outfitters",
    },
  ],
};

export function getInitialDemoSeed(): DemoSeed {
  return structuredClone(DEMO_SEED);
}
