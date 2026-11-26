import { createFileRoute, Link } from "@tanstack/react-router";
import {
  HeartPulse,
  Target,
  Users,
  Building2,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="container-page py-10 space-y-12 max-w-4xl">
      {/* Hero header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
          <HeartPulse className="h-4 w-4" />
          <span>College Capstone Project</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground font-display">
          About Sehat Saathi (सेहत साथी)
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Connecting rural and remote communities to nearby hospitals, primary health centres, clinics, and verified doctors.
        </p>
      </div>

      {/* Problem Statement & Mission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 space-y-3 shadow-sm">
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-700 w-fit">
            <Target className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold font-display text-foreground">
            The Rural Problem We Solve
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            In rural and remote villages, families frequently travel 20 to 50 kilometres to a hospital only to find the specialist doctor is on leave, the OPD counter has closed, or the required diagnostic facility is unavailable. This leads to wasted travel expenses, lost wages, and delayed treatment.
          </p>
        </div>

        <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 space-y-3 shadow-sm">
          <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-700 w-fit">
            <HeartPulse className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold font-display text-foreground">
            Our Healthcare Access Platform
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Sehat Saathi bridges this gap by acting as an open healthcare access gateway. A patient or elder can see all government hospitals, CHCs, and PHCs in their block, check available doctors and consultation hours, and book a verified appointment slot before leaving their doorstep.
          </p>
        </div>
      </div>

      {/* Core Principles */}
      <div className="rounded-3xl bg-muted/40 border border-border p-6 sm:p-8 space-y-6">
        <h2 className="text-2xl font-bold font-display text-foreground text-center">
          Key Project Pillars
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>Simplicity & Dignity</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Designed with large buttons, high contrast, and minimal friction so elderly citizens or first-time smartphone users can navigate effortlessly.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>Regional Languages</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Available in English, Hindi, and regional Chhattisgarhi, breaking language barriers and ensuring healthcare information reaches every village.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-foreground">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>Zero-Cost Government Care</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Prominently highlights free government hospital services, free maternity delivery, and vaccination schedules under national health programs.
            </p>
          </div>
        </div>
      </div>

      {/* College Project Demonstration Notice */}
      <div className="p-6 rounded-3xl bg-card border border-border space-y-3">
        <div className="flex items-center gap-2 text-primary font-bold">
          <ShieldCheck className="h-5 w-5" />
          <span>Academic Capstone Context</span>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          This platform was developed as an academic college project demonstrating modern full-stack web engineering, real-time database integrations, role-based authentication, and accessible UX design tailored to rural socio-technical requirements.
        </p>
      </div>

      {/* Back to explore */}
      <div className="text-center pt-4">
        <Link to="/hospitals">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-6 py-5 rounded-xl shadow-md gap-2">
            <span>Explore Nearby Health Centres</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
