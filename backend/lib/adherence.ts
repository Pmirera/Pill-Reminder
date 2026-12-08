const MISSED_DOSE_GRACE_PERIOD_MS = 15 * 60 * 1000;
const DOSE_MATCH_WINDOW_MS = 4 * 60 * 60 * 1000;
const TRACKING_DAYS = 30;
const TRACKING_WINDOW_MS = TRACKING_DAYS * 86400 * 1000;

interface ScheduledMedication {
  _id?: { toString(): string };
  name?: string;
  is_active?: boolean;
  start_date?: Date | string;
  end_date?: Date | string;
}

interface ScheduledReminder {
  _id?: { toString(): string };
  reminder_time: string;
  days_of_week: number[];
  timezone?: string;
  created_at?: Date | string;
  medication?: ScheduledMedication | null;
}

interface ComplianceEntry {
  _id?: { toString(): string };
  medication: { toString(): string };
  scheduled_time: Date | string;
  taken?: boolean;
  taken_time?: Date | string;
}

interface DoseSlot {
  reminderId: string;
  medicationId: string;
  medicationName: string;
  scheduledTime: string;
  timezone: string;
  localDate: string;
  status: 'upcoming' | 'due' | 'missed' | 'taken' | 'skipped';
  takenTime?: string;
  complianceId?: string;
  isToday: boolean;
}

function getLocalParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

function getLocalDate(date: Date, timezone: string) {
  const { year, month, day } = getLocalParts(date, timezone);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function localDateTimeToUtc(date: string, time: string, timezone: string) {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let timestamp = target;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const local = getLocalParts(new Date(timestamp), timezone);
    const represented = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
    const difference = target - represented;
    timestamp += difference;
    if (difference === 0) break;
  }

  return new Date(timestamp);
}

function dateToMillis(value?: Date | string) {
  if (!value) return undefined;
  const millis = new Date(value).getTime();
  return Number.isNaN(millis) ? undefined : millis;
}

export function isValidTimeZone(timezone: string) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

export function buildAdherenceDashboard(
  reminders: ScheduledReminder[],
  entries: ComplianceEntry[],
  fallbackTimezone: string,
  now = new Date(),
) {
  const slots: DoseSlot[] = [];
  const scheduledSlotKeys = new Set<string>();
  const usedEntries = new Set<number>();
  const sortedEntries = entries
    .map((entry, index) => ({ entry, index, scheduledMillis: new Date(entry.scheduled_time).getTime() }))
    .filter(({ scheduledMillis }) => Number.isFinite(scheduledMillis))
    .sort((a, b) => a.scheduledMillis - b.scheduledMillis);

  for (const reminder of reminders) {
    const medication = reminder.medication;
    const medicationId = medication?._id?.toString();
    const reminderId = reminder._id?.toString();
    if (!medication || !medicationId || !reminderId || medication.is_active === false) continue;

    const timezone = reminder.timezone && isValidTimeZone(reminder.timezone)
      ? reminder.timezone
      : fallbackTimezone;
    const today = getLocalDate(now, timezone);
    const todayUtc = new Date(`${today}T12:00:00.000Z`);
    const dates: string[] = [];
    for (let offset = TRACKING_DAYS - 1; offset >= 0; offset -= 1) {
      const date = new Date(todayUtc);
      date.setUTCDate(date.getUTCDate() - offset);
      dates.push(date.toISOString().slice(0, 10));
    }

    const [hour, minute] = reminder.reminder_time.split(':').map(Number);
    if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) continue;

    for (const date of dates) {
      const weekday = new Date(`${date}T12:00:00.000Z`).getUTCDay();
      if (!reminder.days_of_week?.includes(weekday)) continue;

      const scheduledTime = localDateTimeToUtc(date, reminder.reminder_time, timezone);
      const scheduledMillis = scheduledTime.getTime();
      const createdMillis = dateToMillis(reminder.created_at);
      const medicationStart = dateToMillis(medication.start_date);
      const medicationEnd = dateToMillis(medication.end_date);
      if (
        (createdMillis !== undefined && scheduledMillis < createdMillis) ||
        (medicationStart !== undefined && scheduledMillis < medicationStart) ||
        (medicationEnd !== undefined && scheduledMillis > medicationEnd)
      ) continue;

      const slotKey = `${medicationId}:${scheduledTime.toISOString()}`;
      if (scheduledSlotKeys.has(slotKey)) continue;
      scheduledSlotKeys.add(slotKey);

      let matchedIndex = -1;
      let closestDistance = DOSE_MATCH_WINDOW_MS + 1;
      for (const { entry, index, scheduledMillis: entryMillis } of sortedEntries) {
        if (usedEntries.has(index) || entry.medication.toString() !== medicationId) continue;
        const distance = Math.abs(entryMillis - scheduledMillis);
        if (distance < closestDistance) {
          closestDistance = distance;
          matchedIndex = index;
        }
      }

      const matchedEntry = matchedIndex >= 0 && closestDistance <= DOSE_MATCH_WINDOW_MS
        ? entries[matchedIndex]
        : undefined;
      if (matchedEntry) usedEntries.add(matchedIndex);

      const status: DoseSlot['status'] = matchedEntry
        ? matchedEntry.taken ? 'taken' : 'skipped'
        : now.getTime() < scheduledMillis
          ? 'upcoming'
          : now.getTime() < scheduledMillis + MISSED_DOSE_GRACE_PERIOD_MS
            ? 'due'
            : 'missed';

      slots.push({
        reminderId,
        medicationId,
        medicationName: medication.name || 'Medication',
        scheduledTime: scheduledTime.toISOString(),
        timezone,
        localDate: date,
        status,
        takenTime: matchedEntry?.taken_time ? new Date(matchedEntry.taken_time).toISOString() : undefined,
        complianceId: matchedEntry?._id?.toString(),
        isToday: date === today,
      });
    }
  }

  let totalDoses = 0;
  let dosesTaken = 0;
  let missedDoses = 0;

  for (const slot of slots) {
    if (slot.status === 'upcoming' || slot.status === 'due') continue;
    totalDoses += 1;
    if (slot.status === 'taken') dosesTaken += 1;
    if (slot.status === 'missed' || slot.status === 'skipped') missedDoses += 1;
  }

  for (let index = 0; index < entries.length; index += 1) {
    if (usedEntries.has(index)) continue;
    const entry = entries[index];
    const scheduledMillis = new Date(entry.scheduled_time).getTime();
    if (scheduledMillis < now.getTime() - TRACKING_WINDOW_MS || scheduledMillis > now.getTime()) continue;
    totalDoses += 1;
    if (entry.taken) dosesTaken += 1;
    else missedDoses += 1;
  }

  return {
    total_doses: totalDoses,
    doses_taken: dosesTaken,
    missed_doses: missedDoses,
    adherence_rate: totalDoses ? Math.round((dosesTaken / totalDoses) * 10000) / 100 : 0,
    doses: slots.filter((slot) => slot.isToday).sort(
      (a, b) => a.scheduledTime.localeCompare(b.scheduledTime),
    ),
  };
}
