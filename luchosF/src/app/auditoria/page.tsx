"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "../../ui/Logo";
import { motion } from "framer-motion";
import { IconBarChart, IconCheckCircle, IconAlertCircle, IconX, IconStore, IconTruck, IconPackage, IconPhone } from "../../ui/Icons";

type Ticket = {
  id: number;
  number: number;
  status: string;
  channel: string;
  category: { name: string };
  customerName?: string;
  avatarSeed?: string;
  createdAt: string;
  calledAt?: string;
  attendedAt?: string;
  completedAt?: string;
};

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080/api";

const statusColors = {
  WAITING: { bg: "bg-amber-50", border: "border-amber-400", text: "text-amber-900", badge: "bg-amber-100 border-amber-300" },
  CALLED: { bg: "bg-blue-50", border: "border-blue-400", text: "text-blue-900", badge: "bg-blue-100 border-blue-300" },
  ATTENDING: { bg: "bg-orange-50", border: "border-orange-400", text: "text-orange-900", badge: "bg-orange-100 border-orange-300" },
  COMPLETED: { bg: "bg-green-50", border: "border-green-400", text: "text-green-900", badge: "bg-green-100 border-green-300" },
  CANCELLED: { bg: "bg-red-50", border: "border-red-400", text: "text-red-900", badge: "bg-red-100 border-red-300" },
};

const statusLabels = {
  WAITING: "En espera",
  CALLED: "Llamado",
  ATTENDING: "En atención",
  COMPLETED: "Completado",
  CANCELLED: "Cancelado",
};

const channelIcons = {
  MOSTRADOR: IconStore,
  DOMICILIOS: IconTruck,
  RECOLECCION: IconPackage,
  RECLAMACIONES: IconPhone,
};

const statusIcons = {
  WAITING: IconAlertCircle,
  CALLED: IconPhone,
  ATTENDING: IconPhone,
  COMPLETED: IconCheckCircle,
  CANCELLED: IconX,
};

export default function Auditoria() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterChannel, setFilterChannel] = useState("ALL");
  const [searchText, setSearchText] = useState("");
  const [stats, setStats] = useState({ total: 0, completed: 0, waiting: 0, called: 0, attending: 0, cancelled: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const channels = ["MOSTRADOR", "DOMICILIOS", "RECOLECCION", "RECLAMACIONES"];
  const statuses = ["WAITING", "CALLED", "ATTENDING", "COMPLETED", "CANCELLED"];

  // Fetch all tickets
  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/tickets/all`);
        if (res.ok) {
          const data = await res.json();
          setTickets(data);
          applyFilters(data, filterStatus, filterChannel, searchText);
          
          // Calculate stats
          setStats({
            total: data.length,
            completed: data.filter((t: Ticket) => t.status === "COMPLETED").length,
            waiting: data.filter((t: Ticket) => t.status === "WAITING").length,
            called: data.filter((t: Ticket) => t.status === "CALLED").length,
            attending: data.filter((t: Ticket) => t.status === "ATTENDING").length,
            cancelled: data.filter((t: Ticket) => t.status === "CANCELLED").length,
          });
        }
      } catch (err) {
        console.error("Error fetching tickets:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  // Apply filters
  const applyFilters = (ticketsToFilter: Ticket[], status: string, channel: string, search: string) => {
    let filtered = ticketsToFilter;

    if (status !== "ALL") {
      filtered = filtered.filter((t) => t.status === status);
    }

    if (channel !== "ALL") {
      filtered = filtered.filter((t) => t.channel === channel);
    }

    if (search) {
      filtered = filtered.filter(
        (t) =>
          t.number.toString().includes(search) ||
          t.customerName?.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFilteredTickets(filtered);
    setCurrentPage(1);
  };

  useEffect(() => {
    applyFilters(tickets, filterStatus, filterChannel, searchText);
  }, [filterStatus, filterChannel, searchText, tickets]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat("es-CO", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(date);
    } catch {
      return dateString;
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  const getCompletionRate = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  };

  // Pagination
  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const paginatedTickets = filteredTickets.slice(startIdx, endIdx);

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
              className="px-4 py-2 bg-black text-white border-2 border-black font-bold shadow-[2px_2px_0_#000] text-sm"
            >
              Auditoría
            </a>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-bold mb-2">Auditoría de Turnos</h1>
          <p className="text-black/60">Revisa el histórico completo de todos los turnos</p>
        </motion.div>

        {/* STATS GRID */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10"
        >
          <motion.div variants={item} className="border-2 border-black p-6 shadow-[6px_6px_0_#000] bg-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-black/60 font-bold">TOTAL</div>
                <div className="text-3xl font-bold mt-2">{stats.total}</div>
              </div>
              <IconBarChart size={32} />
            </div>
          </motion.div>

          <motion.div variants={item} className="border-2 border-green-400 bg-green-50 p-6 shadow-[6px_6px_0_#000]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-black/60 font-bold">COMPLETADOS</div>
                <div className="text-3xl font-bold mt-2">{stats.completed}</div>
                <div className="text-xs text-black/60 mt-1">{getCompletionRate()}% tasa</div>
              </div>
              <IconCheckCircle size={32} />
            </div>
          </motion.div>

          <motion.div variants={item} className="border-2 border-yellow-400 bg-yellow-50 p-6 shadow-[6px_6px_0_#000]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-black/60 font-bold">EN ESPERA</div>
                <div className="text-3xl font-bold mt-2">{stats.waiting}</div>
              </div>
              <IconAlertCircle size={32} />
            </div>
          </motion.div>

          <motion.div variants={item} className="border-2 border-red-400 bg-red-50 p-6 shadow-[6px_6px_0_#000]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-black/60 font-bold">CANCELADOS</div>
                <div className="text-3xl font-bold mt-2">{stats.cancelled}</div>
              </div>
              <IconX size={32} />
            </div>
          </motion.div>
        </motion.div>

        {/* FILTROS */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="border-2 border-black p-6 shadow-[8px_8px_0_#000] bg-white mb-8"
        >
          <div className="space-y-5">
            {/* Search */}
            <div>
              <label className="block text-sm font-bold mb-2">Buscar Turno</label>
              <input
                type="text"
                placeholder="Número o nombre del cliente..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-full border-2 border-black p-3 shadow-[4px_4px_0_#000] focus:outline-none focus:shadow-[6px_6px_0_#000] font-medium"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Status Filter */}
              <div>
                <label className="block text-sm font-bold mb-3">Estado</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterStatus("ALL")}
                    className={`px-4 py-2 border-2 font-bold shadow-[2px_2px_0_#000] transition text-sm cursor-pointer ${
                      filterStatus === "ALL"
                        ? "bg-black text-white border-black"
                        : "border-black bg-white hover:bg-black/5"
                    }`}
                  >
                    Todos
                  </button>
                  {statuses.map((status) => (
                    <button
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      className={`px-3 py-2 border-2 font-bold shadow-[2px_2px_0_#000] transition text-sm flex items-center gap-1 cursor-pointer ${
                        filterStatus === status
                          ? statusColors[status as keyof typeof statusColors].border +
                            " " +
                            statusColors[status as keyof typeof statusColors].bg
                          : "border-black bg-white hover:bg-black/5"
                      }`}
                    >
                      {statusIcons[status as keyof typeof statusIcons] && 
                        (() => {
                          const Icon = statusIcons[status as keyof typeof statusIcons];
                          return <Icon size={16} />;
                        })()
                      }
                      {statusLabels[status as keyof typeof statusLabels]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Channel Filter */}
              <div>
                <label className="block text-sm font-bold mb-3">Canal</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterChannel("ALL")}
                    className={`px-4 py-2 border-2 font-bold shadow-[2px_2px_0_#000] transition text-sm cursor-pointer ${
                      filterChannel === "ALL"
                        ? "bg-black text-white border-black"
                        : "border-black bg-white hover:bg-black/5"
                    }`}
                  >
                    Todos
                  </button>
                  {channels.map((channel) => (
                    <button
                      key={channel}
                      onClick={() => setFilterChannel(channel)}
                      className={`px-3 py-2 border-2 font-bold shadow-[2px_2px_0_#000] transition text-sm flex items-center gap-1 cursor-pointer ${
                        filterChannel === channel
                          ? "bg-black text-white border-black"
                          : "border-black bg-white hover:bg-black/5"
                      }`}
                    >
                      {(() => {
                        const Icon = channelIcons[channel as keyof typeof channelIcons];
                        return <Icon size={16} />;
                      })()}
                      {channel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* TABLA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="border-2 border-black shadow-[8px_8px_0_#000] bg-white overflow-hidden"
        >
          {loading ? (
            <div className="p-12 text-center">
              <p className="text-lg font-semibold">Cargando turnos...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-12 text-center opacity-60">
              <IconAlertCircle size={40} className="mx-auto mb-4 text-black" />
              <p className="text-lg font-semibold">No hay turnos que coincidan</p>
              <p className="text-sm text-black/60">Intenta con otros filtros</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-black bg-black text-white">
                      <th className="px-6 py-4 text-left text-sm font-bold">Turno</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Cliente</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Canal</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Categoría</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Estado</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Creado</th>
                      <th className="px-6 py-4 text-left text-sm font-bold">Completado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedTickets.map((ticket, idx) => {
                      const colors = statusColors[ticket.status as keyof typeof statusColors];
                      const ChannelIcon = channelIcons[ticket.channel as keyof typeof channelIcons];
                      const StatusIcon = statusIcons[ticket.status as keyof typeof statusIcons];
                      
                      return (
                        <motion.tr
                          key={ticket.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.02 }}
                          className={`border-b border-black/20 hover:bg-black/2 transition ${colors.bg}`}
                        >
                          <td className="px-6 py-4 font-bold text-lg">#{ticket.number}</td>
                          <td className="px-6 py-4 text-sm">{ticket.customerName || "—"}</td>
                          <td className="px-6 py-4 text-sm font-semibold flex items-center gap-2">
                            <ChannelIcon size={18} className="text-black" />
                            {ticket.channel}
                          </td>
                          <td className="px-6 py-4 text-sm">{ticket.category.name.replace(/^[🎫👨👴🤰] /, '')}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded font-bold text-xs border-2 border-black ${colors.badge}`}>
                              <StatusIcon size={16} className="text-black" />
                              {statusLabels[ticket.status as keyof typeof statusLabels]}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-black/70">{formatDate(ticket.createdAt)}</td>
                          <td className="px-6 py-4 text-xs text-black/70">{formatDate(ticket.completedAt)}</td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="border-t-2 border-black px-6 py-4 flex items-center justify-between bg-black/2">
                  <div className="text-sm text-black/70 font-semibold">
                    Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border-2 border-black font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-black hover:text-white transition shadow-[2px_2px_0_#000] cursor-pointer"
                    >
                      ← Anterior
                    </button>
                    <div className="flex gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 py-2 border-2 font-bold transition shadow-[2px_2px_0_#000] cursor-pointer ${
                            currentPage === page
                              ? "bg-black text-white border-black"
                              : "border-black hover:bg-black/5"
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border-2 border-black font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-black hover:text-white transition shadow-[2px_2px_0_#000] cursor-pointer"
                    >
                      Siguiente →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>

        {/* Resultado */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-center text-sm text-black/70 font-medium"
        >
          Mostrando <strong>{paginatedTickets.length}</strong> de <strong>{filteredTickets.length}</strong> turnos filtrados (Total: <strong>{tickets.length}</strong>)
        </motion.div>
      </main>
    </div>
  );
}
