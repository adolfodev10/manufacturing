import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
    MapPin,
    Phone,
    Mail,
    Building2,
} from "lucide-react";
import { EMPRESA, type RelatorioSemanalData } from "../type";

export const PDFContent = ({
    semanalData,
    totalSales,
    totalRevenue,
    totalItens,
    selectedWeekStart,
}: {
    semanalData: RelatorioSemanalData[];
    totalSales: number;
    totalRevenue: number;
    totalItens: number;
    selectedWeekStart: Date;
}) => {
    const safeTotalSales = Number(totalSales) || 0;
    const safeTotalRevenue = Number(totalRevenue) || 0;
    const safeAverageDaily = safeTotalSales / 7;

    return (
        <div className="bg-white p-8 max-w-full mx-auto font-sans">
            <div className="flex justify-between items-start border-b-4 border-violet-600 pb-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-violet-700 uppercase tracking-wider">
                        {EMPRESA.nome}
                    </h1>
                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                        <MapPin className="w-4 h-4 text-violet-500" />
                        <span>
                            {EMPRESA.endereco1}, {EMPRESA.endereco2}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-violet-500" /> {EMPRESA.telefone}
                        </span>
                        <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-violet-500" /> {EMPRESA.email}
                        </span>
                        <span className="flex items-center gap-1">
                            <Building2 className="w-3 h-3 text-violet-500" /> NIF:{" "}
                            {EMPRESA.nif}
                        </span>
                    </div>
                </div>
                <div className="text-right">
                    <div className="bg-violet-100 px-4 py-2 rounded-lg">
                        <p className="text-xs text-violet-600 font-medium">
                            RELATÓRIO SEMANAL
                        </p>
                        <p className="text-lg font-bold text-violet-700">
                            #{format(selectedWeekStart, "yyyyMMdd")}
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-violet-50 rounded-lg p-4 mb-6 text-center border border-violet-200">
                <h2 className="text-xl font-bold text-gray-800">
                    RELATÓRIO DE VENDAS - SEMANA{" "}
                    {format(selectedWeekStart, "w", { locale: ptBR })}
                </h2>
                <p className="text-gray-600">
                    {format(selectedWeekStart, "dd 'de' MMMM 'de' yyyy", {
                        locale: ptBR,
                    })}{" "}
                    a{" "}
                    {format(addDays(selectedWeekStart, 6), "dd 'de' MMMM 'de' yyyy", {
                        locale: ptBR,
                    })}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                    Emitido em: {format(new Date(), "dd/MM/yyyy")} às{" "}
                    {format(new Date(), "HH:mm")}
                </p>
            </div>

            <div className="grid grid-cols-5 gap-2 mb-6">
                <div className="bg-violet-50 rounded-lg p-3 text-center border border-violet-100">
                    <p className="text-xs text-violet-600 font-medium uppercase">
                        Vendas
                    </p>
                    <p className="text-2xl font-bold text-violet-700">
                        {safeTotalSales}
                    </p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-3 text-center border border-emerald-100">
                    <p className="text-xs text-emerald-600 font-medium uppercase">
                        Média Dia
                    </p>
                    <p className="text-2xl font-bold text-emerald-700">
                        {safeAverageDaily.toFixed(1)}
                    </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 text-center border border-blue-100">
                    <p className="text-xs text-blue-600 font-medium uppercase">
                        Receita
                    </p>
                    <p className="text-2xl font-bold text-blue-700">
                        {safeTotalRevenue.toLocaleString("pt-PT", {
                            style: "currency",
                            currency: "AOA",
                            maximumFractionDigits: 0,
                        })}
                    </p>
                </div>
                <div className="bg-orange-50 rounded-lg p-3 text-center border border-orange-100">
                    <p className="text-xs text-orange-600 font-medium uppercase">
                        Ticket Médio
                    </p>
                    <p className="text-2xl font-bold text-orange-700">
                        {(safeTotalSales > 0
                            ? safeTotalRevenue / safeTotalSales
                            : 0
                        ).toLocaleString("pt-PT", {
                            style: "currency",
                            currency: "AOA",
                            maximumFractionDigits: 0,
                        })}
                    </p>
                </div>
                <div className="bg-rose-50 rounded-lg p-3 text-center border border-rose-100">
                    <p className="text-xs text-rose-600 font-medium uppercase">Taxa</p>
                    <p className="text-2xl font-bold text-rose-700">
                        {safeTotalSales > 0 ? "100%" : "0%"}
                    </p>
                </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-gray-200 mb-6">
                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="bg-violet-600 text-white">
                            <th className="px-4 py-3 text-left font-semibold">Dia</th>
                            <th className="px-4 py-3 text-left font-semibold">Data</th>
                            <th className="px-4 py-3 text-center font-semibold">Vendas</th>
                            <th className="px-4 py-3 text-center font-semibold">Meta</th>
                            <th className="px-4 py-3 text-center font-semibold">Taxa</th>
                            <th className="px-4 py-3 text-right font-semibold">Receita</th>
                            <th className="px-4 py-3 text-right font-semibold">
                                Meta Receita
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {semanalData.map((day, index) => {
                            const isEven = index % 2 === 0;
                            const isToday =
                                day.date === format(new Date(), "dd/MM/yyyy");
                            const safeRevenue = Number(day.revenue) || 0;

                            return (
                                <tr
                                    key={day.date}
                                    className={`${isEven ? "bg-gray-50" : "bg-white"} ${isToday
                                            ? "bg-violet-50 border-l-4 border-violet-500"
                                            : ""
                                        }`}
                                >
                                    <td className="px-4 py-3 font-medium capitalize">
                                        {day.day}
                                        {isToday && (
                                            <span className="ml-2 text-[10px] bg-violet-500 text-white px-2 py-0.5 rounded-full">
                                                Hoje
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">{day.date}</td>
                                    <td className="px-4 py-3 text-center font-medium">
                                        <span
                                            className={
                                                day.calls > 0 ? "text-emerald-600" : "text-gray-400"
                                            }
                                        >
                                            {day.calls}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-center text-gray-400">
                                        {day.targetCalls}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span
                                            className={
                                                day.salesRate >= 100
                                                    ? "text-emerald-600 font-bold"
                                                    : "text-orange-500"
                                            }
                                        >
                                            {day.salesRate}%
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium">
                                        {safeRevenue.toLocaleString("pt-PT", {
                                            style: "currency",
                                            currency: "AOA",
                                            maximumFractionDigits: 0,
                                        })}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-400">
                                        {day.targetRevenue.toLocaleString("pt-PT", {
                                            style: "currency",
                                            currency: "AOA",
                                            maximumFractionDigits: 0,
                                        })}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    <tfoot>
                        <tr className="bg-gray-100 font-bold border-t-2 border-violet-300">
                            <td
                                colSpan={2}
                                className="px-4 py-3 text-right text-violet-700 uppercase"
                            >
                                Total
                            </td>
                            <td className="px-4 py-3 text-center text-violet-700">
                                {safeTotalSales}
                            </td>
                            <td className="px-4 py-3 text-center text-gray-400">-</td>
                            <td className="px-4 py-3 text-center text-gray-400">-</td>
                            <td className="px-4 py-3 text-right text-violet-700">
                                {safeTotalRevenue.toLocaleString("pt-PT", {
                                    style: "currency",
                                    currency: "AOA",
                                    maximumFractionDigits: 0,
                                })}
                            </td>
                            <td className="px-4 py-3 text-right text-gray-400">-</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-xs font-semibold text-gray-500 uppercase">
                        📌 Resumo do Período
                    </p>
                    <div className="mt-2 space-y-1 text-sm">
                        <p>
                            <span className="text-gray-500">Dias com vendas:</span>{" "}
                            <span className="font-medium">
                                {semanalData.filter((d) => d.calls > 0).length} / 7
                            </span>
                        </p>
                        <p>
                            <span className="text-gray-500">Total de produtos:</span>{" "}
                            <span className="font-medium">{totalItens}</span>
                        </p>
                    </div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <p className="text-xs font-semibold text-gray-500 uppercase">
                        👤 Responsável
                    </p>
                    <div className="mt-2 space-y-1 text-sm">
                        <p>
                            <span className="text-gray-500">Sistema:</span>{" "}
                            <span className="font-medium">EKO v1.0.0</span>
                        </p>
                        <p>
                            <span className="text-gray-500">Status:</span>{" "}
                            <span className="font-medium text-emerald-600">✓ Válido</span>
                        </p>
                    </div>
                </div>
            </div>

            <div className="border-t-2 border-gray-300 pt-4">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs text-gray-400">
                            Relatório gerado automaticamente pelo sistema EKO
                            <br />
                            Versão 1.0.0 • Data: {format(new Date(), "dd/MM/yyyy HH:mm")}
                        </p>
                    </div>
                    <div className="text-center">
                        <div className="w-48 border-b-2 border-gray-400 mb-1"></div>
                        <p className="text-xs text-gray-500">Assinatura do Responsável</p>
                    </div>
                </div>
                <p className="text-center text-[10px] text-gray-300 mt-4">
                    Documento emitido por {EMPRESA.nome} - NIF: {EMPRESA.nif}
                </p>
            </div>
        </div>
    );
};