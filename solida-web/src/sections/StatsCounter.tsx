import CountUp from "react-countup";
import { stats } from "@/data/hero";

/** Les chiffres clés, comptés à l'entrée en vue. */
const StatsCounter = () => (
  <div id="counter" className="padding-x-lg xl:mt-0 md:mt-32 mt-18 relative z-10">
    <div className="mx-auto grid-4-cols">
      {stats.map((item) => (
        <div
          key={item.label}
          className="card-border rounded-2xl p-7 flex flex-col justify-center gap-1"
        >
          <div className="text-paper text-4xl md:text-5xl font-bold font-display tabular tracking-tight">
            <CountUp end={item.value} suffix={item.suffix} enableScrollSpy scrollSpyOnce />
          </div>
          <div className="text-paper text-base font-medium">{item.label}</div>
          <p className="text-paper-faint text-sm leading-snug">{item.hint}</p>
        </div>
      ))}
    </div>
  </div>
);

export default StatsCounter;
