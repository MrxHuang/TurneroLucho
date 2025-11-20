"use client";
import { motion } from "framer-motion";
import Logo from "../ui/Logo";
import { IconArrowRight, IconTicket, IconUsers, IconClock, IconCheckCircle } from "../ui/Icons";

export default function Landing() {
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
  return (
    <div className="min-h-screen bg-white text-black relative overflow-hidden flex items-center justify-center">
      {/* Decoración - Líneas en background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-black/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
      
      {/* Contenido Principal */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 60, damping: 20 }}
        className="text-center space-y-12 px-4 relative z-10 max-w-3xl"
      >
        {/* Logo Centrado */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 80 }}
          className="flex justify-center mb-8"
        >
          <div className="inline-block p-6  rounded-2xl shadow-[12px_12px_0_#000] border-2 border-black hover:shadow-[16px_16px_0_#000] transition-all">
            <Logo />
          </div>
        </motion.div>

        {/* Título Principal */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 80 }}
          className="space-y-6"
        >

          <div className="flex justify-center">
            <div className="h-1 w-48 bg-black" />
          </div>
          <p className="text-2xl md:text-3xl font-bold text-black/70">
            Sistema de Turnos Inteligente
          </p>
        </motion.div>

        {/* Subtítulo */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-lg text-black/60 font-medium max-w-xl mx-auto leading-relaxed"
        >
          Gestiona tu experiencia con comida deliciosa de forma rápida, eficiente y sin complicaciones
        </motion.p>

        {/* Features Rápidas */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center gap-8 py-6 flex-wrap"
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <IconClock size={20} />
            <span>Rápido</span>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <IconCheckCircle size={20} />
            <span>Confiable</span>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <IconTicket size={20} />
            <span>Auditable</span>
          </div>
        </motion.div>

        {/* Botón de Entrada */}
        <motion.a
          href="/dashboard"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ 
            scale: 1.08,
            y: -4,
            boxShadow: "0 16px 0 #000"
          }}
          whileTap={{ scale: 0.95 }}
          className="inline-flex items-center gap-3 px-12 py-6 bg-black text-white font-bold text-lg border-2 border-black shadow-[8px_8px_0_#000] hover:shadow-[12px_12px_0_#000] transition-all rounded cursor-pointer"
        >
          Entrar al Sistema
          <IconArrowRight size={24} />
        </motion.a>
      </motion.div>
    </div>
  );
}
