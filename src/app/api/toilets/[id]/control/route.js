import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Control toilet functions (open door, flush, spray perfume)
export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const { action, payment_id } = await request.json();

    if (!action) {
      return Response.json({ error: "Action is required" }, { status: 400 });
    }

    // Check if toilet exists and is online
    const toilet = await sql`
      SELECT id, name, is_occupied, is_online, door_status
      FROM toilets 
      WHERE id = ${id}
    `;

    if (toilet.length === 0) {
      return Response.json({ error: "Toilet not found" }, { status: 404 });
    }

    if (!toilet[0].is_online) {
      return Response.json({ 
        error: "Toilet is currently offline" 
      }, { status: 400 });
    }

    let response = {};

    switch (action) {
      case 'open_door':
        if (toilet[0].is_occupied) {
          return Response.json({ 
            error: "Toilet is currently occupied" 
          }, { status: 400 });
        }

        // Update toilet status
        await sql`
          UPDATE toilets 
          SET door_status = 'opening', is_occupied = true, light_status = true, updated_at = CURRENT_TIMESTAMP
          WHERE id = ${id}
        `;

        // Create toilet session
        const sessionResult = await sql`
          INSERT INTO toilet_sessions (toilet_id, user_id, payment_id, opened_manually)
          VALUES (${id}, ${session.user.id}, ${payment_id || null}, ${!payment_id})
          RETURNING id, start_time
        `;

        response = {
          message: "Door opening...",
          session_id: sessionResult[0].id,
          action: "door_opening"
        };

        // Simulate Arduino command
        console.log(`Arduino Command: OPEN_DOOR_${id}`);
        break;

      case 'close_door':
        await sql`
          UPDATE toilets 
          SET door_status = 'closing', updated_at = CURRENT_TIMESTAMP
          WHERE id = ${id}
        `;

        response = {
          message: "Door closing...",
          action: "door_closing"
        };

        console.log(`Arduino Command: CLOSE_DOOR_${id}`);
        break;

      case 'flush_toilet':
        if (!toilet[0].is_occupied) {
          return Response.json({ 
            error: "Toilet is not in use" 
          }, { status: 400 });
        }

        response = {
          message: "Flushing toilet...",
          action: "toilet_flushing"
        };

        console.log(`Arduino Command: FLUSH_TOILET_${id}`);
        break;

      case 'spray_perfume':
        if (!toilet[0].is_occupied) {
          return Response.json({ 
            error: "Toilet is not in use" 
          }, { status: 400 });
        }

        response = {
          message: "Spraying perfume...",
          action: "perfume_spraying"
        };

        console.log(`Arduino Command: SPRAY_PERFUME_${id}`);
        break;

      case 'end_session':
        // End the current session
        const endTime = new Date();
        await sql`
          UPDATE toilet_sessions 
          SET end_time = ${endTime.toISOString()},
              duration_minutes = EXTRACT(EPOCH FROM (${endTime.toISOString()}::timestamp - start_time)) / 60
          WHERE toilet_id = ${id} AND end_time IS NULL
        `;

        await sql`
          UPDATE toilets 
          SET is_occupied = false, light_status = false, door_status = 'closed', updated_at = CURRENT_TIMESTAMP
          WHERE id = ${id}
        `;

        response = {
          message: "Session ended",
          action: "session_ended"
        };

        console.log(`Arduino Command: END_SESSION_${id}`);
        break;

      default:
        return Response.json({ 
          error: "Invalid action" 
        }, { status: 400 });
    }

    return Response.json(response);

  } catch (error) {
    console.error("Toilet control error:", error);
    return Response.json({ 
      error: "Failed to control toilet" 
    }, { status: 500 });
  }
}