import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const MONTHS = [
  "Січень",
  "Лютий",
  "Березень",
  "Квітень",
  "Травень",
  "Червень",
  "Липень",
  "Серпень",
  "Вересень",
  "Жовтень",
  "Листопад",
  "Грудень",
];

const WEEKDAYS = [
  "Неділя",
  "Понеділок",
  "Вівторок",
  "Середа",
  "Четвер",
  "П'ятниця",
  "Субота",
];

export async function generateCalendarImage(data) {
  const width = 1250;
  const height = 1000;

  const { day, month, year } = data.date;

  // Дата створюється з календарних даних SunCalc
  const date = new Date(Date.UTC(year, month - 1, day));

  const monthName = MONTHS[month - 1].toLocaleUpperCase("uk-UA");
  const weekday = WEEKDAYS[date.getUTCDay()].toLocaleUpperCase("uk-UA");

  const isSunday = date.getUTCDay() === 0;

  const background = "#E9D7B5";
  const textColor = isSunday ? "#B3261E" : "#292116";

  // Астрономічні дані
  const sunRise = data.sun.sunrise ?? "—";
  const sunSet = data.sun.sunset ?? "—";

  const dayHours = data.sun.dayLength?.hours;
  const dayMinutes = data.sun.dayLength?.minutes;

  const dayLength =
    dayHours !== undefined && dayMinutes !== undefined
      ? `${dayHours} год. ${dayMinutes} хв.`
      : "—";

  const moonRise = data.moon.rise ?? "—";
  const moonSet = data.moon.set ?? "—";
  const moonPhase = data.moon.phase ?? "—";
  const moonIllumination = data.moon.illumination ?? "—";

  let closestPhase = "—";

  if (data.closestPhase) {
    const phaseDay = data.closestPhase.day;
    const phaseTime = data.closestPhase.time ?? "";
    const phaseDate = `${String(phaseDay).padStart(2, "0")}.${String(data.closestPhase.month).padStart(2, "0")}`;
    closestPhase = `${data.closestPhase.phase}: ${phaseDate} ${phaseTime}`;
  }

  const svg = `
    <svg width="${width}" height="${height}"
         xmlns="http://www.w3.org/2000/svg">

      <rect width="100%" height="100%" fill="${background}"/>

      <g fill="none" stroke="${textColor}" stroke-width="3">
        <path d="M 60 125 H 250"/>
        <path d="M 450 125 H 640"/>
        <path d="M 60 835 H 1190"/>
      </g>

      <g font-family="Arial, sans-serif"
         fill="${textColor}" text-anchor="middle">

        <!-- Рік -->
        <text x="350" y="150"
              font-size="64" font-weight="bold">${year}</text>

        <!-- Місяць -->
        <text x="350" y="260"
              font-size="64" font-weight="bold">${monthName}</text>

        <!-- Число -->
        <text x="350" y="650"
              font-size="430" font-weight="bold">${day}</text>

        <!-- День тижня -->
        <text x="350" y="800"
              font-size="64" font-weight="bold">${weekday}</text>

        <!-- Сонце -->
        <text x="900" y="150"
              font-size="64" font-weight="bold">🌞</text>

        <text x="900" y="220"
              font-size="48" font-weight="bold">Схід  ${sunRise}</text>

        <text x="900" y="290"
              font-size="48" font-weight="bold">Захід  ${sunSet}</text>

        <text x="900" y="360"
              font-size="48" font-weight="bold">День ${dayLength}</text>

        <!-- Місяць -->
        <text x="900" y="500"
              font-size="64" font-weight="bold">🌙</text>

        <text x="900" y="570"
              font-size="48" font-weight="bold">Схід  ${moonRise}</text>

        <text x="900" y="650"
              font-size="48" font-weight="bold">Захід  ${moonSet}</text>

        <text x="900" y="720"
              font-size="48" font-weight="bold">${moonPhase} ${moonIllumination}</text>

        <text x="900" y="790"
              font-size="48" font-weight="bold">${closestPhase}</text>

      </g>
    </svg>
  `;

  const outputDir = path.resolve("output");
  await fs.mkdir(outputDir, { recursive: true });

  const outputPath = path.join(outputDir, "calendar.png");

  await sharp(Buffer.from(svg)).png().toFile(outputPath);

  return outputPath;
}
