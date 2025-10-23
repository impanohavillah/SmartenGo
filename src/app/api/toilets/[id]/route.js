import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get single toilet
export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    const toilet = await sql`
      SELECT 
        id, name, location, is_occupied, is_online, 
        door_status, light_status, last_maintenance,
        created_at, updated_at
      FROM toilets 
      WHERE id = ${id}
    `;

    if (toilet.length === 0) {
      return Response.json({ error: "Toilet not found" }, { status: 404 });
    }

    return Response.json({ toilet: toilet[0] });
  } catch (error) {
    console.error("Get toilet error:", error);
    return Response.json({ error: "Failed to fetch toilet" }, { status: 500 });
  }
}

// Update toilet status
export async function PUT(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    
    const setClauses = [];
    const values = [];
    
    // Build dynamic update query
    const allowedFields = [
      'name', 'location', 'is_occupied', 'is_online', 
      'door_status', 'light_status'
    ];
    
    allowedFields.forEach(field => {
      if (body[field] !== undefined) {
        setClauses.push(`${field} = $${values.length + 1}`);
        values.push(body[field]);
      }
    });
    
    if (setClauses.length === 0) {
      return Response.json({ 
        error: "No valid fields to update" 
      }, { status: 400 });
    }
    
    // Add updated_at
    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
    
    const query = `
      UPDATE toilets 
      SET ${setClauses.join(', ')} 
      WHERE id = $${values.length + 1}
      RETURNING id, name, location, is_occupied, is_online, 
                door_status, light_status, updated_at
    `;
    
    const result = await sql(query, [...values, id]);
    
    if (result.length === 0) {
      return Response.json({ error: "Toilet not found" }, { status: 404 });
    }

    return Response.json({ toilet: result[0] });
  } catch (error) {
    console.error("Update toilet error:", error);
    return Response.json({ error: "Failed to update toilet" }, { status: 500 });
  }
}