import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronsUpDown, Check } from "lucide-react";
import type { ApiState, ApiDistrict } from "@/lib/api";
import { formatStateName, formatDistrictName } from "@/lib/api";
import { normalizeLocationName } from "@/lib/geolocation";
import { cn } from "@/lib/utils";

interface CitySelectProps {
  states: ApiState[];
  districts: ApiDistrict[];
  selectedStateId: string;
  selectedDistrictId: string;
  onStateChange: (stateId: string) => void;
  onDistrictChange: (districtId: string) => void;
  isLoadingStates?: boolean;
  isLoadingDistricts?: boolean;
  selectedStateName?: string;
}

function getDistrictDisplayName(district: ApiDistrict, stateName?: string): string {
  if (stateName && normalizeLocationName(district.name) === normalizeLocationName(stateName)) {
    return "Merkez";
  }
  return formatDistrictName(district.name);
}

export function CitySelect({
  states,
  districts,
  selectedStateId,
  selectedDistrictId,
  onStateChange,
  onDistrictChange,
  isLoadingStates,
  isLoadingDistricts,
  selectedStateName,
}: CitySelectProps) {
  const [stateOpen, setStateOpen] = useState(false);
  const [districtOpen, setDistrictOpen] = useState(false);

  const selectedState = states.find((s) => s._id === selectedStateId);
  const selectedDistrict = districts.find((d) => d._id === selectedDistrictId);

  return (
    <div className="flex flex-col items-center gap-2.5 w-full max-w-md animate-fade-in opacity-0" style={{ animationDelay: "0.15s" }}>
      <div className="flex flex-row gap-2 sm:gap-3 w-full">
        {/* İl Seçimi */}
        {isLoadingStates ? (
          <Skeleton className="h-11 sm:h-12 flex-1 rounded-md" />
        ) : (
          <Popover open={stateOpen} onOpenChange={setStateOpen}>
            <PopoverTrigger asChild>
              <button
                role="combobox"
                aria-expanded={stateOpen}
                className="flex items-center justify-between bg-card border border-border h-11 sm:h-12 text-sm sm:text-base transition-all duration-200 hover:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none flex-1 rounded-md px-3"
              >
                <span className={cn("truncate", !selectedState && "text-muted-foreground")}>
                  {selectedState ? formatStateName(selectedState.name) : "İl seçin"}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
              <Command>
                <CommandInput placeholder="İl ara..." />
                <CommandList>
                  <CommandEmpty>Sonuç bulunamadı.</CommandEmpty>
                  <CommandGroup>
                    {states.map((state) => (
                      <CommandItem
                        key={state._id}
                        value={formatStateName(state.name)}
                        onSelect={() => {
                          onStateChange(state._id);
                          setStateOpen(false);
                        }}
                      >
                        <Check className={cn("mr-2 h-4 w-4", selectedStateId === state._id ? "opacity-100" : "opacity-0")} />
                        {formatStateName(state.name)}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        )}

        {/* İlçe Seçimi */}
        {isLoadingDistricts ? (
          <Skeleton className="h-11 sm:h-12 flex-1 rounded-md" />
        ) : (
          <Popover open={districtOpen} onOpenChange={setDistrictOpen}>
            <PopoverTrigger asChild>
              <button
                role="combobox"
                aria-expanded={districtOpen}
                className="flex items-center justify-between bg-card border border-border h-11 sm:h-12 text-sm sm:text-base transition-all duration-200 hover:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none flex-1 rounded-md px-3"
              >
                <span className={cn("truncate", !selectedDistrict && "text-muted-foreground")}>
                  {selectedDistrict ? getDistrictDisplayName(selectedDistrict, selectedStateName) : "İlçe seçin"}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
              <Command>
                <CommandInput placeholder="İlçe ara..." />
                <CommandList>
                  <CommandEmpty>Sonuç bulunamadı.</CommandEmpty>
                  <CommandGroup>
                    {districts.map((district) => {
                      const displayName = getDistrictDisplayName(district, selectedStateName);
                      return (
                        <CommandItem
                          key={district._id}
                          value={displayName}
                          onSelect={() => {
                            onDistrictChange(district._id);
                            setDistrictOpen(false);
                          }}
                        >
                          <Check className={cn("mr-2 h-4 w-4", selectedDistrictId === district._id ? "opacity-100" : "opacity-0")} />
                          {displayName}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  );
}
