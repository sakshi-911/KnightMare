import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDate } from "../utils/games";

const tick = { fill: "#b0bec8", fontSize: 13 };

const ProgressGraph = ({ history }) => {
  const data = history.map(({ score, date }, index) => ({ game: index + 1, score, date }));
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
        <CartesianGrid vertical={false} stroke="#38495680" />
        <XAxis dataKey="game" tick={tick} tickLine={false} axisLine={false} minTickGap={40} />
        <YAxis tick={tick} tickLine={false} axisLine={false} domain={[0, "auto"]} allowDecimals={false} />
        <Tooltip
          contentStyle={{ background: "#1c2a36", border: "none", borderRadius: 10, color: "#eef3f5" }}
          itemStyle={{ color: "#eef3f5" }}
          labelFormatter={(game) => `Game ${game}, ${formatDate(data[game - 1].date)}`}
          formatter={(score) => [score, "Score"]}
        />
        <Area type="monotone" dataKey="score" stroke="#ff5a5f" strokeWidth={2} fill="#ff5a5f" fillOpacity={0.16} dot={data.length < 2 ? { r: 3, fill: "#ff5a5f" } : false} />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default ProgressGraph;
