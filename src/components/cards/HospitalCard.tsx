import React from "react";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  MapPin,
  PhoneCall,
  Navigation,
  Clock,
  Heart,
  Bed,
  ShieldCheck,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Hospital } from "@/lib/sample-data";
import { useLocation } from "@/lib/location-context";
import { useTranslation } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";

interface HospitalCardProps {
  hospital: Hospital;
}

export const HospitalCard: React.FC<HospitalCardProps> = ({ hospital }) => {
  const { getDistanceTo } = useLocation();
  const { t } = useTranslation();
  const { isHospitalSaved, toggleSaveHospital } = useAuth();

  const distance = getDistanceTo(hospital.latitude, hospital.longitude);
  const isSaved = isHospitalSaved(hospital.id);
  const isEmergency = hospital.open_24x7 && hospital.facilities.includes("emergency");

  const typeName =
    hospital.facility_type === "hospital"
      ? t("type.hospital")
      : hospital.facility_type === "chc"
      ? t("type.chc")
      : hospital.facility_type === "phc"
      ? t("type.phc")
      : t("type.clinic");

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`;

  return (
    <div className="group relative rounded-2xl border border-border/80 bg-card p-5 sm:p-6 transition-all duration-200 hover:border-primary/40 hover:shadow-md flex flex-col justify-between">
      <div>
        {/* Top badges & Save button */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              className={`font-semibold ${
                hospital.ownership === "government"
                  ? "border-emerald-600/30 bg-emerald-50 text-emerald-800"
                  : "border-blue-600/30 bg-blue-50 text-blue-800"
              }`}
            >
              {hospital.ownership === "government"
                ? t("ownership.government")
                : t("ownership.private")}
            </Badge>

            <Badge variant="secondary" className="font-medium bg-muted text-foreground">
              {typeName}
            </Badge>

            {isEmergency && (
              <Badge className="bg-emergency hover:bg-emergency/90 text-white font-bold flex items-center gap-1 animate-pulse">
                <AlertCircle className="h-3 w-3" />
                24x7 {t("facility.emergency")}
              </Badge>
            )}
          </div>

          <button
            onClick={() => toggleSaveHospital(hospital.id)}
            className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-rose-600 transition-colors"
            title={isSaved ? "Saved" : "Save this health centre"}
            aria-label="Save hospital"
          >
            <Heart
              className={`h-5 w-5 ${isSaved ? "fill-rose-600 text-rose-600" : ""}`}
            />
          </button>
        </div>

        {/* Hospital Name & Town */}
        <Link to={`/hospitals/${hospital.id}`} className="block group-hover:text-primary transition-colors">
          <h3 className="text-lg sm:text-xl font-bold font-display text-foreground leading-snug">
            {hospital.name}
          </h3>
        </Link>

        {/* Location & Distance */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
          <MapPin className="h-4 w-4 text-primary shrink-0" />
          <span className="font-semibold text-primary">{t("common.kmAway", { n: distance })}</span>
          <span>•</span>
          <span className="truncate">{hospital.address}, {hospital.town}</span>
        </div>

        {/* Operating Hours & Beds */}
        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-muted-foreground mt-3">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            {hospital.open_24x7
              ? t("common.open24")
              : `${hospital.open_time} - ${hospital.close_time}`}
          </span>

          {hospital.beds && (
            <span className="flex items-center gap-1 font-medium text-foreground">
              <Bed className="h-3.5 w-3.5 text-muted-foreground" />
              {t("hospital.beds", { n: hospital.beds })}
            </span>
          )}
        </div>

        {/* Description snippet */}
        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mt-3 leading-relaxed">
          {hospital.description}
        </p>

        {/* Facilities badges snippet */}
        <div className="flex flex-wrap gap-1 mt-4">
          {hospital.facilities.slice(0, 4).map((f) => (
            <span
              key={f}
              className="text-[11px] font-medium bg-muted/80 text-foreground px-2 py-0.5 rounded-md"
            >
              {f === "opd"
                ? "OPD"
                : f === "maternity"
                ? "Delivery & Maternity"
                : f === "ambulance"
                ? "Ambulance"
                : f === "pharmacy"
                ? "Medicines"
                : f === "laboratory"
                ? "Blood Test"
                : f === "vaccination"
                ? "Vaccination"
                : f}
            </span>
          ))}
          {hospital.facilities.length > 4 && (
            <span className="text-[11px] text-muted-foreground font-medium px-1.5 py-0.5">
              +{hospital.facilities.length - 4} more
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {hospital.phone && (
            <a href={`tel:${hospital.phone}`}>
              <Button variant="outline" size="sm" className="h-8 gap-1 font-semibold text-xs">
                <PhoneCall className="h-3.5 w-3.5 text-primary" />
                {t("common.call")}
              </Button>
            </a>
          )}

          <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="h-8 gap-1 font-semibold text-xs text-muted-foreground hover:text-foreground">
              <Navigation className="h-3.5 w-3.5" />
              {t("common.directions")}
            </Button>
          </a>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/hospitals/${hospital.id}`}>
            <Button size="sm" className="h-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {t("common.viewDetails")}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
