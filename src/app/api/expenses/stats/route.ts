import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { startOfMonth, endOfMonth, parseISO, subMonths, format } from 'date-fns';

// GET - Obtener estadísticas de gastos
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month'); // formato: YYYY-MM

    // Si no se especifica mes, usar el actual
    const targetMonth = month || format(new Date(), 'yyyy-MM');
    const targetDate = parseISO(`${targetMonth}-01`);
    const startDate = startOfMonth(targetDate);
    const endDate = endOfMonth(targetDate);

    // Obtener gastos del mes
    const expenses = await db.expense.findMany({
      where: {
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    // Calcular totales por categoría
    const categoryTotals: Record<string, number> = {};
    expenses.forEach((expense) => {
      categoryTotals[expense.category] = (categoryTotals[expense.category] || 0) + expense.amount;
    });

    // Calcular totales por tipo de tarjeta
    const cardTypeTotals = {
      credit: 0,
      debit: 0,
    };
    expenses.forEach((expense) => {
      if (expense.cardType === 'credit') {
        cardTypeTotals.credit += expense.amount;
      } else {
        cardTypeTotals.debit += expense.amount;
      }
    });

    // Total del mes
    const totalMonth = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    // Gastos por día del mes
    const dailyExpenses: Record<string, number> = {};
    expenses.forEach((expense) => {
      const day = format(expense.date, 'yyyy-MM-dd');
      dailyExpenses[day] = (dailyExpenses[day] || 0) + expense.amount;
    });

    // Últimos 6 meses de gastos
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const pastDate = subMonths(new Date(), i);
      const pastStart = startOfMonth(pastDate);
      const pastEnd = endOfMonth(pastDate);

      const pastExpenses = await db.expense.findMany({
        where: {
          date: {
            gte: pastStart,
            lte: pastEnd,
          },
        },
      });

      const pastTotal = pastExpenses.reduce((sum, expense) => sum + expense.amount, 0);

      monthlyTrend.push({
        month: format(pastDate, 'MMM yyyy'),
        total: pastTotal,
      });
    }

    return NextResponse.json({
      totalMonth,
      categoryTotals,
      cardTypeTotals,
      dailyExpenses,
      monthlyTrend,
      expenseCount: expenses.length,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Error al obtener estadísticas' }, { status: 500 });
  }
}
