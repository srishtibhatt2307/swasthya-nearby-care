import { describe, expect, it } from "vitest";
import { calculateDistanceKm } from "@/lib/location-context";
import { en } from "@/lib/i18n/en";
import { hi } from "@/lib/i18n/hi";
import { cg } from "@/lib/i18n/cg";
import { SAMPLE_HOSPITALS, SAMPLE_DOCTORS } from "@/lib/sample-data";
import { dataService } from "@/lib/data-service";

describe("Sehat Saathi Core Logic", () => {
  it("verifies Sehat Saathi brand name consistency across all languages", () => {
    expect(en["app.name"]).toBe("Sehat Saathi");
    expect(hi["app.name"]).toBe("सेहत साथी");
    expect(cg["app.name"]).toBe("सेहत साथी");
  });

  it("calculates geographical distance accurately in kilometres", () => {
    // Raipur (21.256, 81.629) to Abhanpur (21.052, 81.748) is ~26 km
    const dist = calculateDistanceKm(21.256, 81.629, 21.052, 81.748);
    expect(dist).toBeGreaterThan(20);
    expect(dist).toBeLessThan(30);
  });

  it("verifies i18n dictionary completeness for Hindi and Chhattisgarhi", () => {
    const enKeys = Object.keys(en);
    expect(enKeys.length).toBeGreaterThan(300);

    // Every key in English must be present in Hindi
    enKeys.forEach((key) => {
      expect((hi as any)[key], `Missing Hindi translation for key "${key}"`).toBeDefined();
    });

    // Chhattisgarhi dialect should have keys
    expect(Object.keys(cg).length).toBeGreaterThan(300);
  });

  it("loads 14 sample Chhattisgarh health centres and 18 doctors", () => {
    expect(SAMPLE_HOSPITALS.length).toBe(14);
    expect(SAMPLE_DOCTORS.length).toBe(18);

    // Verify all doctors belong to an existing hospital
    const hospitalIds = new Set(SAMPLE_HOSPITALS.map((h) => h.id));
    SAMPLE_DOCTORS.forEach((doc) => {
      expect(hospitalIds.has(doc.hospital_id)).toBe(true);
    });
  });

  it("generates available slots for consultation days", async () => {
    const doctor = SAMPLE_DOCTORS[0]; // Dr. Sunita Verma, days: Mon-Sat
    // Pick upcoming Monday
    const monday = "2026-11-23";
    const slots = await dataService.getAvailableSlots(doctor.id, monday);
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toHaveProperty("slot_start");
    expect(slots[0]).toHaveProperty("is_available");
  });
});
