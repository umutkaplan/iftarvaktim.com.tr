import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";
import type { ApiPrayerTimeEntry } from "@/lib/api";

interface WeeklyTableProps {
  weeklyTimes: ApiPrayerTimeEntry[];
}

export function WeeklyTable({ weeklyTimes }: WeeklyTableProps) {
  const todayStr = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden animate-fade-in-up opacity-0" style={{ animationDelay: "0.75s" }}>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-primary/10 hover:bg-primary/10">
              <TableHead className="font-semibold text-foreground text-xs sm:text-sm">Tarih</TableHead>
              <TableHead className="font-semibold text-foreground text-center text-xs sm:text-sm">Sahur</TableHead>
              <TableHead className="font-semibold text-foreground text-center text-xs sm:text-sm">İftar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {weeklyTimes.map((day) => {
              const date = parseISO(day.date);
              const dayStr = format(date, "yyyy-MM-dd");
              const isToday = dayStr === todayStr;
              return (
                <TableRow
                  key={dayStr}
                  className={`transition-colors duration-200 ${isToday ? "bg-primary/5 font-semibold" : "hover:bg-muted/50"}`}
                >
                  <TableCell className="py-2.5 sm:py-3 text-xs sm:text-sm">
                    <span className={isToday ? "text-primary font-bold" : ""}>
                      {format(date, "d MMM, EEE", { locale: tr })}
                      {isToday && <span className="ml-1.5 sm:ml-2 text-[10px] sm:text-xs bg-primary text-primary-foreground px-1.5 sm:px-2 py-0.5 rounded-full">Bugün</span>}
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-sm sm:text-base py-2.5 sm:py-3">{day.times.imsak}</TableCell>
                  <TableCell className="text-center text-sm sm:text-base py-2.5 sm:py-3">{day.times.aksam}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
