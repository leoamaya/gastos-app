import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { startOfMonth, endOfMonth, parseISO } from 'date-fns';

// Expense API - Maneja CRUD de gastos con soporte para cardName

// GET - Listar gastos con filtros opcionales
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get('month'); // formato: YYYY-MM

    let where = {};

    if (month) {
      const date = parseISO(`${month}-01`);
      const startDate = startOfMonth(date);
      const endDate = endOfMonth(date);

      where = {
        date: {
          gte: startDate,
          lte: endDate,
        },
      };
    }

    const expenses = await db.expense.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(expenses);
  } catch (error) {
    console.error('Error fetching expenses:', error);
    return NextResponse.json({ error: 'Error al obtener gastos' }, { status: 500 });
  }
}

// POST - Crear nuevo gasto
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, description, category, cardType, cardName, date } = body;

    // Validaciones
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'El monto debe ser mayor a 0' }, { status: 400 });
    }

    if (!description || description.trim() === '') {
      return NextResponse.json({ error: 'La descripción es requerida' }, { status: 400 });
    }

    if (!category) {
      return NextResponse.json({ error: 'La categoría es requerida' }, { status: 400 });
    }

    if (!cardType || !['credit', 'debit'].includes(cardType)) {
      return NextResponse.json({ error: 'Tipo de tarjeta inválido' }, { status: 400 });
    }

    const expense = await db.expense.create({
      data: {
        amount: parseFloat(amount),
        description: description.trim(),
        category,
        cardType,
        cardName: cardType === 'credit' && cardName ? cardName.trim() : null,
        date: date ? new Date(date) : new Date(),
      },
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    console.error('Error creating expense:', error);
    return NextResponse.json({ error: 'Error al crear gasto' }, { status: 500 });
  }
}
