import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DatePicker } from "@/components/ui/date-picker";
import {
    Calendar,
    CalendarDays,
    Search,
    ArrowUpRight,
    ArrowDownRight,
} from "lucide-react";
import { MESES, PeriodType } from "../type";

export const StatCard = ({
    title,
    value,
    subtitle,
    icon,
    gradient = "from-violet-500 to-purple-600",
    trend,
}: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ReactNode;
    gradient?: string;
    trend?: { value: string; direction: "up" | "down" };
}) => (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
        <CardContent className="p-5 relative">
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        {title}
                    </p>
                    <p className="text-2xl md:text-3xl font-bold text-gray-900 mt-1.5 truncate tracking-tight">
                        {value}
                    </p>
                    {subtitle && (
                        <p className="text-xs text-gray-500 mt-1 truncate">{subtitle}</p>
                    )}
                    {trend && (
                        <div className="flex items-center gap-1 mt-2">
                            {trend.direction === "up" ? (
                                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                                <ArrowDownRight className="w-3.5 h-3.5 text-red-600" />
                            )}
                            <span
                                className={`text-xs font-medium ${trend.direction === "up" ? "text-emerald-600" : "text-red-600"
                                    }`}
                            >
                                {trend.value}
                            </span>
                        </div>
                    )}
                </div>
                <div
                    className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-md flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}
                >
                    {icon}
                </div>
            </div>
        </CardContent>
    </Card>
);

export const EmptyState = ({
    icon,
    title,
    description,
    action,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
    action?: React.ReactNode;
}) => (
    <Card className="border-0 shadow-lg">
        <CardContent className="p-12 md:p-16">
            <div className="flex flex-col items-center text-center max-w-md mx-auto">
                <div className="p-4 bg-gray-100 rounded-full mb-4">{icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 mb-4">{description}</p>
                {action}
            </div>
        </CardContent>
    </Card>
);

export const LoadingSkeleton = ({ rows = 5 }: { rows?: number }) => (
    <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
            <div className="p-4 border-b">
                <Skeleton className="h-6 w-48" />
            </div>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="p-4 border-b last:border-b-0 flex gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-20" />
                </div>
            ))}
        </CardContent>
    </Card>
);

export const PeriodFilter = ({
    period,
    onPeriodChange,
    month,
    onMonthChange,
    year,
    onYearChange,
    customStart,
    onCustomStartChange,
    customEnd,
    onCustomEndChange,
    searchTerm,
    onSearchChange,
    showSearch = true,
}: {
    period: PeriodType;
    onPeriodChange: (p: PeriodType) => void;
    month: string;
    onMonthChange: (m: string) => void;
    year: string;
    onYearChange: (y: string) => void;
    customStart?: Date;
    onCustomStartChange: (d: Date | undefined) => void;
    customEnd?: Date;
    onCustomEndChange: (d: Date | undefined) => void;
    searchTerm?: string;
    onSearchChange?: (s: string) => void;
    showSearch?: boolean;
}) => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) =>
        (currentYear - i).toString()
    );

    return (
        <Card className="border-0 shadow-lg">
            <CardContent className="p-4 md:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    <Tabs
                        value={period}
                        onValueChange={(v) => onPeriodChange(v as PeriodType)}
                        className="w-full lg:w-auto"
                    >
                        <TabsList className="grid grid-cols-5 w-full lg:w-auto bg-gray-100/80 p-1 rounded-xl">
                            <TabsTrigger
                                value="today"
                                className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-violet-700"
                            >
                                <Calendar className="w-3.5 h-3.5 mr-1.5" />
                                Hoje
                            </TabsTrigger>
                            <TabsTrigger
                                value="week"
                                className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-violet-700"
                            >
                                <Calendar className="w-3.5 h-3.5 mr-1.5" />
                                Semana
                            </TabsTrigger>
                            <TabsTrigger
                                value="month"
                                className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-violet-700"
                            >
                                <CalendarDays className="w-3.5 h-3.5 mr-1.5" />
                                Mês
                            </TabsTrigger>
                            <TabsTrigger
                                value="year"
                                className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-violet-700"
                            >
                                <CalendarDays className="w-3.5 h-3.5 mr-1.5" />
                                Ano
                            </TabsTrigger>
                            <TabsTrigger
                                value="custom"
                                className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-violet-700"
                            >
                                <CalendarDays className="w-3.5 h-3.5 mr-1.5" />
                                Custom
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <div className="flex flex-1 flex-wrap items-center gap-2">
                        {period === "month" && (
                            <Select value={month} onValueChange={onMonthChange}>
                                <SelectTrigger className="w-full lg:w-44 h-9 border-0 bg-gray-100/80 rounded-lg">
                                    <CalendarDays className="w-3.5 h-3.5 mr-2 text-gray-500" />
                                    <SelectValue placeholder="Mês" />
                                </SelectTrigger>
                                <SelectContent>
                                    {MESES.map((m, i) => (
                                        <SelectItem
                                            key={m}
                                            value={`${currentYear}-${String(i + 1).padStart(2, "0")}`}
                                        >
                                            {m} {currentYear}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}

                        {period === "year" && (
                            <Select value={year} onValueChange={onYearChange}>
                                <SelectTrigger className="w-full lg:w-32 h-9 border-0 bg-gray-100/80 rounded-lg">
                                    <CalendarDays className="w-3.5 h-3.5 mr-2 text-gray-500" />
                                    <SelectValue placeholder="Ano" />
                                </SelectTrigger>
                                <SelectContent>
                                    {years.map((y) => (
                                        <SelectItem key={y} value={y}>
                                            {y}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}

                        {period === "custom" && (
                            <div className="flex flex-wrap gap-2">
                                <DatePicker
                                    date={customStart}
                                    setDate={onCustomStartChange}
                                    placeholder="Data inicial"
                                />
                                <DatePicker
                                    date={customEnd}
                                    setDate={onCustomEndChange}
                                    placeholder="Data final"
                                />
                            </div>
                        )}

                        {showSearch && onSearchChange && (
                            <div className="relative flex-1 min-w-[180px]">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Pesquisar..."
                                    value={searchTerm || ""}
                                    onChange={(e) => onSearchChange(e.target.value)}
                                    className="pl-10 border-0 bg-gray-100/80 rounded-lg h-9"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export const SectionHeader = ({
    title,
    subtitle,
    icon,
    actions,
}: {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    actions?: React.ReactNode;
}) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
            <h2 className="text-lg md:text-xl font-semibold text-gray-900 flex items-center gap-2">
                {icon}
                {title}
            </h2>
            {subtitle && (
                <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
            )}
        </div>
        {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
    </div>
);