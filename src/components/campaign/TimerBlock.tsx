interface TimerBlockProps {
  value: number;
  label: string;
}

export function TimerBlock({ value, label }: TimerBlockProps) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-12 h-12 md:w-14 md:h-14 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center overflow-hidden">
        <span className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent" />

        <span className="relative text-white font-black text-xl md:text-2xl tabular-nums leading-none">
          {String(value).padStart(2, "0")}
        </span>
      </div>

      <span className="mt-1 text-[9px] md:text-[10px] text-white/70 uppercase tracking-widest font-semibold">
        {label}
      </span>
    </div>
  );
}

export function Sep() {
  return (
    <span className="text-white/60 font-black text-xl md:text-2xl mb-5 leading-none select-none">
      :
    </span>
  );
}