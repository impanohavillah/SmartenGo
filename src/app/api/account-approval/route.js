import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return Response.json({ error: "Email is required" }, { status: 400 });
    }

    // Check if approval request already exists
    const existingRequest = await sql`
      SELECT id, status FROM account_approvals 
      WHERE email = ${email} AND status = 'pending'
    `;

    if (existingRequest.length > 0) {
      return Response.json({ 
        error: "Approval request already exists for this email" 
      }, { status: 400 });
    }

    // Create approval request
    await sql`
      INSERT INTO account_approvals (email) 
      VALUES (${email})
    `;

    // Here you would typically send an email to the admin
    // For now, we'll just log it
    console.log(`Account approval requested for: ${email}`);
    console.log(`Admin should be notified at: impanohavillah@gmail.com`);

    return Response.json({ 
      message: "Approval request submitted successfully" 
    });

  } catch (error) {
    console.error("Account approval request error:", error);
    return Response.json({ 
      error: "Failed to submit approval request" 
    }, { status: 500 });
  }
}