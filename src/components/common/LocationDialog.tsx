import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Navigation, Search, Check } from "lucide-react";
import { useLocation, POPULAR_TOWNS, type UserLocation } from "@/lib/location-context";
import { useTranslation } from "@/lib/i18n";
import { toast } from "sonner";

interface LocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const LocationDialog: React.FC<LocationDialogProps> = ({ open, onOpenChange }) => {
  const { location, setLocation, requestGpsLocation, isLocating } = useLocation();
  const { t } = useTranslation();
  const [search, setSearch] = useState("");

  const filteredTowns = POPULAR_TOWNS.filter(
    (town) =>
      town.name.toLowerCase().includes(search.toLowerCase()) ||
      town.district.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (town: UserLocation) => {
    setLocation(town);
    onOpenChange(false);
    toast.success(`${t("location.set")}: ${town.name}, ${town.district}`);
  };

  const handleUseGps = async () => {
    const success = await requestGpsLocation();
    if (success) {
      toast.success(t("location.current"));
      onOpenChange(false);
    } else {
      toast.error(t("location.denied"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <MapPin className="h-5 w-5 text-primary" />
            {t("location.choose")}
          </DialogTitle>
          <DialogDescription>
            {t("location.notSet")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start gap-2 border-primary/30 bg-primary/5 hover:bg-primary/10 py-5 text-base font-medium"
            onClick={handleUseGps}
            disabled={isLocating}
          >
            <Navigation className={`h-4 w-4 text-primary ${isLocating ? "animate-spin" : ""}`} />
            {isLocating ? t("location.locating") : t("location.useMine")}
          </Button>

          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("location.searchPlaceholder")}
              className="pl-9 py-5 text-base"
            />
          </div>

          <div className="max-h-[260px] overflow-y-auto space-y-1 divide-y divide-border/40 pr-1">
            {filteredTowns.map((town) => {
              const isSelected = location.name === town.name;
              return (
                <button
                  key={`${town.name}-${town.district}`}
                  onClick={() => handleSelect(town)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${
                    isSelected ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <MapPin className={`h-4 w-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                    <div>
                      <div className="font-medium text-foreground">{town.name}</div>
                      <div className="text-xs text-muted-foreground">District: {town.district}</div>
                    </div>
                  </div>
                  {isSelected && <Check className="h-4 w-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
