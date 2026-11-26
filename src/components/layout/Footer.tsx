import React from "react";
import { Link } from "@tanstack/react-router";
import {
  HeartPulse,
  PhoneCall,
  MapPin,
  Building2,
  Stethoscope,
  Calendar,
  BookOpen,
  HelpCircle,
  Info,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-border bg-card text-foreground">
      {/* Emergency Strip */}
      <div className="bg-destructive/10 border-b border-destructive/20 py-3 px-4">
        <div className="container-page flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-destructive font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{t("footer.disclaimer")}</span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="tel:108"
              className="inline-flex items-center gap-1.5 font-bold text-destructive hover:underline"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>108 (Ambulance)</span>
            </a>
            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 font-bold text-foreground hover:underline"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>112 (All Emergency)</span>
            </a>
          </div>
        </div>
      </div>

      <div className="container-page py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 text-white shadow-sm">
                <HeartPulse className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold font-display tracking-tight text-foreground">
                {t("app.name")}
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t("footer.about")}
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-semibold">
              <ShieldCheck className="h-4 w-4" />
              <span>{t("footer.made")}</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
              {t("footer.links")}
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/hospitals" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-primary" />
                  {t("nav.hospitals")}
                </Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <Stethoscope className="h-3.5 w-3.5 text-primary" />
                  {t("nav.doctors")}
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  {t("nav.book")}
                </Link>
              </li>
              <li>
                <Link to="/health" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-primary" />
                  {t("nav.health")}
                </Link>
              </li>
              <li>
                <Link to="/emergency" className="hover:text-destructive font-semibold transition-colors flex items-center gap-1.5">
                  <PhoneCall className="h-3.5 w-3.5 text-destructive" />
                  {t("nav.emergency")} (108 / 112)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Support & Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
              {t("footer.help")}
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/about" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5" />
                  {t("nav.about")}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <HelpCircle className="h-3.5 w-3.5" />
                  {t("nav.faq")}
                </Link>
              </li>
              <li>
                <Link to="/provider" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-emerald-600" />
                  {t("nav.forProviders")}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-primary transition-colors flex items-center gap-1.5">
                  <span>{t("nav.dashboard")}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Location */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">
              {t("footer.contact")}
            </h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>{t("footer.address")}, India</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-primary shrink-0" />
                <span>Toll-Free Health Advice: 104</span>
              </div>
              <p className="text-xs text-muted-foreground pt-2">
                {t("demo.notice")}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© 2026 {t("app.name")} — {t("app.tagline")}. College Capstone Project.</p>
          <div className="flex items-center gap-4">
            <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-medium">
              Made with ❤️ for Rural Health
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
