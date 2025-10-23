import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// Get system settings
export async function GET() {
  try {
    const settings = await sql`
      SELECT setting_key, setting_value, description, updated_at
      FROM system_settings 
      ORDER BY setting_key ASC
    `;

    // Convert to key-value object for easier frontend use
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.setting_key] = {
        value: setting.setting_value,
        description: setting.description,
        updated_at: setting.updated_at
      };
    });

    return Response.json({ settings: settingsObj });
  } catch (error) {
    console.error("Get settings error:", error);
    return Response.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// Update system settings
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { settings } = await request.json();

    if (!settings || typeof settings !== 'object') {
      return Response.json({ 
        error: "Settings object is required" 
      }, { status: 400 });
    }

    const updatedSettings = [];

    // Update each setting
    for (const [key, value] of Object.entries(settings)) {
      if (typeof value === 'string' || typeof value === 'number') {
        const result = await sql`
          UPDATE system_settings 
          SET setting_value = ${String(value)}, 
              updated_by = ${session.user.id}, 
              updated_at = CURRENT_TIMESTAMP
          WHERE setting_key = ${key}
          RETURNING setting_key, setting_value, updated_at
        `;

        if (result.length > 0) {
          updatedSettings.push(result[0]);
        }
      }
    }

    return Response.json({ 
      message: "Settings updated successfully",
      updated_settings: updatedSettings
    });

  } catch (error) {
    console.error("Update settings error:", error);
    return Response.json({ 
      error: "Failed to update settings" 
    }, { status: 500 });
  }
}