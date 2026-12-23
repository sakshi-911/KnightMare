import CalendarHeatmap from "react-calendar-heatmap";

const DAY = 24 * 60 * 60 * 1000;

// Games per day over the last year
const HeatMap = ({ activity }) => {
  const counts = {};
  activity.forEach(({ date }) => {
    const day = new Date(date).toISOString().slice(0, 10);
    counts[day] = (counts[day] || 0) + 1;
  });
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[40rem]">
        <CalendarHeatmap
          startDate={new Date(Date.now() - 365 * DAY)}
          endDate={new Date()}
          values={Object.entries(counts).map(([date, count]) => ({ date, count }))}
          classForValue={(value) => (value ? `color-scale-${Math.min(value.count, 4)}` : "color-empty")}
          titleForValue={(value) => (value ? `${value.date}: ${value.count} game${value.count === 1 ? "" : "s"}` : "No games")}
        />
      </div>
    </div>
  );
};

export default HeatMap;
