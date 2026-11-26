import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import {
  Building2,
  Search,
  Filter,
  Map as MapIcon,
  List as ListIcon,
  X,
  MapPin,
  Check,
  AlertCircle,
  RotateCcw,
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
import { useTranslation } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { dataService } from "@/lib/data-service";
import type { Hospital } from "@/lib/sample-data";
import { HospitalCard } from "@/components/cards/HospitalCard";
import { HospitalsMap } from "@/components/map/HospitalsMap";

export const Route = createFileRoute("/hospitals/")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      q: (search.q as string) || "",
      type: (search.type as string) || "all",
      ownership: (search.ownership as string) || "all",
      distance: (search.distance as string) || "all",
      emergency: (search.emergency as string) || "all",
    };
  },
  component: HospitalsPage,
});

function HospitalsPage() {
  const { t } = useTranslation();
  const { location, getDistanceTo } = useLocation();
  const searchParams = useSearch({ from: "/hospitals/" });

  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters state
  const [query, setQuery] = useState(searchParams.q || "");
  const [typeFilter, setTypeFilter] = useState(searchParams.type || "all");
  const [ownershipFilter, setOwnershipFilter] = useState(searchParams.ownership || "all");
  const [distanceFilter, setDistanceFilter] = useState(searchParams.distance || "all");
  const [emergencyFilter, setEmergencyFilter] = useState(searchParams.emergency || "all");
  const [selectedFacility, setSelectedFacility] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  useEffect(() => {
    dataService.getHospitals().then((list) => {
      setHospitals(list);
      setIsLoading(false);
    });
  }, []);

  const facilityOptions = [
    { id: "all", label: "All Facilities" },
    { id: "emergency", label: "24x7 Emergency" },
    { id: "ambulance", label: "Ambulance" },
    { id: "maternity", label: "Maternity & Delivery" },
    { id: "laboratory", label: "Blood Test / Lab" },
    { id: "xray", label: "X-Ray" },
    { id: "ultrasound", label: "Ultrasound" },
    { id: "pharmacy", label: "Pharmacy" },
    { id: "blood_bank", label: "Blood Bank" },
    { id: "icu", label: "ICU" },
    { id: "surgery", label: "Operation / Surgery" },
    { id: "vaccination", label: "Vaccination" },
    { id: "child_care", label: "Child Care" },
  ];

  // Filtering and sorting
  const filteredHospitals = useMemo(() => {
    return hospitals
      .map((h) => ({
        ...h,
        _distance: getDistanceTo(h.latitude, h.longitude),
      }))
      .filter((h) => {
        // Query match
        if (query.trim()) {
          const q = query.toLowerCase().trim();
          const matches =
            h.name.toLowerCase().includes(q) ||
            h.town.toLowerCase().includes(q) ||
            h.district.toLowerCase().includes(q) ||
            h.facilities.some((f) => f.toLowerCase().includes(q));
          if (!matches) return false;
        }

        // Type match
        if (typeFilter !== "all" && h.facility_type !== typeFilter) {
          return false;
        }

        // Ownership match
        if (ownershipFilter !== "all" && h.ownership !== ownershipFilter) {
          return false;
        }

        // Emergency match
        if (emergencyFilter === "emergency" && (!h.open_24x7 || !h.facilities.includes("emergency"))) {
          return false;
        }

        // Distance match
        if (distanceFilter !== "all") {
          const maxDist = Number(distanceFilter);
          if (h._distance > maxDist) return false;
        }

        // Facility match
        if (selectedFacility !== "all" && !h.facilities.includes(selectedFacility)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => a._distance - b._distance);
  }, [hospitals, query, typeFilter, ownershipFilter, emergencyFilter, distanceFilter, selectedFacility, location]);

  const clearAllFilters = () => {
    setQuery("");
    setTypeFilter("all");
    setOwnershipFilter("all");
    setDistanceFilter("all");
    setEmergencyFilter("all");
    setSelectedFacility("all");
  };

  const hasActiveFilters =
    query.trim() !== "" ||
    typeFilter !== "all" ||
    ownershipFilter !== "all" ||
    distanceFilter !== "all" ||
    emergencyFilter !== "all" ||
    selectedFacility !== "all";

  return (
    <div className="container-page py-8 space-y-6">
      {/* Header title & search */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider">
          <Building2 className="h-4 w-4" />
          <span>{t("hospitals.title")}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-foreground font-display">
              {t("hospitals.title")}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {t("hospitals.subtitle")} {t("location.near", { place: location.name })}.
            </p>
          </div>

          {/* Toggle List / Map View */}
          <div className="flex items-center gap-1 bg-muted p-1 rounded-xl self-start sm:self-auto border border-border">
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className={`gap-1.5 h-8 font-bold ${viewMode === "list" ? "bg-primary text-primary-foreground shadow-sm" : ""}`}
            >
              <ListIcon className="h-4 w-4" />
              <span>{t("hospitals.view.list")}</span>
            </Button>
            <Button
              variant={viewMode === "map" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("map")}
              className={`gap-1.5 h-8 font-bold ${viewMode === "map" ? "bg-primary text-primary-foreground shadow-sm" : ""}`}
            >
              <MapIcon className="h-4 w-4" />
              <span>{t("hospitals.view.map")}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Search and Filter Control Bar */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("hospitals.searchPlaceholder")}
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

        {/* Filter controls row */}
        <div
          className={`${
            showFiltersMobile ? "block" : "hidden"
          } md:grid md:grid-cols-4 lg:grid-cols-5 gap-3 pt-2 border-t border-border/60`}
        >
          {/* 1. Facility Type */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              {t("filters.type")}
            </label>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full h-9 text-xs sm:text-sm">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("common.all")} Types</SelectItem>
                <SelectItem value="hospital">{t("type.hospital")}</SelectItem>
                <SelectItem value="chc">{t("type.chc")}</SelectItem>
                <SelectItem value="phc">{t("type.phc")}</SelectItem>
                <SelectItem value="clinic">{t("type.clinic")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 2. Ownership (Govt / Private) */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              {t("filters.ownership")}
            </label>
            <Select value={ownershipFilter} onValueChange={setOwnershipFilter}>
              <SelectTrigger className="w-full h-9 text-xs sm:text-sm">
                <SelectValue placeholder="All ownership" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("common.all")}</SelectItem>
                <SelectItem value="government">{t("ownership.government")}</SelectItem>
                <SelectItem value="private">{t("ownership.private")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 3. Distance Filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              {t("filters.distance")}
            </label>
            <Select value={distanceFilter} onValueChange={setDistanceFilter}>
              <SelectTrigger className="w-full h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Any distance" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("filters.anyDistance")}</SelectItem>
                <SelectItem value="10">{t("filters.within", { n: 10 })}</SelectItem>
                <SelectItem value="25">{t("filters.within", { n: 25 })}</SelectItem>
                <SelectItem value="50">{t("filters.within", { n: 50 })}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 4. Emergency Filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              {t("filters.emergency")}
            </label>
            <Select value={emergencyFilter} onValueChange={setEmergencyFilter}>
              <SelectTrigger className="w-full h-9 text-xs sm:text-sm">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("common.all")}</SelectItem>
                <SelectItem value="emergency">24x7 Emergency Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 5. Specific Facility */}
          <div className="col-span-1 md:col-span-4 lg:col-span-1">
            <label className="text-xs font-semibold text-muted-foreground mb-1 block">
              {t("filters.facilities")}
            </label>
            <Select value={selectedFacility} onValueChange={setSelectedFacility}>
              <SelectTrigger className="w-full h-9 text-xs sm:text-sm">
                <SelectValue placeholder="Facility" />
              </SelectTrigger>
              <SelectContent>
                {facilityOptions.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Filter tags & Clear button */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/50 text-xs">
            <span className="text-muted-foreground font-medium">
              Found {filteredHospitals.length} matching health centres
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

      {/* Main Content: List or Map View */}
      {viewMode === "map" ? (
        <div className="space-y-4">
          <HospitalsMap hospitals={filteredHospitals} height="580px" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredHospitals.slice(0, 6).map((hospital) => (
              <HospitalCard key={hospital.id} hospital={hospital} />
            ))}
          </div>
        </div>
      ) : (
        <div>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-64 rounded-2xl bg-muted/60 animate-pulse border border-border" />
              ))}
            </div>
          ) : filteredHospitals.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-border p-12 text-center space-y-4 bg-card">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground mx-auto">
                <Building2 className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold font-display text-foreground">
                  {t("hospitals.empty.title")}
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  {t("hospitals.empty.text")}
                </p>
              </div>
              <Button onClick={clearAllFilters} variant="outline" className="font-semibold">
                {t("common.clearFilters")}
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredHospitals.map((hospital) => (
                <HospitalCard key={hospital.id} hospital={hospital} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
