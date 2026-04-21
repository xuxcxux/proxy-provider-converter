import { z } from "zod";
import { convertFromSubscription } from "../../src/core/convert.js";

export default async (req: Request) => {
  const params = new URL(req.url).searchParams;

  const querySchema = z.object({
    url: z.string().url(),
    target: z.enum(["clash", "surge"]).default("clash"),
  });

  const parsed = querySchema.safeParse({
    url: params.get("url") ?? undefined,
    target: params.get("target") ?? undefined,
  });

  if (!parsed.success) {
    return new Response(
      JSON.stringify({
        error: "Invalid query parameters",
        details: parsed.error.flatten(),
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      }
    );
  }

  const { url, target } = parsed.data;
  try {
    const result = await convertFromSubscription(url, target);
    return new Response(result, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    return new Response(`${error}`, {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
};
