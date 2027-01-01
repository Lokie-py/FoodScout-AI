import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("regions")
      .select("name, slug")
      .limit(5);

    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Supabase connection successful",
      regions: data,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to Supabase",
      },
      { status: 500 }
    );
  }
}
