import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

// Expense API by ID - DELETE and PUT operations with cardName support

// DELETE - Eliminar gasto
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existingExpense = await db.expense.findUnique({
      where: { id },
    });

    if (!existingExpense) {
      return NextResponse.json({ error: 'Gasto no encontrado' }, { status: 404 });
    }

    await db.expense.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Gasto eliminado correctamente' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    return NextResponse.json({ error: 'Error al eliminar gasto' }, { status: 500 });
  }
}

// PUT - Actualizar gasto
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { amount, description, category, cardType, cardName, date } = body;

    const existingExpense = await db.expense.findUnique({
      where: { id },
    });

    if (!existingExpense) {
      return NextResponse.json({ error: 'Gasto no encontrado' }, { status: 404 });
    }

    // Determinar el nuevo tipo de tarjeta
    const newCardType = cardType !== undefined ? cardType : existingExpense.cardType;

    const expense = await db.expense.update({
      where: { id },
      data: {
        amount: amount !== undefined ? parseFloat(amount) : existingExpense.amount,
        description: description !== undefined ? description.trim() : existingExpense.description,
        category: category !== undefined ? category : existingExpense.category,
        cardType: newCardType,
        cardName: newCardType === 'credit' && cardName !== undefined ? cardName?.trim() || null : null,
        date: date !== undefined ? new Date(date) : existingExpense.date,
      },
    });

    return NextResponse.json(expense);
  } catch (error) {
    console.error('Error updating expense:', error);
    return NextResponse.json({ error: 'Error al actualizar gasto' }, { status: 500 });
  }
}
