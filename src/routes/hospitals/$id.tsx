import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Building2,
  MapPin,
  PhoneCall,
  Clock,
  Heart,
  Navigation,
  Bed,
  CheckCircle2,
  Calendar,
  AlertCircle,
  ArrowLeft,
  Share2,
  Stethoscope,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { useAuth } from "@/lib/auth-context";
import { dataService } from "@/lib/data-service";
import type { Hospital, Doctor } from "@/lib/sample-data";
import { DoctorCard } from "@/components/cards/DoctorCard";
import { HospitalsMap } from "@/components/map/HospitalsMap";
import { toast } from "sonner";

export const Route = createFileRoute("/hospitals/$id")({
  component: HospitalDetailPage,
});

function HospitalDetailPage() {
  const { id } = useParams({ from: "/hospitals/$id" });
  const { t } = useTranslation();
  const { location, getDistanceTo } = useLocation();
  const { isHospitalSaved, toggleSaveHospital } = useAuth();

  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dataService.getHospitalById(id),
      dataService.getDoctorsByHospital(id),
    ]).then(([h, dList]) => {
      setHospital(h || null);
      setDoctors(dList);
      setIsLoading(false);
    });
  }, [id]);

  if (isLoading) {
    return (
      <div className="container-page py-12">
        <div className="h-96 rounded-2xl bg-muted/60 animate-pulse border border-border" />
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="container-page py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold font-display text-foreground">
          {t("hospital.notFound")}
        </h2>
        <Link to="/hospitals">
          <Button variant="outline">{t("common.back")}</Button>
        </Link>
      </div>
    );
  }

  const distance = getDistanceTo(hospital.latitude, hospital.longitude);
  const isSaved = isHospitalSaved(hospital.id);
  const isEmergency = hospital.open_24x7 && hospital.facilities.includes("emergency");
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`;

  const handleShare = () => {
    if (typeof window !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  return (
    <div className="container-page py-8 space-y-8">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/hospitals"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("hospitals.title")}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="h-8 gap-1.5 text-xs font-semibold"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleSaveHospital(hospital.id)}
            className={`h-8 gap-1.5 text-xs font-semibold ${isSaved ? "text-rose-600 border-rose-200 bg-rose-50" : ""}`}
          >
            <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-rose-600" : ""}`} />
            <span>{isSaved ? t("common.saved") : t("common.saveItem")}</span>
          </Button>
        </div>
      </div>

      {/* Main Info Card */}
      <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`font-semibold text-xs ${
                hospital.ownership === "government"
                  ? "border-emerald-600/40 bg-emerald-50 text-emerald-800"
                  : "border-blue-600/40 bg-blue-50 text-blue-800"
              }`}
            >
              {hospital.ownership === "government"
                ? t("ownership.government")
                : t("ownership.private")}
            </Badge>

            <Badge variant="secondary" className="font-semibold text-xs bg-muted text-foreground uppercase">
              {hospital.facility_type}
            </Badge>

            {isEmergency && (
              <Badge className="bg-emergency hover:bg-emergency/90 text-white font-bold flex items-center gap-1 animate-pulse">
                <AlertCircle className="h-3 w-3" />
                24x7 {t("facility.emergency")}
              </Badge>
            )}

            {hospital.is_verified && (
              <Badge variant="outline" className="border-primary/40 bg-primary/5 text-primary font-semibold text-xs flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                {t("demo.verified")}
              </Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-foreground font-display tracking-tight">
            {hospital.name}
          </h1>

          <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5 font-semibold text-primary">
              <MapPin className="h-4 w-4" />
              <span>{t("common.kmAway", { n: distance })}</span>
            </div>
            <span>•</span>
            <span className="text-foreground">{hospital.address}, {hospital.town}, {hospital.district} - {hospital.pincode}</span>
          </div>
        </div>

        {/* Operating hours & phone numbers row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-2xl bg-muted/40 border border-border/60">
          {/* Hours */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary" />
              {t("hospital.hours")}
            </p>
            <p className="font-bold text-foreground text-sm">
              {hospital.open_24x7
                ? t("common.open24")
                : `${hospital.open_time} - ${hospital.close_time}`}
            </p>
            <p className="text-xs text-muted-foreground">{t("hospital.everyDay")}</p>
          </div>

          {/* Regular Phone */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1.5">
              <PhoneCall className="h-3.5 w-3.5 text-primary" />
              {t("hospital.phone")}
            </p>
            {hospital.phone ? (
              <a
                href={`tel:${hospital.phone}`}
                className="font-bold text-primary hover:underline text-sm block"
              >
                {hospital.phone}
              </a>
            ) : (
              <p className="text-xs text-muted-foreground">Not provided</p>
            )}
            <p className="text-xs text-muted-foreground">Reception / Enquiry</p>
          </div>

          {/* Emergency Phone */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 text-emergency" />
              {t("hospital.emergencyPhone")}
            </p>
            {hospital.emergency_phone ? (
              <a
                href={`tel:${hospital.emergency_phone}`}
                className="font-bold text-emergency hover:underline text-sm block"
              >
                {hospital.emergency_phone}
              </a>
            ) : (
              <p className="text-xs text-muted-foreground">Call 108 / 112</p>
            )}
            <p className="text-xs text-muted-foreground">Direct Casualty line</p>
          </div>

          {/* Beds */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1.5">
              <Bed className="h-3.5 w-3.5 text-primary" />
              Hospital Beds
            </p>
            <p className="font-bold text-foreground text-sm">
              {hospital.beds ? `${hospital.beds} Inpatient Beds` : "Day-care / OPD"}
            </p>
            <p className="text-xs text-muted-foreground">General & Special Wards</p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {hospital.phone && (
            <a href={`tel:${hospital.phone}`}>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-5 py-5 rounded-xl gap-2 shadow-sm">
                <PhoneCall className="h-4 w-4" />
                <span>{t("common.call")} {hospital.phone}</span>
              </Button>
            </a>
          )}

          <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="border-border font-bold px-5 py-5 rounded-xl gap-2 hover:bg-muted">
              <Navigation className="h-4 w-4 text-primary" />
              <span>{t("common.directions")} (Google Maps)</span>
            </Button>
          </a>

          <Link to="/book" search={{ hospitalId: hospital.id }}>
            <Button variant="secondary" className="bg-emerald-100 text-emerald-900 hover:bg-emerald-200 font-bold px-5 py-5 rounded-xl gap-2">
              <Calendar className="h-4 w-4 text-emerald-700" />
              <span>{t("hospital.bookHere")}</span>
            </Button>
          </Link>
        </div>

        {/* Description */}
        <div className="space-y-2 pt-4 border-t border-border">
          <h3 className="text-base font-bold text-foreground font-display">
            {t("hospital.about")}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {hospital.description}
          </p>
        </div>

        {/* Facilities Checklist */}
        <div className="space-y-3 pt-4 border-t border-border">
          <h3 className="text-base font-bold text-foreground font-display">
            {t("hospital.facilities")}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {hospital.facilities.map((fac) => (
              <div
                key={fac}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/50 border border-border/70 text-xs font-semibold text-foreground"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="capitalize">{fac.replace(/_/g, " ")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Doctors at this Hospital */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground">
              {t("hospital.doctors")}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {doctors.length} doctors currently consulting at this centre
            </p>
          </div>
        </div>

        {doctors.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-border text-center bg-card">
            <p className="text-sm text-muted-foreground">
              {t("hospital.noDoctors")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} hospital={hospital} />
            ))}
          </div>
        )}
      </section>

      {/* Map Location */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground">
          {t("hospital.map")}
        </h2>
        <HospitalsMap
          hospitals={[hospital]}
          selectedHospitalId={hospital.id}
          height="380px"
        />
      </section>
    </div>
  );
}
