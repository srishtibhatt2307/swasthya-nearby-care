import React, { useState } from "react";
import { Link, useLocation as useRouterLocation } from "@tanstack/react-router";
import {
  HeartPulse,
  MapPin,
  Globe,
  PhoneCall,
  User,
  Menu,
  X,
  Calendar,
  Building2,
  Stethoscope,
  BookOpen,
  ShieldAlert,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useTranslation, type Language } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import { useAuth } from "@/lib/auth-context";
import { LocationDialog } from "@/components/common/LocationDialog";

export const Header: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();
  const { location } = useLocation();
  const { user, logout } = useAuth();
  const [locationOpen, setLocationOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const languages: { code: Language; label: string; native: string }[] = [
    { code: "en", label: "English", native: "English" },
    { code: "hi", label: "Hindi", native: "हिन्दी" },
    { code: "cg", label: "Chhattisgarhi", native: "छत्तीसगढ़ी" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85 shadow-sm">
        {/* Top utility bar: Location + Emergency quick call + Language */}
        <div className="bg-primary/5 border-b border-primary/10 px-4 py-1.5 text-xs text-muted-foreground">
          <div className="container-page flex items-center justify-between gap-2">
            {/* Location pill */}
            <button
              onClick={() => setLocationOpen(true)}
              className="flex items-center gap-1.5 text-foreground hover:text-primary transition-colors font-medium rounded-full bg-background/80 px-2.5 py-1 border border-border"
              title="Click to change your village or town"
            >
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="truncate max-w-[130px] sm:max-w-[200px]">
                {location.name}, {location.district}
              </span>
              <span className="text-primary text-[10px] uppercase font-bold tracking-wider">
                ({t("location.change")})
              </span>
            </button>

            {/* Helpline quick strip */}
            <div className="flex items-center gap-3">
              <a
                href="tel:108"
                className="hidden sm:inline-flex items-center gap-1 font-semibold text-emergency hover:underline"
              >
                <PhoneCall className="h-3 w-3" />
                <span>108 Ambulance</span>
              </a>

              <a
                href="tel:112"
                className="hidden md:inline-flex items-center gap-1 font-semibold text-foreground hover:underline"
              >
                <span>112 Emergency</span>
              </a>

              {/* Language Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs font-semibold flex items-center gap-1 text-foreground hover:bg-background"
                  >
                    <Globe className="h-3.5 w-3.5 text-primary" />
                    <span>
                      {language === "en" ? "English" : language === "hi" ? "हिन्दी" : "छत्तीसगढ़ी"}
                    </span>
                    <ChevronDown className="h-3 w-3 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-36">
                  {languages.map((l) => (
                    <DropdownMenuItem
                      key={l.code}
                      onClick={() => setLanguage(l.code)}
                      className={`cursor-pointer ${language === l.code ? "bg-primary/10 font-bold text-primary" : ""}`}
                    >
                      {l.native}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Main navigation header */}
        <div className="container-page flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 transition-transform hover:scale-[1.01]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 text-white shadow-md shadow-primary/20">
              <HeartPulse className="h-6 w-6 stroke-[2.3]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-foreground font-display">
                  {t("app.name")}
                </span>
                <span className="hidden xl:inline-block rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
                  Rural Care
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-none hidden sm:block font-medium">
                {t("app.tagline")}
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-semibold text-foreground/80">
            <Link
              to="/"
              className="px-3 py-2 rounded-lg hover:bg-muted hover:text-foreground transition-colors"
              activeProps={{ className: "text-primary bg-primary/10 font-bold" }}
            >
              {t("nav.home")}
            </Link>
            <Link
              to="/hospitals"
              className="px-3 py-2 rounded-lg hover:bg-muted hover:text-foreground transition-colors flex items-center gap-1.5"
              activeProps={{ className: "text-primary bg-primary/10 font-bold" }}
            >
              <Building2 className="h-4 w-4" />
              {t("nav.hospitals")}
            </Link>
            <Link
              to="/doctors"
              className="px-3 py-2 rounded-lg hover:bg-muted hover:text-foreground transition-colors flex items-center gap-1.5"
              activeProps={{ className: "text-primary bg-primary/10 font-bold" }}
            >
              <Stethoscope className="h-4 w-4" />
              {t("nav.doctors")}
            </Link>
            <Link
              to="/book"
              className="px-3 py-2 rounded-lg hover:bg-muted hover:text-foreground transition-colors flex items-center gap-1.5"
              activeProps={{ className: "text-primary bg-primary/10 font-bold" }}
            >
              <Calendar className="h-4 w-4" />
              {t("nav.book")}
            </Link>
            <Link
              to="/health"
              className="px-3 py-2 rounded-lg hover:bg-muted hover:text-foreground transition-colors flex items-center gap-1.5"
              activeProps={{ className: "text-primary bg-primary/10 font-bold" }}
            >
              <BookOpen className="h-4 w-4" />
              {t("nav.health")}
            </Link>
          </nav>

          {/* Right Action buttons */}
          <div className="flex items-center gap-2">
            {/* Emergency Button: Pulsing red */}
            <Link to="/emergency">
              <Button
                variant="destructive"
                size="sm"
                className="relative bg-emergency hover:bg-emergency/90 text-white font-bold px-3 sm:px-4 shadow-sm shadow-emergency/30 flex items-center gap-1.5"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
                <ShieldAlert className="h-4 w-4" />
                <span className="hidden sm:inline">{t("em.title")}</span>
                <span className="sm:hidden">{t("em.button")}</span>
              </Button>
            </Link>

            {/* Auth / Profile */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 border-primary/30 bg-primary/5 hover:bg-primary/10 font-semibold text-foreground h-9"
                  >
                    <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                      {user.full_name.charAt(0)}
                    </div>
                    <span className="max-w-[100px] truncate hidden md:inline">
                      {user.full_name.split(" ")[0]}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2">
                  <div className="px-2 py-1.5 border-b border-border/50 mb-1">
                    <p className="text-sm font-bold text-foreground">{user.full_name}</p>
                    <p className="text-xs text-muted-foreground">{user.mobile}</p>
                    <span className="inline-block mt-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-primary/10 text-primary">
                      {user.role}
                    </span>
                  </div>

                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="cursor-pointer flex items-center gap-2 py-2">
                      <User className="h-4 w-4 text-primary" />
                      <span>{t("nav.dashboard")}</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="cursor-pointer flex items-center gap-2 py-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{t("nav.profile")}</span>
                    </Link>
                  </DropdownMenuItem>

                  {user.role === "provider" && (
                    <DropdownMenuItem asChild>
                      <Link
                        to="/provider"
                        className="cursor-pointer flex items-center gap-2 py-2 text-emerald-700 font-medium"
                      >
                        <Building2 className="h-4 w-4" />
                        <span>{t("nav.provider")}</span>
                      </Link>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="cursor-pointer text-destructive focus:text-destructive flex items-center gap-2 py-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{t("nav.signOut")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/auth">
                  <Button variant="ghost" size="sm" className="font-semibold text-foreground">
                    {t("nav.signIn")}
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                    {t("nav.register")}
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile menu sheet */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[350px] p-6">
                <SheetHeader className="text-left pb-4 border-b border-border">
                  <SheetTitle className="flex items-center gap-2 font-display text-xl font-bold">
                    <HeartPulse className="h-6 w-6 text-primary" />
                    {t("app.name")}
                  </SheetTitle>
                  <p className="text-xs text-muted-foreground">{t("app.tagline")}</p>
                </SheetHeader>

                <div className="py-4 space-y-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setLocationOpen(true);
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-primary/5 border border-primary/20 text-left text-sm"
                  >
                    <div className="flex items-center gap-2 text-foreground font-medium">
                      <MapPin className="h-4 w-4 text-primary shrink-0" />
                      <span>
                        {location.name}, {location.district}
                      </span>
                    </div>
                    <span className="text-xs text-primary font-bold">{t("location.change")}</span>
                  </button>

                  <div className="pt-2 space-y-1">
                    <Link
                      to="/"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg text-base font-semibold hover:bg-muted text-foreground"
                    >
                      {t("nav.home")}
                    </Link>
                    <Link
                      to="/hospitals"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg text-base font-semibold hover:bg-muted text-foreground"
                    >
                      <Building2 className="h-5 w-5 text-primary" />
                      {t("nav.hospitals")}
                    </Link>
                    <Link
                      to="/doctors"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg text-base font-semibold hover:bg-muted text-foreground"
                    >
                      <Stethoscope className="h-5 w-5 text-primary" />
                      {t("nav.doctors")}
                    </Link>
                    <Link
                      to="/book"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg text-base font-semibold hover:bg-muted text-foreground"
                    >
                      <Calendar className="h-5 w-5 text-primary" />
                      {t("nav.book")}
                    </Link>
                    <Link
                      to="/health"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg text-base font-semibold hover:bg-muted text-foreground"
                    >
                      <BookOpen className="h-5 w-5 text-primary" />
                      {t("nav.health")}
                    </Link>
                    <Link
                      to="/emergency"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg text-base font-bold bg-emergency/10 text-emergency"
                    >
                      <ShieldAlert className="h-5 w-5 text-emergency" />
                      {t("em.title")} (108 / 112)
                    </Link>
                  </div>

                  <div className="pt-4 border-t border-border space-y-2">
                    {user ? (
                      <>
                        <Link
                          to="/dashboard"
                          onClick={() => setMobileMenuOpen(false)}
                          className="w-full flex items-center gap-2 p-3 rounded-lg bg-primary/10 text-primary font-bold text-base"
                        >
                          <User className="h-5 w-5" />
                          {t("nav.dashboard")} ({user.full_name.split(" ")[0]})
                        </Link>
                        <Link
                          to="/provider"
                          onClick={() => setMobileMenuOpen(false)}
                          className="w-full flex items-center gap-2 p-2.5 rounded-lg border border-border text-foreground font-medium text-sm"
                        >
                          <Building2 className="h-4 w-4 text-emerald-600" />
                          {t("nav.provider")}
                        </Link>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            logout();
                            setMobileMenuOpen(false);
                          }}
                          className="w-full justify-start text-destructive hover:bg-destructive/10"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          {t("nav.signOut")}
                        </Button>
                      </>
                    ) : (
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                          <Button variant="outline" className="w-full font-bold">
                            {t("nav.signIn")}
                          </Button>
                        </Link>
                        <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                          <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                            {t("nav.register")}
                          </Button>
                        </Link>
                      </div>
                    )}

                    <div className="pt-2">
                      <Link
                        to="/provider"
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1.5 py-1"
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        {t("nav.forProviders")}
                      </Link>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <LocationDialog open={locationOpen} onOpenChange={setLocationOpen} />
    </>
  );
};
