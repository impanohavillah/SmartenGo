import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Create payment
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { toilet_id, payment_method, card_id } = await request.json();

    if (!toilet_id || !payment_method) {
      return Response.json({ 
        error: "Toilet ID and payment method are required" 
      }, { status: 400 });
    }

    // Get usage cost from settings
    const costSetting = await sql`
      SELECT setting_value FROM system_settings 
      WHERE setting_key = 'usage_cost'
    `;
    
    const amount = costSetting.length > 0 ? parseFloat(costSetting[0].setting_value) : 40000;

    // Validate payment method
    if (!['card', 'momo', 'app'].includes(payment_method)) {
      return Response.json({ 
        error: "Invalid payment method" 
      }, { status: 400 });
    }

    // For card payments, validate RFID card
    if (payment_method === 'card') {
      if (!card_id) {
        return Response.json({ 
          error: "Card ID is required for card payments" 
        }, { status: 400 });
      }

      const card = await sql`
        SELECT id, balance, is_active FROM rfid_cards 
        WHERE card_id = ${card_id}
      `;

      if (card.length === 0) {
        return Response.json({ 
          error: "Invalid card" 
        }, { status: 400 });
      }

      if (!card[0].is_active) {
        return Response.json({ 
          error: "Card is inactive" 
        }, { status: 400 });
      }

      if (card[0].balance < amount) {
        return Response.json({ 
          error: "Insufficient card balance" 
        }, { status: 400 });
      }

      // Deduct from card balance
      await sql`
        UPDATE rfid_cards 
        SET balance = balance - ${amount}, updated_at = CURRENT_TIMESTAMP
        WHERE card_id = ${card_id}
      `;
    }

    // Create payment record
    const paymentResult = await sql`
      INSERT INTO payments (toilet_id, user_id, payment_method, amount, card_id, status, transaction_id)
      VALUES (${toilet_id}, ${session.user.id}, ${payment_method}, ${amount}, ${card_id || null}, 'completed', ${`TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`})
      RETURNING id, toilet_id, payment_method, amount, status, transaction_id, created_at
    `;

    const payment = paymentResult[0];

    // For demo purposes, simulate different payment processing
    let paymentResponse = {
      payment,
      message: "Payment processed successfully"
    };

    switch (payment_method) {
      case 'momo':
        paymentResponse.message = "Mobile Money payment processed";
        console.log(`MoMo Payment: ${amount} RWF for toilet ${toilet_id}`);
        break;
      case 'app':
        paymentResponse.message = "App payment processed";
        console.log(`App Payment: ${amount} RWF for toilet ${toilet_id}`);
        break;
      case 'card':
        paymentResponse.message = "Card payment processed";
        console.log(`Card Payment: ${amount} RWF from card ${card_id} for toilet ${toilet_id}`);
        break;
    }

    return Response.json(paymentResponse);

  } catch (error) {
    console.error("Payment processing error:", error);
    return Response.json({ 
      error: "Failed to process payment" 
    }, { status: 500 });
  }
}

// Get payment history
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payments = await sql`
      SELECT 
        p.id, p.payment_method, p.amount, p.currency, p.status, 
        p.transaction_id, p.created_at,
        t.name as toilet_name, t.location as toilet_location
      FROM payments p
      LEFT JOIN toilets t ON p.toilet_id = t.id
      WHERE p.user_id = ${session.user.id}
      ORDER BY p.created_at DESC
      LIMIT 50
    `;

    return Response.json({ payments });

  } catch (error) {
    console.error("Get payments error:", error);
    return Response.json({ 
      error: "Failed to fetch payments" 
    }, { status: 500 });
  }
}