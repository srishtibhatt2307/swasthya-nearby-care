import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import {
  Stethoscope,
  Search,
  Filter,
  X,
  RotateCcw,
  Sparkles,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { dataService } from "@/lib/data-service";
import type { Doctor, Hospital } from "@/lib/sample-data";
import { DoctorCard } from "@/components/cards/DoctorCard";

export const Route = createFileRoute("/doctors/")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      q: (search.q as string) || "",
      spec: (search.spec as string) || "all",
      freeOnly: (search.freeOnly as boolean) || false,
      avail: (search.avail as string) || "all",
    };
  },
  component: DoctorsPage,
});

function DoctorsPage() {
  const { t } = useTranslation();
  const searchParams = useSearch({ from: "/doctors/" });

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters state
  const [query, setQuery] = useState(searchParams.q || "");
  const [selectedSpec, setSelectedSpec] = useState(searchParams.spec || "all");
  const [selectedHospital, setSelectedHospital] = useState("all");
  const [availFilter, setAvailFilter] = useState(searchParams.avail || "all");
  const [freeOnly, setFreeOnly] = useState(searchParams.freeOnly || false);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  useEffect(() => {
    Promise.all([dataService.getDoctors(), dataService.getHospitals()]).then(
      ([dList, hList]) => {
        setDoctors(dList);
        setHospitals(hList);
        setIsLoading(false);
      }
    );
  }, []);

  const specializations = [
    { id: "all", label: t("filters.allSpecs") },
    { id: "general_physician", label: t("spec.general_physician") },
    { id: "gynaecologist", label: t("spec.gynaecologist") },
    { id: "paediatrician", label: t("spec.paediatrician") },
    { id: "dentist", label: t("spec.dentist") },
    { id: "eye_specialist", label: t("spec.eye_specialist") },
    { id: "dermatologist", label: t("spec.dermatologist") },
    { id: "cardiologist", label: t("spec.cardiologist") },
    { id: "orthopaedic", label: t("spec.orthopaedic") },
    { id: "ent", label: t("spec.ent") },
    { id: "surgeon", label: t("spec.surgeon") },
  ];

  const todayIndex = new Date().getDay();

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      // Query match
      if (query.trim()) {
        const q = query.toLowerCase().trim();
        const hosp = hospitals.find((h) => h.id === doc.hospital_id);
        const specTrans = t(`spec.${doc.specialization}` as TranslationKey).toLowerCase();
        const matches =
          doc.full_name.toLowerCase().includes(q) ||
          doc.specialization.toLowerCase().includes(q) ||
          specTrans.includes(q) ||
          doc.bio.toLowerCase().includes(q) ||
          (hosp && hosp.name.toLowerCase().includes(q)) ||
          (hosp && hosp.town.toLowerCase().includes(q));
        if (!matches) return false;
      }

      // Specialization match
      if (selectedSpec !== "all" && doc.specialization !== selectedSpec) {
        return false;
      }

      // Hospital match
      if (selectedHospital !== "all" && doc.hospital_id !== selectedHospital) {
        return false;
      }

      // Free only
      if (freeOnly && doc.fee > 0) {
        return false;
      }

      // Availability match
      if (availFilter === "today" && !doc.consultation_days.includes(todayIndex)) {
        return false;
      }

      return true;
    });
  }, [doctors, hospitals, query, selectedSpec, selectedHospital, freeOnly, availFilter, todayIndex]);

  const clearAllFilters = () => {
    setQuery("");
    setSelectedSpec("all");
    setSelectedHospital("all");
    setAvailFilter("all");
    setFreeOnly(false);
  };

  const hasActiveFilters =
    query.trim() !== "" ||
    selectedSpec !== "all" ||
    selectedHospital !== "all" ||
    availFilter !== "all" ||
    freeOnly;

  return (
    <div className="container-page py-8 space-y-6">
      {/* Header title */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider">
          <Stethoscope className="h-4 w-4" />
          <span>{t("doctors.title")}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-foreground font-display">
              {t("doctors.title")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {t("doctors.subtitle")}
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("doctors.searchPlaceholder")}
              className="pl-10 py-5 text-sm sm:text-base bg-muted/40"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <Button
            variant="outline"
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="md:hidden flex items-center justify-between font-semibold"
          >
            <span className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-primary" />
              {t("filters.title")}
            </span>
            {hasActiveFilters && (
              <Badge className="bg-primary text-primary-foreground h-5 px-1.5 text-xs">
                Active
              </Badge>
            )}
          </Button>
        </div>

        {/* Filter row */}
        <div
          className={`${
            showFiltersMobile ? "block" : "hidden"
          } md:grid md:grid-cols-4 gap-3 pt-2 border-t border-border/60`}
        >
          {/* 1. Specialization */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              {t("filters.specialization")}
            </label>
            <Select value={selectedSpec} onValueChange={setSelectedSpec}>
              <SelectTrigger className="w-full h-9 text-xs sm:text-sm">
                <SelectValue placeholder="All specializations" />
              </SelectTrigger>
              <SelectContent>
                {specializations.map((spec) => (
                  <SelectItem key={spec.id} value={spec.id}>
                    {spec.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 2. Hospital Filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              {t("book.filterHospital")}
            </label>
            <Select value={selectedHospital} onValueChange={setSelectedHospital}>
              <SelectTrigger className="w-full h-9 text-xs sm:text-sm">
                <SelectValue placeholder="All hospitals" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("book.anyHospital")}</SelectItem>
                {hospitals.map((h) => (
                  <SelectItem key={h.id} value={h.id}>
                    {h.name} ({h.town})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 3. Availability Filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              {t("filters.availability")}
            </label>
            <Select value={availFilter} onValueChange={setAvailFilter}>
              <SelectTrigger className="w-full h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Any day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("avail.any")}</SelectItem>
                <SelectItem value="today">{t("avail.today")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 4. Free Consultation Toggle */}
          <div className="flex items-end pb-0.5">
            <button
              onClick={() => setFreeOnly(!freeOnly)}
              className={`w-full h-9 px-3 rounded-lg border text-xs sm:text-sm font-semibold flex items-center justify-between transition-colors ${
                freeOnly
                  ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                  : "bg-background border-input hover:bg-muted text-foreground"
              }`}
            >
              <span>{t("filters.feeFree")}</span>
              <span
                className={`h-4 w-4 rounded flex items-center justify-center border ${
                  freeOnly ? "bg-emerald-600 border-emerald-600 text-white" : "border-muted-foreground"
                }`}
              >
                {freeOnly && <Check className="h-3 w-3 stroke-[3]" />}
              </span>
            </button>
          </div>
        </div>

        {/* Filter tags & Clear button */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/50 text-xs">
            <span className="text-muted-foreground font-medium">
              {t("doctors.count", { n: filteredDoctors.length })}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="h-7 text-xs text-destructive hover:bg-destructive/10 gap-1 font-semibold"
            >
              <RotateCcw className="h-3 w-3" />
              {t("common.clearFilters")}
            </Button>
          </div>
        )}
      </div>

      {/* Main Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-muted/60 animate-pulse border border-border" />
          ))}
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-border p-12 text-center space-y-4 bg-card">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground mx-auto">
            <Stethoscope className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold font-display text-foreground">
              {t("doctors.empty.title")}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              {t("doctors.empty.text")}
            </p>
          </div>
          <Button onClick={clearAllFilters} variant="outline" className="font-semibold">
            {t("common.clearFilters")}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doc) => {
            const hosp = hospitals.find((h) => h.id === doc.hospital_id);
            return <DoctorCard key={doc.id} doctor={doc} hospital={hosp} />;
          })}
        </div>
      )}
    </div>
  );
}
