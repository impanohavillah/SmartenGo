import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get all toilets
export async function GET() {
  try {
    const toilets = await sql`
      SELECT 
        id, name, location, is_occupied, is_online, 
        door_status, light_status, last_maintenance,
        created_at, updated_at
      FROM toilets 
      ORDER BY created_at ASC
    `;

    return Response.json({ toilets });
  } catch (error) {
    console.error("Get toilets error:", error);
    return Response.json({ error: "Failed to fetch toilets" }, { status: 500 });
  }
}

// Create new toilet
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, location } = await request.json();

    if (!name || !location) {
      return Response.json({ 
        error: "Name and location are required" 
      }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO toilets (name, location)
      VALUES (${name}, ${location})
      RETURNING id, name, location, is_occupied, is_online, 
                door_status, light_status, created_at
    `;

    return Response.json({ toilet: result[0] });
  } catch (error) {
    console.error("Create toilet error:", error);
    return Response.json({ error: "Failed to create toilet" }, { status: 500 });
  }
}