import React from "react";
import { Link } from "@tanstack/react-router";
import {
  Calendar,
  Clock,
  Heart,
  Building2,
  Languages,
  Award,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Doctor, Hospital } from "@/lib/sample-data";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";

interface DoctorCardProps {
  doctor: Doctor;
  hospital?: Hospital;
}

export const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, hospital }) => {
  const { t } = useTranslation();
  const { isDoctorSaved, toggleSaveDoctor } = useAuth();
  const isSaved = isDoctorSaved(doctor.id);

  const specKey = `spec.${doctor.specialization}` as TranslationKey;
  const specTitle = t(specKey) !== specKey ? t(specKey) : doctor.specialization;

  const todayIndex = new Date().getDay();
  const isAvailableToday = doctor.consultation_days.includes(todayIndex);

  return (
    <div className="group rounded-2xl border border-border/80 bg-card p-5 sm:p-6 transition-all duration-200 hover:border-primary/40 hover:shadow-md flex flex-col justify-between">
      <div>
        {/* Top: Doctor photo + Name + Save */}
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <img
              src={doctor.photo_url || "/images/doctors/f1.webp"}
              alt={doctor.full_name}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover border border-border/80 bg-muted shadow-sm"
              loading="lazy"
            />
            {isAvailableToday && (
              <span
                className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-emerald-500 border-2 border-card"
                title="Available today"
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-1">
              <Link to={`/doctors/${doctor.id}`} className="group-hover:text-primary transition-colors">
                <h3 className="font-bold text-base sm:text-lg text-foreground font-display leading-tight truncate">
                  {doctor.full_name}
                </h3>
              </Link>
              <button
                onClick={() => toggleSaveDoctor(doctor.id)}
                className="p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-rose-600 transition-colors"
                title="Save doctor"
                aria-label="Save doctor"
              >
                <Heart className={`h-4 w-4 ${isSaved ? "fill-rose-600 text-rose-600" : ""}`} />
              </button>
            </div>

            <p className="text-xs sm:text-sm font-semibold text-primary mt-0.5 line-clamp-1">
              {specTitle}
            </p>
            <p className="text-xs text-muted-foreground truncate">{doctor.qualification}</p>

            <div className="flex items-center gap-2 mt-1.5">
              {doctor.fee === 0 ? (
                <Badge className="bg-emerald-600 text-white font-bold text-[11px] px-2 py-0">
                  {t("common.free")}
                </Badge>
              ) : (
                <Badge variant="outline" className="border-primary/40 font-bold text-[11px] text-foreground">
                  ₹{doctor.fee}
                </Badge>
              )}

              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Award className="h-3 w-3" />
                {t("doctor.experience", { n: doctor.experience_years })}
              </span>
            </div>
          </div>
        </div>

        {/* Hospital affiliation */}
        {hospital && (
          <div className="mt-4 pt-3 border-t border-border/50 text-xs text-muted-foreground flex items-center gap-1.5 truncate">
            <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
            <Link
              to={`/hospitals/${hospital.id}`}
              className="hover:underline text-foreground/90 font-medium truncate"
            >
              {hospital.name} ({hospital.town})
            </Link>
          </div>
        )}

        {/* Timings & Languages */}
        <div className="mt-2.5 space-y-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="font-medium text-foreground">
              {doctor.start_time} - {doctor.end_time}
            </span>
            <span className="text-muted-foreground">
              ({isAvailableToday ? t("doctor.status.today") : t("avail.any")})
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Languages className="h-3.5 w-3.5 shrink-0" />
            <span>{t("doctor.languages")}: {doctor.languages.join(", ")}</span>
          </div>
        </div>

        {/* Bio snippet */}
        <p className="text-xs text-muted-foreground line-clamp-2 mt-2 leading-relaxed italic">
          "{doctor.bio}"
        </p>
      </div>

      {/* Book Button */}
      <div className="mt-5 pt-3 border-t border-border/70 flex items-center justify-between gap-2">
        <Link to={`/doctors/${doctor.id}`} className="text-xs font-semibold text-primary hover:underline">
          {t("common.viewDetails")}
        </Link>

        <Link to={`/book`} search={{ doctorId: doctor.id, hospitalId: doctor.hospital_id }}>
          <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs gap-1.5 h-8">
            <Calendar className="h-3.5 w-3.5" />
            {t("doctor.book")}
          </Button>
        </Link>
      </div>
    </div>
  );
};
