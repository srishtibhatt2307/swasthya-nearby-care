import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Search,
  MapPin,
  Building2,
  Stethoscope,
  Calendar,
  ShieldAlert,
  Clock,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  Sparkles,
  BookOpen,
  Users,
  HeartHandshake,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { dataService } from "@/lib/data-service";
import type { Hospital, Doctor } from "@/lib/sample-data";
import { HospitalCard } from "@/components/cards/HospitalCard";
import { DoctorCard } from "@/components/cards/DoctorCard";
import heroImg from "@/assets/hero-village-health.webp";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const { t } = useTranslation();
  const { location, getDistanceTo } = useLocation();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([dataService.getHospitals(), dataService.getDoctors()]).then(
      ([hList, dList]) => {
        setHospitals(hList);
        setDoctors(dList);
        setIsLoading(false);
      }
    );
  }, []);

  // Sort hospitals by distance from selected town
  const nearbyHospitals = [...hospitals]
    .sort(
      (a, b) =>
        getDistanceTo(a.latitude, a.longitude) -
        getDistanceTo(b.latitude, b.longitude)
    )
    .slice(0, 4);

  const featuredDoctors = doctors.slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate({
      to: "/hospitals",
      search: { q: searchQuery.trim() } as any,
    });
  };

  const handleQuickTagClick = (tag: string) => {
    setSearchQuery(tag);
    navigate({
      to: "/hospitals",
      search: { q: tag } as any,
    });
  };

  return (
    <div className="space-y-12 sm:space-y-16 pb-16">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 via-primary/5 to-transparent pt-8 sm:pt-12 pb-12 sm:pb-16 border-b border-border/60">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/15 text-primary text-xs sm:text-sm font-bold tracking-wide">
                <Sparkles className="h-4 w-4" />
                <span>{t("home.hero.eyebrow")}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground font-display leading-[1.15]">
                {t("home.hero.title")}
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {t("home.hero.subtitle")}
              </p>

              {/* Prominent Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="relative max-w-xl mx-auto lg:mx-0 bg-card rounded-2xl shadow-lg border border-border/80 p-2 flex flex-col sm:flex-row gap-2"
              >
                <div className="relative flex-1 flex items-center">
                  <Search className="absolute left-3.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t("home.search.placeholder")}
                    className="pl-11 pr-4 py-6 border-0 focus-visible:ring-0 text-base shadow-none bg-transparent"
                  />
                </div>
                <Button
                  type="submit"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-6 rounded-xl text-base shadow-md"
                >
                  {t("common.search")}
                </Button>
              </form>

              {/* Suggestion tags */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-1.5 text-xs text-muted-foreground pt-1">
                <span className="font-semibold text-foreground/80">{t("home.search.examples")}:</span>
                {["fever", "pregnancy", "dentist", "Dhamtari", "vaccination"].map(
                  (tag) => (
                    <button
                      key={tag}
                      onClick={() => handleQuickTagClick(tag)}
                      className="px-2.5 py-1 rounded-md bg-muted hover:bg-primary/10 hover:text-primary transition-colors font-medium cursor-pointer"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>

              {/* College Project Trust Strip */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Verified CHCs & PHCs</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Free Government Care</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Instant Booking ID</span>
                </div>
              </div>
            </div>

            {/* Right Visual Image */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-md lg:max-w-none">
                <div className="relative overflow-hidden rounded-3xl border border-border/80 shadow-2xl bg-card">
                  <img
                    src={heroImg}
                    alt="Rural healthcare doctor consulting a rural family"
                    className="w-full h-72 sm:h-96 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-6 text-white">
                    <div className="inline-flex items-center gap-1.5 bg-emerald-600/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-xs font-bold w-fit mb-2">
                      <HeartHandshake className="h-3.5 w-3.5" />
                      <span>{t("location.near", { place: location.name })}</span>
                    </div>
                    <p className="text-sm font-medium text-white/95">
                      Empowering rural patients with dignity, transparent doctor timings, and reduced travel stress.
                    </p>
                  </div>
                </div>

                {/* Floating emergency badge */}
                <Link
                  to="/emergency"
                  className="absolute -bottom-4 -left-3 sm:-left-6 bg-card text-foreground border border-emergency/30 shadow-xl rounded-2xl p-3 sm:p-4 flex items-center gap-3 hover:scale-105 transition-transform"
                >
                  <div className="flex h-10 w-10 rounded-xl bg-emergency text-white items-center justify-center shrink-0 shadow-md">
                    <PhoneCall className="h-5 w-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emergency">
                      {t("home.quick.emergency")}
                    </p>
                    <p className="text-sm font-extrabold text-foreground leading-tight">
                      Call 108 / 112 Free
                    </p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four Quick Action Touch Cards (Elderly-Friendly & High Contrast) */}
      <section className="container-page">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Card 1: Find Hospital */}
          <Link
            to="/hospitals"
            className="group rounded-2xl border-2 border-primary/20 bg-card p-6 shadow-sm transition-all hover:border-primary hover:shadow-md hover:-translate-y-1"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors mb-4">
              <Building2 className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold font-display text-foreground group-hover:text-primary transition-colors">
              {t("home.quick.hospital")}
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              {t("home.quick.hospitalDesc")}
            </p>
            <div className="mt-4 flex items-center gap-1 text-sm font-bold text-primary group-hover:gap-2 transition-all">
              <span>{t("common.search")}</span>
              <ChevronRight className="h-4 w-4" />
            </div>
          </Link>

          {/* Card 2: Find Doctor */}
          <Link
            to="/doctors"
            className="group rounded-2xl border-2 border-emerald-600/20 bg-card p-6 shadow-sm transition-all hover:border-emerald-600 hover:shadow-md hover:-translate-y-1"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors mb-4">
              <Stethoscope className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold font-display text-foreground group-hover:text-emerald-700 transition-colors">
              {t("home.quick.doctor")}
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              {t("home.quick.doctorDesc")}
            </p>
            <div className="mt-4 flex items-center gap-1 text-sm font-bold text-emerald-700 group-hover:gap-2 transition-all">
              <span>{t("common.search")}</span>
              <ChevronRight className="h-4 w-4" />
            </div>
          </Link>

          {/* Card 3: Book Appointment */}
          <Link
            to="/book"
            className="group rounded-2xl border-2 border-blue-600/20 bg-card p-6 shadow-sm transition-all hover:border-blue-600 hover:shadow-md hover:-translate-y-1"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-colors mb-4">
              <Calendar className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold font-display text-foreground group-hover:text-blue-700 transition-colors">
              {t("home.quick.book")}
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              {t("home.quick.bookDesc")}
            </p>
            <div className="mt-4 flex items-center gap-1 text-sm font-bold text-blue-700 group-hover:gap-2 transition-all">
              <span>{t("nav.book")}</span>
              <ChevronRight className="h-4 w-4" />
            </div>
          </Link>

          {/* Card 4: Emergency */}
          <Link
            to="/emergency"
            className="group rounded-2xl border-2 border-emergency/30 bg-emergency/5 p-6 shadow-sm transition-all hover:border-emergency hover:bg-emergency/10 hover:shadow-md hover:-translate-y-1"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emergency text-white mb-4 shadow-md shadow-emergency/20">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold font-display text-emergency">
              {t("home.quick.emergency")}
            </h3>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              {t("home.quick.emergencyDesc")}
            </p>
            <div className="mt-4 flex items-center gap-1 text-sm font-bold text-emergency group-hover:gap-2 transition-all">
              <span>{t("common.call")} 108 / 112</span>
              <ChevronRight className="h-4 w-4" />
            </div>
          </Link>
        </div>
      </section>

      {/* 3. Nearby Healthcare Centres Section */}
      <section className="container-page space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/80 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider mb-1">
              <MapPin className="h-3.5 w-3.5" />
              <span>{t("location.near", { place: location.name })}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
              {t("home.nearby.title")}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {t("home.nearby.subtitle")}
            </p>
          </div>

          <Link to="/hospitals">
            <Button variant="outline" className="gap-2 font-bold text-foreground">
              <span>{t("home.nearby.seeAll")}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 rounded-2xl bg-muted/60 animate-pulse border border-border" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {nearbyHospitals.map((hospital) => (
              <HospitalCard key={hospital.id} hospital={hospital} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Available Doctors Section */}
      <section className="container-page space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/80 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Verified Specialists</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground font-display">
              {t("home.doctors.title")}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {t("home.doctors.subtitle")}
            </p>
          </div>

          <Link to="/doctors">
            <Button variant="outline" className="gap-2 font-bold text-foreground">
              <span>{t("home.doctors.seeAll")}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-muted/60 animate-pulse border border-border" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDoctors.map((doc) => {
              const hosp = hospitals.find((h) => h.id === doc.hospital_id);
              return <DoctorCard key={doc.id} doctor={doc} hospital={hosp} />;
            })}
          </div>
        )}
      </section>

      {/* 5. How Sehat Saathi Works (Simple 4-Step Visual Guide for Elders) */}
      <section className="bg-primary/5 py-12 sm:py-16 border-y border-primary/10">
        <div className="container-page space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Simple 4-Step Process
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-foreground font-display">
              {t("home.how.title")}
            </h2>
            <p className="text-sm text-muted-foreground">
              No technical expertise needed. Accessible and clear for every rural citizen.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="bg-card rounded-2xl p-6 border border-border/80 shadow-sm relative space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-xl shadow-sm">
                1
              </div>
              <h3 className="text-lg font-bold font-display text-foreground">
                {t("home.how.s1.title")}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t("home.how.s1.text")}
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-card rounded-2xl p-6 border border-border/80 shadow-sm relative space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-xl shadow-sm">
                2
              </div>
              <h3 className="text-lg font-bold font-display text-foreground">
                {t("home.how.s2.title")}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t("home.how.s2.text")}
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-card rounded-2xl p-6 border border-border/80 shadow-sm relative space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-xl shadow-sm">
                3
              </div>
              <h3 className="text-lg font-bold font-display text-foreground">
                {t("home.how.s3.title")}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t("home.how.s3.text")}
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-card rounded-2xl p-6 border border-border/80 shadow-sm relative space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-xl shadow-sm">
                4
              </div>
              <h3 className="text-lg font-bold font-display text-foreground">
                {t("home.how.s4.title")}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t("home.how.s4.text")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Health Awareness & Family Care Banner */}
      <section className="container-page">
        <div className="rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
              Community Health Knowledge
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold font-display leading-tight">
              {t("home.health.title")}
            </h2>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed">
              {t("home.health.text")}
            </p>
            <div className="pt-2">
              <Link to="/health">
                <Button className="bg-white text-emerald-900 hover:bg-white/90 font-bold px-6 py-5 rounded-xl text-sm shadow-md">
                  <BookOpen className="h-4 w-4 mr-2" />
                  {t("home.health.cta")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Healthcare Provider Portal Teaser */}
      <section className="container-page">
        <div className="rounded-2xl border-2 border-dashed border-border p-6 sm:p-8 bg-card flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary uppercase tracking-wider">
              <Building2 className="h-4 w-4" />
              <span>{t("nav.forProviders")}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-display text-foreground">
              {t("home.provider.title")}
            </h3>
            <p className="text-sm text-muted-foreground max-w-xl">
              {t("home.provider.text")}
            </p>
          </div>

          <Link to="/provider">
            <Button variant="outline" className="border-primary text-primary hover:bg-primary/10 font-bold px-5 py-5 shrink-0">
              {t("home.provider.cta")}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
