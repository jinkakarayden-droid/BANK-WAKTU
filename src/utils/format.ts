export function formatTimer(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function formatChartDay(dateKey: string) {
  return `${dateKey.slice(8, 10)}/${dateKey.slice(5, 7)}`;
}

const jakartaOptions = { timeZone: "Asia/Jakarta" } as const;

const dayFormatter = new Intl.DateTimeFormat("id-ID", {
  ...jakartaOptions,
  weekday: "long",
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  ...jakartaOptions,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  ...jakartaOptions,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatCompletedAt(timestamp: number) {
  const date = new Date(timestamp);
  return {
    day: dayFormatter.format(date),
    date: dateFormatter.format(date),
    time: timeFormatter.format(date),
  };
}
