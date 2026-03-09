import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

describe("Supabase Connection", () => {
  it("should connect to Supabase with valid credentials", async () => {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    expect(supabaseUrl).toBeDefined();
    expect(supabaseKey).toBeDefined();

    const supabase = createClient(supabaseUrl!, supabaseKey!);

    // Test basic connection by querying a simple table
    const { data, error } = await supabase
      .from("categorias")
      .select("id")
      .limit(1);

    if (error) {
      console.error("Supabase connection error:", error);
    }

    // Connection is valid if we get a response (even if empty)
    expect(error).toBeNull();
    expect(data).toBeDefined();
  });
});
