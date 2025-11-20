"use client";
import { motion } from "framer-motion";
import Logo from "../../ui/Logo";
import { IconArrowRight, IconTicket, IconUsers } from "../../ui/Icons";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 10 },
  },
};

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-white text-black relative overflow-hidden">
      {/* Decoración de fondo */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-black/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <header className="px-6 py-6 flex items-center justify-between border-b-2 border-black/20 relative z-20 bg-white/80 backdrop-blur-sm">
        <motion.a
          href="/"
          whileHover={{ x: -4 }}
          className="px-4 py-2 border-2 border-black hover:bg-black hover:text-white transition font-bold shadow-[3px_3px_0_#000] cursor-pointer"
        >
          ← Volver
        </motion.a>
        <Logo />
        <a className="px-4 py-2 border-2 border-black hover:bg-black hover:text-white transition font-bold shadow-[3px_3px_0_#000] cursor-pointer" href="/staff">
          Admin
        </a>
      </header>

      <main className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 relative z-10">
        <div className="max-w-5xl w-full">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-16"
          >
            {/* Hero Section */}
            <motion.div variants={itemVariants} className="text-center space-y-6 mb-12">
              <motion.h1
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 80, damping: 15 }}
                className="text-6xl md:text-7xl font-black leading-tight tracking-tight"
              >
                Sistema de Turnos
              </motion.h1>
              <div className="flex justify-center">
                <div className="h-1 w-40 bg-black" />
              </div>
              <p className="text-lg text-black/70 font-medium max-w-2xl mx-auto">
                Accede a las diferentes opciones para gestionar tu experiencia
              </p>
            </motion.div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Cliente Card */}
              <motion.a
                href="/turnos"
                variants={itemVariants}
                whileHover={{ y: -8, boxShadow: "12px 16px 0 #000" }}
                className="border-2 border-black p-10 shadow-[8px_12px_0_#000] hover:shadow-[12px_16px_0_#000] transition-all bg-white group rounded-xl cursor-pointer"
              >
                <div className="space-y-6">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="inline-block p-4 bg-black rounded-xl"
                  >
                    <IconTicket size={40} className="text-white" />
                  </motion.div>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black">Solicitar Turno</h2>
                    <div className="h-0.5 w-16 bg-black" />
                  </div>
                  <p className="text-black/70 text-sm leading-relaxed font-medium">
                    Selecciona tu canal y categoría, recibe tu número de turno al instante y sigue tu progreso en tiempo real.
                  </p>
                  <motion.div
                    whileHover={{ x: 6 }}
                    className="inline-flex items-center gap-3 mt-6 px-8 py-4 border-2 border-black bg-black text-white font-bold shadow-[4px_6px_0_#000] hover:shadow-[6px_8px_0_#000] transition-all text-sm rounded-lg group/btn"
                  >
                    <span>Solicitar Turno</span>
                    <motion.div
                      whileHover={{ x: 4 }}
                    >
                      <IconArrowRight size={18} />
                    </motion.div>
                  </motion.div>
                </div>
              </motion.a>

              {/* Staff Card */}
              <motion.a
                href="/staff"
                variants={itemVariants}
                whileHover={{ y: -8, boxShadow: "12px 16px 0 #000" }}
                className="border-2 border-black p-10 shadow-[8px_12px_0_#000] hover:shadow-[12px_16px_0_#000] transition-all bg-white group rounded-xl cursor-pointer"
              >
                <div className="space-y-6">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    className="inline-block p-4 bg-black rounded-xl"
                  >
                    <IconUsers size={40} className="text-white" />
                  </motion.div>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black">Panel de Control</h2>
                    <div className="h-0.5 w-16 bg-black" />
                  </div>
                  <p className="text-black/70 text-sm leading-relaxed font-medium">
                    Gestiona la cola de espera, llama clientes y supervisa el estado de todas las atenciones con facilidad.
                  </p>
                  <motion.div
                    whileHover={{ x: 6 }}
                    className="inline-flex items-center gap-3 mt-6 px-8 py-4 border-2 border-black bg-black text-white font-bold shadow-[4px_6px_0_#000] hover:shadow-[6px_8px_0_#000] transition-all text-sm rounded-lg group/btn"
                  >
                    <span>Ir a Control</span>
                    <motion.div
                      whileHover={{ x: 4 }}
                    >
                      <IconArrowRight size={18} />
                    </motion.div>
                  </motion.div>
                </div>
              </motion.a>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
