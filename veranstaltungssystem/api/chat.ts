import { type VercelRequest, type VercelResponse } from "@vercel/node";

// const supabase = createClient(
//   process.env.SUPABASE_URL!,
//   process.env.SUPABASE_KEY!,
// );

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.status(200).json({ message: "API is working" });
  // const { message } = req.body;

  // // Save to DB
  // await supabase.from("messages").insert({
  //   content: message,
  // });

  // res.status(200).json({ answer: "Test" });
}
