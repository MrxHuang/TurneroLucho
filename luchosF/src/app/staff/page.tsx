/* Staff console - Modern UI */
"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Logo from "../../ui/Logo";
import { IconPhone, IconUsers, IconCheckCircle, IconQueue } from "../../ui/Icons";

type StaffTicket = {
  id: number;
  number: number;
  status: string;
  channel: string;
  category: { name: string };
  customerName?: string;
};

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080/api";

export default function Staff() {
  const [queue, setQueue] = useState<StaffTicket[]>([]);
  const [current, setCurrent] = useState<StaffTicket | null>(null);
  const [stats, setStats] = useState({ waiting: 0, called: 0, attending: 0 });

  const refresh = async () => {
    try {
      const res = await fetch(`${API}/tickets/queue`);
      if (res.ok) {
        const data = await res.json();
        setQueue(data);
        setStats({
          waiting: data.filter((t: StaffTicket) => t.status === "WAITING").length,
          called: data.filter((t: StaffTicket) => t.status === "CALLED").length,
          attending: data.filter((t: StaffTicket) => t.status === "ATTENDING").length,
        });
      }
    } catch (err) {
      console.error("Error fetching queue:", err);
    }
  };

  useEffect(() => {
    refresh();
    const i = setInterval(refresh, 2500);
    return () => clearInterval(i);
  }, []);

  const callNext = async () => {
    try {
      const res = await fetch(`${API}/tickets/call-next`, { method: "POST" });
      if (res.status === 204) {
        setCurrent(null);
        return;
      }
      const t = await res.json();
      setCurrent(t);
      refresh();
    } catch (err) {
      console.error("Error calling next:", err);
    }
  };

  const attending = async () => {
    if (!current) return;
    try {
      const res = await fetch(`${API}/tickets/${current.number}/attending`, { method: "POST" });
      if (res.ok) setCurrent(await res.json());
    } catch (err) {
      console.error("Error marking attending:", err);
    }
  };

  const finalize = async () => {
    if (!current) return;
    try {
      const res = await fetch(`${API}/tickets/${current.number}/finalize`, { method: "POST" });
      if (res.ok) {
        setCurrent(null);
        refresh();
      }
    } catch (err) {
      console.error("Error finalizing:", err);
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-white text-black relative overflow-hidden">
      <header className="border-b-2 border-black bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Logo />
          <nav className="flex items-center gap-1">
            <a
              href="/turnos"
              className="px-4 py-2 border-2 border-black font-bold hover:bg-black hover:text-white transition shadow-[2px_2px_0_#000] text-sm cursor-pointer"
            >
              Solicitar Turno
            </a>
            <a
              href="/staff"
              className="px-4 py-2 border-2 border-black font-bold hover:bg-black hover:text-white transition shadow-[2px_2px_0_#000] text-sm cursor-pointer"
            >
              Panel
            </a>
            <a
              href="/auditoria"
              className="px-4 py-2 border-2 border-black font-bold hover:bg-black hover:text-white transition shadow-[2px_2px_0_#000] text-sm cursor-pointer"
            >
              Auditoría
            </a>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Stats */}
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <motion.div variants={item} className="border-2 border-amber-400 bg-amber-50 p-6 shadow-[6px_6px_0_#000] rounded">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-black/70 font-bold tracking-wide">EN ESPERA</div>
                <div className="text-4xl font-black mt-2">{stats.waiting}</div>
              </div>
              <IconQueue size={40} className="opacity-30" />
            </div>
          </motion.div>

          <motion.div variants={item} className="border-2 border-green-400 bg-green-50 p-6 shadow-[6px_6px_0_#000] rounded">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-black/70 font-bold tracking-wide">LLAMADOS</div>
                <div className="text-4xl font-black mt-2">{stats.called}</div>
              </div>
              <IconPhone size={40} className="opacity-30" />
            </div>
          </motion.div>

          <motion.div variants={item} className="border-2 border-blue-400 bg-blue-50 p-6 shadow-[6px_6px_0_#000] rounded">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-black/70 font-bold tracking-wide">EN ATENCIÓN</div>
                <div className="text-4xl font-black mt-2">{stats.attending}</div>
              </div>
              <IconUsers size={40} className="opacity-30" />
            </div>
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Panel */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 border-2 border-black p-8 shadow-[10px_10px_0_#000] bg-white min-h-96 rounded">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-black text-white rounded">
                <IconUsers size={28} />
              </div>
              <h2 className="text-3xl font-black">Atendiendo</h2>
            </div>

            {current ? (
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6">
                <div className="text-center">
                  <div className="inline-block border-4 border-black p-8 bg-amber-100 rounded">
                    <div className="text-7xl font-black">#{current.number}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="border-2 border-black p-5 rounded bg-black/2">
                    <div className="text-xs text-black/70 font-bold tracking-wide mb-2">CANAL</div>
                    <div className="text-xl font-bold">{current.channel}</div>
                  </div>
                  <div className="border-2 border-black p-5 rounded bg-black/2">
                    <div className="text-xs text-black/70 font-bold tracking-wide mb-2">CATEGORÍA</div>
                    <div className="text-lg font-bold">{current.category.name.replace(/^[🎫👨👴🤰] /, '')}</div>
                  </div>
                </div>

                {current.customerName && (
                  <div className="border-2 border-black p-5 rounded bg-black/2 text-center">
                    <div className="text-xs text-black/70 font-bold tracking-wide mb-2">CLIENTE</div>
                    <div className="text-lg font-bold">{current.customerName}</div>
                  </div>
                )}

                <div className="bg-black text-white p-4 rounded font-bold text-center">
                  Estado: <span className="text-lg">{current.status === "CALLED" ? "Llamado" : current.status === "ATTENDING" ? "En atención" : current.status}</span>
                </div>

                <div className="flex gap-3">
                  {current.status === "CALLED" && (
                    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} onClick={attending} className="flex-1 border-2 border-blue-500 bg-blue-500 text-white px-4 py-4 font-bold shadow-[6px_6px_0_#000] hover:shadow-[8px_8px_0_#000] transition text-lg flex items-center justify-center gap-2 rounded cursor-pointer">
                      <IconPhone size={24} />
                      Atender
                    </motion.button>
                  )}

                  {current.status === "ATTENDING" && (
                    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.95 }} onClick={finalize} className="flex-1 border-2 border-green-500 bg-green-500 text-white px-4 py-4 font-bold shadow-[6px_6px_0_#000] hover:shadow-[8px_8px_0_#000] transition text-lg flex items-center justify-center gap-2 rounded cursor-pointer">
                      <IconCheckCircle size={24} />
                      Completar
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-50 space-y-6">
                <div className="p-4 bg-black/5 rounded-full">
                  <IconQueue size={60} className="text-black/30" />
                </div>
                <div>
                  <p className="text-lg font-bold mb-2">Sin clientes en atención</p>
                  <p className="text-sm">Presiona el botón para llamar al siguiente</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Queue */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col gap-6">
            <motion.button onClick={callNext} whileHover={{ y: -6, scale: 1.02 }} whileTap={{ scale: 0.95 }} className="border-2 border-black bg-black text-white px-6 py-8 font-black shadow-[8px_8px_0_#000] hover:shadow-[12px_12px_0_#000] transition text-lg h-28 flex flex-col items-center justify-center gap-2 rounded">
              <IconPhone size={40} />
              <span>Llamar</span>
              <span className="text-sm font-semibold opacity-90">Siguiente</span>
            </motion.button>

            <div className="border-2 border-black p-6 shadow-[8px_8px_0_#000] bg-white flex-1 overflow-hidden flex flex-col rounded">
              <h3 className="font-black text-lg mb-4 flex items-center gap-2">
                <IconQueue size={24} />
                En Espera
              </h3>
              <div className="space-y-2 overflow-y-auto flex-1 pr-2">
                {queue.length === 0 ? (
                  <div className="text-center py-8 opacity-50">
                    <p className="text-sm font-semibold">Cola vacía</p>
                  </div>
                ) : (
                  queue.map((t, idx) => (
                    <motion.div key={t.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }} className={`border-2 p-3 text-sm rounded font-medium ${t.status === "CALLED" ? "border-green-400 bg-green-50" : t.status === "ATTENDING" ? "border-blue-400 bg-blue-50" : "border-black bg-white"}`}>
                      <div className="font-black text-lg">#{t.number}</div>
                      <div className="text-xs text-black/70 mt-1">{t.channel}</div>
                      {t.customerName && <div className="text-xs text-black/50 mt-1">👤 {t.customerName}</div>}
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
