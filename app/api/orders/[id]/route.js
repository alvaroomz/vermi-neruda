
import { NextResponse } from "next/server";
import { getSql } from "../../../../lib/db";
import { isAdminRequest } from "../../../../lib/admin-auth";

export const runtime = "nodejs";

export async function DELETE(request, context) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: "No autorizado." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;

    const sql = getSql();
    const restaurantSlug = process.env.RESTAURANT_SLUG || "cafe-neruda";

    const rows = await sql`
      DELETE FROM orders
      WHERE order_number = ${id}
        AND restaurant_id = (
          SELECT id
          FROM restaurants
          WHERE slug = ${restaurantSlug}
        )
      RETURNING order_number
    `;

    if (!rows.length) {
      return NextResponse.json(
        { error: "Pedido no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Pedido eliminado correctamente.",
      orderNumber: rows[0].order_number
    });

  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || "No se pudo eliminar el pedido."
      },
      { status: 500 }
    );
  }
}
