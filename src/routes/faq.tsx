import { createFileRoute, Link } from "@tanstack/react-router";
import {
  HelpCircle,
  PhoneCall,
  Calendar,
  Building2,
  Stethoscope,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTranslation } from "@/lib/i18n";

export const Route = createFileRoute("/faq")({
  component: FaqPage,
});

function FaqPage() {
  const { t } = useTranslation();

  const faqs = [
    {
      q: "Is booking an appointment on Sehat Saathi free?",
      a: "Yes! Sehat Saathi charges ₹0 for booking appointments. Government hospitals, Community Health Centres (CHCs), and Primary Health Centres (PHCs) provide free consultations and free medicines. For private clinics, any doctor consultation fee is clearly displayed upfront so there are no surprises.",
    },
    {
      q: "Do I need an Aadhaar card or email ID to register?",
      a: "No email ID is required. You can register using just your 10-digit mobile number, full name, age, and your village or town name. At the hospital counter, you should bring any government ID (such as Aadhaar card, voter ID, or ration card) along with previous medical prescriptions.",
    },
    {
      q: "Can I book an appointment for my elderly parents or a family member?",
      a: "Yes! When booking an appointment, you can enter any family member's name and age. The appointment confirmation token ID will be issued in their name and saved in your dashboard.",
    },
    {
      q: "What should I do in a severe medical emergency?",
      a: "Do not wait for a website booking during an emergency. Immediately dial 108 for an ambulance, 112 for all-in-one emergency help, or 102 for pregnant women transport (Mahtari Express). These calls are free from any mobile phone or landline.",
    },
    {
      q: "What if I reach late or need to change my appointment time?",
      a: "You can easily reschedule your appointment from your Patient Dashboard without any penalty. Click 'Change date / time', choose a new available time slot, and save. You can also cancel an appointment if you are unable to visit.",
    },
    {
      q: "How does Sehat Saathi calculate the distance from my village?",
      a: "Sehat Saathi calculates straight-line road distance in kilometres from your selected village or town (or your device GPS if enabled) to each health centre. You can change your village anytime from the top navigation bar.",
    },
    {
      q: "How can hospital staff or doctors update their hospital timings?",
      a: "Verified hospital staff can log in through the 'Provider Dashboard' to update OPD consultation hours, add or edit doctor profiles, manage appointment slots, and block dates when a doctor is on leave.",
    },
  ];

  return (
    <div className="container-page py-10 space-y-8 max-w-3xl">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
          <HelpCircle className="h-4 w-4" />
          <span>Patient Helpdesk</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground font-display">
          {t("faq.title")}
        </h1>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          Common questions about finding hospitals, booking doctors, and using Sehat Saathi in rural areas.
        </p>
      </div>

      {/* Accordion FAQ list */}
      <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-sm">
        <Accordion type="single" collapsible className="w-full space-y-2">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="border-b border-border/60 last:border-0 py-1"
            >
              <AccordionTrigger className="text-left font-bold text-sm sm:text-base text-foreground hover:text-primary transition-colors py-4">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-xs sm:text-sm text-muted-foreground leading-relaxed pb-4">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      {/* Help banner */}
      <div className="p-6 rounded-2xl bg-muted/50 border border-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="font-bold text-foreground text-sm">Still have questions?</h4>
          <p className="text-xs text-muted-foreground">
            Call the national toll-free health advice helpline on 104.
          </p>
        </div>
        <a href="tel:104">
          <Button variant="outline" className="gap-2 font-bold text-xs h-9">
            <PhoneCall className="h-3.5 w-3.5 text-primary" />
            <span>Call 104 Free</span>
          </Button>
        </a>
      </div>
    </div>
  );
}
