"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "../../ui/Logo";
import { motion } from "framer-motion";
import { IconTicket, IconQueue, IconAlertCircle, IconCheckCircle } from "../../ui/Icons";

type TicketData = {
    id: number;
    number: number;
    status: string;
    channel: string;
    category: { name: string };
    customerName?: string;
};

const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8080/api";

export default function Turnos() {
    const router = useRouter();
    const [queue, setQueue] = useState<TicketData[]>([]);
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [lastTicket, setLastTicket] = useState<TicketData | null>(null);
    const [error, setError] = useState<string | null>(null);

    const categories = [
        { code: "DISCAPACIDAD", name: "Discapacidad" },
        { code: "EMBARAZADA", name: "Embarazada" },
        { code: "ADULTO_MAYOR", name: "Adulto mayor" },
        { code: "REGULAR", name: "Regular" },
        { code: "NEGRO", name: "Negro" }
    ];

    const channels = [
        { code: "MOSTRADOR", name: "Mostrador" },
        { code: "DOMICILIOS", name: "Domicilios" },
        { code: "RECOLECCION", name: "Recolección" },
        { code: "RECLAMACIONES", name: "Reclamaciones" },
    ];

    const refreshQueue = async () => {
        try {
            const res = await fetch(`${API}/tickets/queue`);
            if (res.ok) {
                const data = await res.json();
                setQueue(data);
            }
        } catch (err) {
            console.error("Error fetching queue:", err);
        }
    };

    useEffect(() => {
        refreshQueue();
        const interval = setInterval(refreshQueue, 3000);
        return () => clearInterval(interval);
    }, []);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const form = e.currentTarget;
        const formData = new FormData(form);

        try {
            const res = await fetch(`${API}/tickets`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    channel: formData.get("channel"),
                    categoryCode: formData.get("category"),
                    customerName: formData.get("customerName") || null,
                    avatarSeed: Math.random().toString(36).substring(7),
                }),
            });

            if (res.ok) {
                const ticket = await res.json();
                setLastTicket(ticket);
                setSubmitted(true);
                form.reset();
                refreshQueue();
                // Auto-hide the success message after 8 seconds
                setTimeout(() => setSubmitted(false), 8000);
            } else {
                const errorData = await res.json().catch(() => ({}));
                setError(errorData.message || "Error al crear el turno. Intenta de nuevo.");
            }
        } catch (err) {
            setError("Error de conexión. Verifica que el servidor esté disponible.");
            console.error(err);
        } finally {
            setLoading(false);
        }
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

            <main className="max-w-6xl mx-auto px-6 py-10">
                {/* ÉXITO */}
                {submitted && lastTicket && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
                    >
                        <div className="bg-white border-2 border-black p-8 shadow-[12px_12px_0_#000] max-w-sm w-full mx-4 text-center pointer-events-auto">
                            <div className="flex justify-center mb-4">
                                <div className="p-4 bg-black rounded-full">
                                    <IconCheckCircle size={48} className="text-white" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold mb-2">¡Turno Creado!</h3>
                            <p className="text-4xl font-bold text-black mb-4">#{lastTicket.number}</p>
                            <p className="text-black/60 mb-6">
                                Tu turno ha sido registrado. Espera tu turno en el mostrador.
                            </p>
                            <div className="space-y-2 text-sm text-black/70">
                                <p><strong>Canal:</strong> {lastTicket.channel}</p>
                                <p><strong>Categoría:</strong> {lastTicket.category.name.replace(/^[🎫👨👴🤰] /, '')}</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* FORMULARIO - Columna izquierda */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="border-2 border-black p-8 shadow-[8px_8px_0_#000] bg-white h-full"
                        >
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <IconTicket size={28} />
                                Solicitar Turno
                            </h2>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4 p-4 bg-red-50 border-2 border-red-400"
                                >
                                    <p className="font-semibold text-red-900 text-sm">{error}</p>
                                </motion.div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-bold mb-2">Canal de Atención</label>
                                    <select
                                        name="channel"
                                        required
                                        className="w-full border-2 border-black p-3 font-semibold shadow-[4px_4px_0_#000] focus:outline-none focus:shadow-[6px_6px_0_#000] transition bg-white"
                                    >
                                        <option value="">Selecciona un canal</option>
                                        {channels.map((ch) => (
                                            <option key={ch.code} value={ch.code}>
                                                {ch.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">Categoría</label>
                                    <select
                                        name="category"
                                        required
                                        className="w-full border-2 border-black p-3 font-semibold shadow-[4px_4px_0_#000] focus:outline-none focus:shadow-[6px_6px_0_#000] transition bg-white"
                                    >
                                        <option value="">Selecciona tu categoría</option>
                                        {categories.map((cat) => (
                                            <option key={cat.code} value={cat.code}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">Nombre (Opcional)</label>
                                    <input
                                        type="text"
                                        name="customerName"
                                        placeholder="Tu nombre"
                                        className="w-full border-2 border-black p-3 shadow-[4px_4px_0_#000] focus:outline-none focus:shadow-[6px_6px_0_#000] transition"
                                        maxLength={255}
                                    />
                                </div>

                                <motion.button
                                    type="submit"
                                    disabled={loading}
                                    whileHover={{ y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full border-2 border-black bg-black text-white px-6 py-4 font-bold shadow-[6px_6px_0_#000] hover:shadow-[10px_10px_0_#000] transition disabled:opacity-50 disabled:cursor-not-allowed text-lg flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <IconTicket size={20} />
                                    {loading ? "⏳ Generando..." : "Generar Turno"}
                                </motion.button>
                            </form>

                            {/* Stats */}
                            <div className="mt-8 pt-8 border-t-2 border-black space-y-3">
                                <div className="text-xs text-black/60 font-semibold">INFORMACIÓN</div>
                                <div className="text-2xl font-bold">{queue.length}</div>
                                <div className="text-sm text-black/70">personas en espera</div>
                            </div>
                        </motion.div>
                    </div>

                    {/* COLA EN VIVO - Columna derecha (2 columnas) */}
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="border-2 border-black p-8 shadow-[8px_8px_0_#000] bg-white h-full"
                        >
                            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                                <IconQueue size={28} />
                                En Espera
                            </h2>

                            {queue.length === 0 ? (
                                <div className="text-center py-16 opacity-50">
                                    <IconAlertCircle size={48} className="mx-auto mb-4 text-black/30" />
                                    <p className="text-lg font-semibold">Cola vacía</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto pr-2">
                                    {queue.map((ticket, idx) => {
                                        const statusConfig = {
                                            WAITING: { color: "border-amber-400 bg-amber-50", label: "En espera" },
                                            CALLED: { color: "border-green-400 bg-green-50", label: "¡Llamado!" },
                                            ATTENDING: { color: "border-blue-400 bg-blue-50", label: "En atención" },
                                        };
                                        const config = statusConfig[ticket.status as keyof typeof statusConfig] || statusConfig.WAITING;

                                        return (
                                            <motion.div
                                                key={ticket.id}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: idx * 0.05 }}
                                                className={`border-2 p-4 shadow-[4px_4px_0_#000] ${config.color}`}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <div className="font-black text-2xl">#{ticket.number}</div>
                                                        </div>
                                                        <div className="text-xs space-y-1">
                                                            <p><strong>Canal:</strong> {ticket.channel}</p>
                                                            <p><strong>Categoría:</strong> {ticket.category.name.replace(/^[🎫👨👴🤰] /, '')}</p>
                                                            {ticket.customerName && <p><strong>Cliente:</strong> {ticket.customerName}</p>}
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-3xl font-black opacity-20">{idx + 1}</div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </main>
        </div>
    );
}
