'use client';

import { useState, useEffect, useCallback } from 'react';
import { format, subMonths, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  CreditCard,
  Banknote,
  Plus,
  Trash2,
  TrendingUp,
  PieChart,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShoppingBag,
  Car,
  Film,
  Heart,
  BookOpen,
  Home,
  Wrench,
  User,
  MoreHorizontal,
  Pencil,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { PieChart as RechartsPie, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

import { EXPENSE_CATEGORIES, classifyExpense, formatCurrency, type CategoryKey } from '@/lib/expenses';

// Tipos
interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  cardType: 'credit' | 'debit';
  cardName?: string | null;
  date: string;
  createdAt: string;
}

interface Stats {
  totalMonth: number;
  categoryTotals: Record<string, number>;
  cardTypeTotals: { credit: number; debit: number };
  monthlyTrend: { month: string; total: number }[];
  expenseCount: number;
}

// Iconos por categoría
const categoryIcons: Record<CategoryKey, React.ElementType> = {
  alimentacion: ShoppingBag,
  transporte: Car,
  entretenimiento: Film,
  compras: ShoppingBag,
  salud: Heart,
  educacion: BookOpen,
  servicios: Wrench,
  hogar: Home,
  personales: User,
  otros: MoreHorizontal,
};

// Tarjetas de crédito comunes para sugerencias
const COMMON_CREDIT_CARDS = [
  'VISA',
  'Mastercard',
  'American Express',
  'Santander',
  'Bancomer',
  'Banorte',
  'HSBC',
  'Scotiabank',
  'Inbursa',
];

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Formulario
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryKey>('otros');
  const [cardType, setCardType] = useState<'credit' | 'debit'>('debit');
  const [cardName, setCardName] = useState('');
  const [expenseDate, setExpenseDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  // Cargar gastos
  const fetchExpenses = useCallback(async () => {
    try {
      const response = await fetch(`/api/expenses?month=${selectedMonth}`);
      const data = await response.json();
      setExpenses(data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
  }, [selectedMonth]);

  // Cargar estadísticas
  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch(`/api/expenses/stats?month=${selectedMonth}`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    setIsLoading(true);
    fetchExpenses();
    fetchStats();
  }, [selectedMonth, fetchExpenses, fetchStats]);

  // Resetear formulario
  const resetForm = () => {
    setAmount('');
    setDescription('');
    setCategory('otros');
    setCardType('debit');
    setCardName('');
    setExpenseDate(format(new Date(), 'yyyy-MM-dd'));
    setEditingExpense(null);
  };

  // Abrir diálogo para nuevo gasto
  const openNewExpenseDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  // Abrir diálogo para editar gasto
  const openEditDialog = (expense: Expense) => {
    setEditingExpense(expense);
    setAmount(expense.amount.toString());
    setDescription(expense.description);
    setCategory(expense.category as CategoryKey);
    setCardType(expense.cardType);
    setCardName(expense.cardName || '');
    setExpenseDate(format(new Date(expense.date), 'yyyy-MM-dd'));
    setIsDialogOpen(true);
  };

  // Clasificación automática cuando cambia la descripción
  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    if (value.length > 2 && !editingExpense) {
      const detected = classifyExpense(value);
      setCategory(detected);
    }
  };

  // Agregar o actualizar gasto
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const body = {
        amount: parseFloat(amount),
        description,
        category,
        cardType,
        cardName: cardType === 'credit' ? cardName : null,
        date: expenseDate,
      };

      const url = editingExpense
        ? `/api/expenses/${editingExpense.id}`
        : '/api/expenses';

      const method = editingExpense ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        resetForm();
        setIsDialogOpen(false);
        fetchExpenses();
        fetchStats();
      }
    } catch (error) {
      console.error('Error saving expense:', error);
    }
  };

  // Eliminar gasto
  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      fetchExpenses();
      fetchStats();
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  // Navegación de meses
  const navigateMonth = (direction: 'prev' | 'next') => {
    const current = parseISO(`${selectedMonth}-01`);
    const newDate = direction === 'prev' ? subMonths(current, 1) : subMonths(current, -1);
    setSelectedMonth(format(newDate, 'yyyy-MM'));
  };

  // Agrupar gastos por día
  const groupedExpenses = expenses.reduce((groups, expense) => {
    const day = format(new Date(expense.date), 'yyyy-MM-dd');
    if (!groups[day]) {
      groups[day] = [];
    }
    groups[day].push(expense);
    return groups;
  }, {} as Record<string, Expense[]>);

  // Datos para gráfico de categorías
  const categoryChartData = stats
    ? Object.entries(stats.categoryTotals).map(([key, value]) => ({
        name: EXPENSE_CATEGORIES[key as CategoryKey]?.name || key,
        value,
        color: EXPENSE_CATEGORIES[key as CategoryKey]?.color || '#6b7280',
      }))
    : [];

  // Datos para gráfico de tendencia
  const trendChartData = stats?.monthlyTrend || [];

  // Chart config
  const categoryChartConfig = categoryChartData.reduce((acc, item) => {
    acc[item.name] = { label: item.name, color: item.color };
    return acc;
  }, {} as Record<string, { label: string; color: string }>);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/20">
                <Wallet className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  MisGastos
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Controla tus finanzas
                </p>
              </div>
            </div>

            {/* Selector de mes */}
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-full px-2 py-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={() => navigateMonth('prev')}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium min-w-[120px] text-center capitalize">
                {format(parseISO(`${selectedMonth}-01`), 'MMMM yyyy', { locale: es })}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full"
                onClick={() => navigateMonth('next')}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 space-y-6">
        {/* Tarjetas de resumen */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="relative overflow-hidden border-0 shadow-xl shadow-slate-200/50 dark:shadow-none bg-gradient-to-br from-slate-900 to-slate-800 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Total del mes</p>
                    <p className="text-3xl font-bold mt-1">
                      {isLoading ? '...' : formatCurrency(stats?.totalMonth || 0)}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {stats?.expenseCount || 0} gastos
                    </p>
                  </div>
                  <div className="p-3 rounded-full bg-white/10">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="relative overflow-hidden border-0 shadow-lg shadow-purple-200/50 dark:shadow-none bg-gradient-to-br from-purple-600 to-purple-700 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-200">Tarjeta de Crédito</p>
                    <p className="text-2xl font-bold mt-1">
                      {isLoading ? '...' : formatCurrency(stats?.cardTypeTotals?.credit || 0)}
                    </p>
                  </div>
                  <div className="p-3 rounded-full bg-white/10">
                    <CreditCard className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="relative overflow-hidden border-0 shadow-lg shadow-emerald-200/50 dark:shadow-none bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-emerald-100">Tarjeta de Débito</p>
                    <p className="text-2xl font-bold mt-1">
                      {isLoading ? '...' : formatCurrency(stats?.cardTypeTotals?.debit || 0)}
                    </p>
                  </div>
                  <div className="p-3 rounded-full bg-white/10">
                    <Banknote className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Botón agregar gasto */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
        >
          <Button
            size="lg"
            onClick={openNewExpenseDialog}
            className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg shadow-emerald-500/25 transition-all duration-300"
          >
            <Plus className="h-5 w-5 mr-2" />
            Agregar nuevo gasto
          </Button>
        </motion.div>

        {/* Dialog para agregar/editar gasto */}
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {editingExpense ? (
                  <>
                    <Pencil className="h-5 w-5 text-blue-500" />
                    Editar Gasto
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5 text-emerald-500" />
                    Agregar Gasto
                  </>
                )}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {/* Monto */}
              <div className="space-y-2">
                <Label htmlFor="amount">Monto</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-8 text-lg"
                    required
                  />
                </div>
              </div>

              {/* Descripción */}
              <div className="space-y-2">
                <Label htmlFor="description">Descripción</Label>
                <Input
                  id="description"
                  placeholder="¿En qué gastaste?"
                  value={description}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  required
                />
                {description.length > 2 && category !== 'otros' && !editingExpense && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-emerald-600 flex items-center gap-1"
                  >
                    <Sparkles className="h-3 w-3" />
                    Clasificado automáticamente como {EXPENSE_CATEGORIES[category].name}
                  </motion.p>
                )}
              </div>

              {/* Categoría */}
              <div className="space-y-2">
                <Label>Categoría</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as CategoryKey)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(EXPENSE_CATEGORIES).map(([key, cat]) => {
                      const Icon = categoryIcons[key as CategoryKey];
                      return (
                        <SelectItem key={key} value={key}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" style={{ color: cat.color }} />
                            {cat.name}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Tipo de tarjeta */}
              <div className="space-y-2">
                <Label>Tipo de tarjeta</Label>
                <RadioGroup
                  value={cardType}
                  onValueChange={(v) => setCardType(v as 'credit' | 'debit')}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="debit" id="debit" />
                    <Label htmlFor="debit" className="flex items-center gap-2 cursor-pointer">
                      <Banknote className="h-4 w-4 text-emerald-500" />
                      Débito
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="credit" id="credit" />
                    <Label htmlFor="credit" className="flex items-center gap-2 cursor-pointer">
                      <CreditCard className="h-4 w-4 text-purple-500" />
                      Crédito
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Nombre de tarjeta de crédito */}
              <AnimatePresence>
                {cardType === 'credit' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2 overflow-hidden"
                  >
                    <Label htmlFor="cardName">Nombre de la tarjeta</Label>
                    <Input
                      id="cardName"
                      placeholder="Ej: VISA, Mastercard, Santander..."
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      list="credit-cards"
                    />
                    <datalist id="credit-cards">
                      {COMMON_CREDIT_CARDS.map((card) => (
                        <option key={card} value={card} />
                      ))}
                    </datalist>
                    <p className="text-xs text-slate-500">
                      Opcional: especifica qué tarjeta de crédito usaste
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Fecha */}
              <div className="space-y-2">
                <Label htmlFor="date">Fecha</Label>
                <Input
                  id="date"
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                />
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setIsDialogOpen(false);
                    resetForm();
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                >
                  {editingExpense ? 'Actualizar' : 'Guardar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de categorías */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-purple-500" />
                  Gastos por Categoría
                </CardTitle>
              </CardHeader>
              <CardContent>
                {categoryChartData.length > 0 ? (
                  <ChartContainer config={categoryChartConfig} className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPie>
                        <Pie
                          data={categoryChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={2}
                          dataKey="value"
                          animationBegin={0}
                          animationDuration={800}
                        >
                          {categoryChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </RechartsPie>
                    </ResponsiveContainer>
                  </ChartContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-slate-400">
                    <p>No hay gastos este mes</p>
                  </div>
                )}

                {/* Leyenda */}
                {categoryChartData.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {categoryChartData.map((item) => (
                      <div key={item.name} className="flex items-center gap-2 text-sm">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-slate-600 dark:text-slate-400 truncate">
                          {item.name}
                        </span>
                        <span className="text-slate-900 dark:text-white font-medium ml-auto">
                          {formatCurrency(item.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Gráfico de tendencia */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                  Tendencia Mensual
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    total: { label: 'Total', color: '#10b981' },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trendChartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                      <XAxis
                        dataKey="month"
                        className="text-xs"
                        tick={{ fill: 'currentColor', opacity: 0.5 }}
                      />
                      <YAxis
                        className="text-xs"
                        tick={{ fill: 'currentColor', opacity: 0.5 }}
                        tickFormatter={(value) => `$${value.toLocaleString()}`}
                      />
                      <ChartTooltip
                        content={<ChartTooltipContent />}
                        formatter={(value: number) => [formatCurrency(value), 'Total']}
                      />
                      <Bar
                        dataKey="total"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                        animationBegin={200}
                        animationDuration={800}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Lista de gastos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-500" />
                Historial de Gastos
              </CardTitle>
            </CardHeader>
            <CardContent>
              {expenses.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <Wallet className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No hay gastos registrados este mes</p>
                  <p className="text-sm mt-1">Agrega tu primer gasto para comenzar</p>
                </div>
              ) : (
                <ScrollArea className="max-h-[400px] pr-4">
                  <AnimatePresence>
                    {Object.entries(groupedExpenses)
                      .sort(([a], [b]) => b.localeCompare(a))
                      .map(([date, dayExpenses]) => (
                        <motion.div
                          key={date}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mb-6"
                        >
                          <div className="sticky top-0 bg-slate-50 dark:bg-slate-900 z-10 py-1">
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 capitalize">
                              {format(new Date(date), "EEEE d 'de' MMMM", { locale: es })}
                            </p>
                            <Separator className="mt-2" />
                          </div>
                          <div className="space-y-2 mt-3">
                            {dayExpenses.map((expense) => {
                              const catInfo = EXPENSE_CATEGORIES[expense.category as CategoryKey];
                              const Icon = categoryIcons[expense.category as CategoryKey] || MoreHorizontal;
                              return (
                                <motion.div
                                  key={expense.id}
                                  layout
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: 20 }}
                                  className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all group"
                                >
                                  <div
                                    className="p-2 rounded-lg"
                                    style={{ backgroundColor: `${catInfo?.color}20` }}
                                  >
                                    <Icon
                                      className="h-5 w-5"
                                      style={{ color: catInfo?.color }}
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-slate-900 dark:text-white truncate">
                                      {expense.description}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2 mt-1">
                                      <Badge
                                        variant="secondary"
                                        className="text-xs"
                                        style={{
                                          backgroundColor: `${catInfo?.color}15`,
                                          color: catInfo?.color,
                                        }}
                                      >
                                        {catInfo?.name}
                                      </Badge>
                                      <Badge
                                        variant="outline"
                                        className="text-xs"
                                      >
                                        {expense.cardType === 'credit' ? (
                                          <CreditCard className="h-3 w-3 mr-1" />
                                        ) : (
                                          <Banknote className="h-3 w-3 mr-1" />
                                        )}
                                        {expense.cardType === 'credit' ? 'Crédito' : 'Débito'}
                                      </Badge>
                                      {expense.cardType === 'credit' && expense.cardName && (
                                        <Badge
                                          variant="outline"
                                          className="text-xs bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300"
                                        >
                                          {expense.cardName}
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                      {formatCurrency(expense.amount)}
                                    </p>
                                  </div>
                                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                      onClick={() => openEditDialog(expense)}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                      onClick={() => handleDelete(expense.id)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>
                        </motion.div>
                      ))}
                  </AnimatePresence>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <p className="text-center text-sm text-slate-500 dark:text-slate-400">
            MisGastos — Controla tus finanzas de forma sencilla
          </p>
        </div>
      </footer>
    </div>
  );
}
