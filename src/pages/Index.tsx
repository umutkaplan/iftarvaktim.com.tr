import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchStates, fetchDistricts, fetchDailyPrayerTimes, fetchWeeklyPrayerTimes, formatStateName, formatDistrictName } from "@/lib/api";
import { apiEntryToDailyTimes, formatDateTurkish, getRamazanCountdown } from "@/lib/prayer-times";
import { detectCityFromIP, matchCityToState } from "@/lib/geolocation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CitySelect } from "@/components/CitySelect";
import { Countdown } from "@/components/Countdown";
import { SahurIftarCards, DailyPrayerCards } from "@/components/PrayerCards";
import { WeeklyTable } from "@/components/WeeklyTable";
import { BayramNamaziCard } from "@/components/BayramNamaziCard";
import { HadithCard } from "@/components/HadithCard";
import { ShareButton } from "@/components/ShareButton";
import { RamazanCalendar } from "@/components/RamazanCalendar";
import { RecipesSection } from "@/components/RecipesSection";
import { RestaurantsSection } from "@/components/RestaurantsSection";
import { DonationBanner } from "@/components/DonationBanner";
import { Skeleton } from "@/components/ui/skeleton";
import { Moon } from "lucide-react";
import { toast } from "@/hooks/use-toast";

// Default: İstanbul (539) -> İstanbul merkez (9541)
const DEFAULT_STATE_ID = "539";
const DEFAULT_DISTRICT_ID = "9541";

function getSavedLocation() {
  try {
    const stateId = localStorage.getItem("selectedStateId") || "";
    const districtId = localStorage.getItem("selectedDistrictId") || "";
    return { stateId, districtId };
  } catch {
    return { stateId: "", districtId: "" };
  }
}

const Index = () => {
  const saved = getSavedLocation();
  const [selectedStateId, setSelectedStateId] = useState(saved.stateId);
  const [selectedDistrictId, setSelectedDistrictId] = useState(saved.districtId);
  const [isDetecting, setIsDetecting] = useState(false);
  const autoDetectDone = useRef(false);

  const today = new Date();
  const ramazan = getRamazanCountdown();

  // Fetch states
  const { data: states = [], isLoading: isLoadingStates } = useQuery({
    queryKey: ["states"],
    queryFn: fetchStates,
    staleTime: Infinity,
  });

  // Fetch districts for selected state
  const { data: districts = [], isLoading: isLoadingDistricts } = useQuery({
    queryKey: ["districts", selectedStateId],
    queryFn: () => fetchDistricts(selectedStateId),
    staleTime: Infinity,
    enabled: !!selectedStateId,
  });

  // Fetch daily prayer times
  const { data: dailyEntry, isLoading: isLoadingDaily } = useQuery({
    queryKey: ["daily-prayer", selectedDistrictId],
    queryFn: () => fetchDailyPrayerTimes(selectedDistrictId),
    staleTime: 1000 * 60 * 60,
    enabled: !!selectedDistrictId,
  });

  // Fetch weekly prayer times
  const { data: weeklyEntries = [], isLoading: isLoadingWeekly } = useQuery({
    queryKey: ["weekly-prayer", selectedDistrictId],
    queryFn: () => fetchWeeklyPrayerTimes(selectedDistrictId),
    staleTime: 1000 * 60 * 60,
    enabled: !!selectedDistrictId,
  });

  // Auto-detect location from IP on first visit
  useEffect(() => {
    if (autoDetectDone.current) return;
    if (states.length === 0) return;
    // If user already has a saved location, skip auto-detect
    if (saved.stateId) {
      autoDetectDone.current = true;
      // If no stateId set yet, use saved
      if (!selectedStateId) {
        setSelectedStateId(saved.stateId);
      }
      return;
    }
    autoDetectDone.current = true;
    handleDetectLocation(true);
  }, [states]);

  const handleDetectLocation = useCallback(async (silent = false) => {
    if (states.length === 0) return;
    setIsDetecting(true);
    try {
      const cityName = await detectCityFromIP();
      if (cityName) {
        const matched = matchCityToState(cityName, states);
        if (matched) {
          setSelectedStateId(matched._id);
          localStorage.setItem("selectedStateId", matched._id);
          setSelectedDistrictId("");
          localStorage.removeItem("selectedDistrictId");
          if (!silent) {
            toast({ title: "📍 Konum algılandı", description: `${formatStateName(matched.name)} olarak ayarlandı.` });
          }
        } else if (!silent) {
          // Fallback to Istanbul
          setSelectedStateId(DEFAULT_STATE_ID);
          localStorage.setItem("selectedStateId", DEFAULT_STATE_ID);
          toast({ title: "Konum algılanamadı", description: "Varsayılan olarak İstanbul seçildi.", variant: "destructive" });
        } else {
          setSelectedStateId(DEFAULT_STATE_ID);
          localStorage.setItem("selectedStateId", DEFAULT_STATE_ID);
        }
      } else {
        setSelectedStateId(DEFAULT_STATE_ID);
        localStorage.setItem("selectedStateId", DEFAULT_STATE_ID);
        if (!silent) {
          toast({ title: "Konum algılanamadı", description: "Varsayılan olarak İstanbul seçildi.", variant: "destructive" });
        }
      }
    } catch {
      setSelectedStateId(DEFAULT_STATE_ID);
      localStorage.setItem("selectedStateId", DEFAULT_STATE_ID);
    } finally {
      setIsDetecting(false);
    }
  }, [states]);

  const todayTimes = dailyEntry ? apiEntryToDailyTimes(dailyEntry) : null;
  const hijriDate = dailyEntry?.hijri_date?.full_date;

  // Find display names
  const selectedState = states.find((s) => s._id === selectedStateId);
  const selectedDistrict = districts.find((d) => d._id === selectedDistrictId);
  const cityDisplayName = selectedState
    ? `${formatStateName(selectedState.name)}${selectedDistrict ? ` ${formatDistrictName(selectedDistrict.name)}` : ""}`
    : "İstanbul";

  const handleStateChange = useCallback((stateId: string) => {
    setSelectedStateId(stateId);
    localStorage.setItem("selectedStateId", stateId);
    setSelectedDistrictId("");
    localStorage.removeItem("selectedDistrictId");
  }, []);

  const handleDistrictChange = useCallback((districtId: string) => {
    setSelectedDistrictId(districtId);
    localStorage.setItem("selectedDistrictId", districtId);
  }, []);

  // Auto-select first district when districts load and no district is selected
  if (districts.length > 0 && !selectedDistrictId) {
    const firstDistrict = districts[0];
    setSelectedDistrictId(firstDistrict._id);
    localStorage.setItem("selectedDistrictId", firstDistrict._id);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto max-w-2xl flex items-center justify-between px-4 py-2.5 sm:py-3">
          <div className="flex items-center gap-2">
            <Moon className="h-5 w-5 text-primary animate-float" />
            <span className="font-bold text-base sm:text-lg text-foreground">İftar Vakti</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto max-w-2xl px-4 py-5 sm:py-6 space-y-5 sm:space-y-6">
        {/* Title Section */}
        <section className="text-center space-y-1.5 sm:space-y-2 animate-fade-in opacity-0">
          <p className="text-xs sm:text-sm font-semibold text-primary tracking-widest uppercase">
            Ramazan 2026
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground">
            İftara Ne Kadar Kaldı?
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm">
            {cityDisplayName} İftar ve Sahur Vakitleri
          </p>
          {!ramazan.started && ramazan.daysLeft > 0 && (
            <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 animate-scale-in">
              <span className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium text-primary">
                Ramazana {ramazan.daysLeft} gün kaldı.
              </span>
            </div>
          )}
        </section>

        {/* City Select & Date */}
        <section className="flex flex-col items-center gap-2.5 sm:gap-3 animate-fade-in opacity-0" style={{ animationDelay: "0.1s" }}>
          <CitySelect
            states={states}
            districts={districts}
            selectedStateId={selectedStateId}
            selectedDistrictId={selectedDistrictId}
            onStateChange={handleStateChange}
            onDistrictChange={handleDistrictChange}
            isLoadingStates={isLoadingStates}
            isLoadingDistricts={isLoadingDistricts}
            onDetectLocation={() => handleDetectLocation(false)}
            isDetecting={isDetecting}
          />
          <div className="text-center">
            <p className="text-xs sm:text-sm text-foreground font-medium">{formatDateTurkish(today)}</p>
            {hijriDate && <p className="text-[10px] sm:text-xs text-muted-foreground">{hijriDate}</p>}
          </div>
        </section>

        {/* Countdown */}
        {isLoadingDaily || !dailyEntry ? (
          <Skeleton className="h-48 rounded-2xl" />
        ) : (
          <Countdown times={dailyEntry.times} cityName={cityDisplayName} />
        )}

        {/* Sahur & Iftar Cards */}
        {isLoadingDaily || !todayTimes ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        ) : (
          <SahurIftarCards times={todayTimes} />
        )}

        {/* Share */}
        {todayTimes && (
          <div className="flex justify-center">
            <ShareButton cityName={cityDisplayName} times={todayTimes} />
          </div>
        )}

        {/* Hadith */}
        <HadithCard />

        {/* Daily Prayer Times */}
        {isLoadingDaily || !todayTimes ? (
          <Skeleton className="h-24 rounded-xl" />
        ) : (
          <section className="animate-fade-in-up opacity-0" style={{ animationDelay: "0.65s" }}>
            <h2 className="text-base sm:text-lg font-semibold text-foreground mb-2.5 sm:mb-3">Günlük Namaz Vakitleri</h2>
            <DailyPrayerCards times={todayTimes} />
          </section>
        )}

        {/* Bayram Namazı */}
        {todayTimes && (
          <BayramNamaziCard cityName={cityDisplayName} gunesTime={todayTimes.gunes} />
        )}

        {/* Weekly Table */}
        <section>
          <h2 className="text-base sm:text-lg font-semibold text-foreground mb-2.5 sm:mb-3 animate-fade-in opacity-0" style={{ animationDelay: "0.7s" }}>Haftalık İmsakiye</h2>
          {isLoadingWeekly || weeklyEntries.length === 0 ? (
            <Skeleton className="h-64 rounded-xl" />
          ) : (
            <WeeklyTable weeklyTimes={weeklyEntries} />
          )}
        </section>

        {/* Restaurants */}
        <RestaurantsSection cityName={cityDisplayName} />

        {/* Ramazan Calendar */}
        <RamazanCalendar />

        {/* Recipes */}
        <RecipesSection />

        {/* Donation Banner */}
        <DonationBanner />

        {/* Footer */}
        <footer className="text-center text-[10px] sm:text-xs text-muted-foreground py-4 sm:py-6 animate-fade-in opacity-0" style={{ animationDelay: "1.2s" }}>
          <p>Namaz vakitleri T.C. Diyanet İşleri Başkanlığı verileri ile sağlanmaktadır.</p>
          <p className="mt-1">© 2026 İftar Vakti</p>
        </footer>
      </main>

    </div>
  );
};

export default Index;
