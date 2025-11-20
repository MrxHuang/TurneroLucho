import { motion } from "framer-motion";

export default function Logo() {
  return (
    <motion.div
      className="flex items-center select-none"
      initial={{ rotate: -2, scale: 0.98, opacity: 0 }}
      animate={{ rotate: 0, scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 14 }}
    >
      <svg
        width="42"
        height="42"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
        className="mr-3"
      >
        <g fill="none" stroke="#fff" strokeWidth="2.5">
          <circle cx="32" cy="32" r="28" fill="#000" />
          <circle cx="22" cy="26" r="3" fill="#fff" />
          <circle cx="42" cy="26" r="3" fill="#fff" />
          <path d="M20 38c8 6 16 6 24 0" strokeLinecap="round" />
        </g>
      </svg>
      <div className="leading-none">
        <div className="text-xl font-black tracking-tight">{`Lucho's Food and Hoes`}</div>
        <div className="text-[10px] uppercase tracking-[0.3em] -mt-0.5">Turnos</div>
      </div>
    </motion.div>
  );
}


