import { useState, type ComponentProps, type Ref } from "react";
import type { DayPicker } from "react-day-picker";
import { CalendarDays, ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import { Calendar } from "@/components/Calendar/Calendar.component";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/Popover/Popover.component";
import { cn } from "@/utils/cn.utils";

type DateOfBirthPickerProps = ComponentProps<typeof DayPicker> & {
  date: Date | undefined;
  onSelectDate: (date?: Date) => void;
  placeholder?: string;
  ref?: Ref<HTMLButtonElement>;
  triggerClassName?: string;
  showCalendarIcon?: boolean;
  "aria-label"?: string;
  "aria-invalid"?: ComponentProps<"button">["aria-invalid"];
  "aria-describedby"?: string;
};

export function DateOfBirthPicker({
  date,
  onSelectDate,
  id = "date",
  ref,
  triggerClassName,
  showCalendarIcon,
  locale,
  "aria-label": label,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  startMonth,
  endMonth,
  placeholder = "Selecionar data"
}: DateOfBirthPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          id={id}
          ref={ref}
          aria-label={label}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className={cn("w-full justify-between font-normal", triggerClassName)}
        >
          {showCalendarIcon && <CalendarDays aria-hidden="true" />}
          <span className="flex-1 text-left">
            {date ? date.toLocaleDateString(locale?.code) : placeholder}
          </span>
          <ChevronDownIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
        <Calendar
          locale={locale}
          startMonth={startMonth}
          endMonth={endMonth}
          mode="single"
          className="bg-background w-auto"
          selected={date}
          defaultMonth={date}
          captionLayout="dropdown"
          onSelect={(date) => {
            onSelectDate(date);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
