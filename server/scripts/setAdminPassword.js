require("dotenv").config();

const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");

const PRIMARY_ADMIN_FALLBACK = "mednourbensalem3@gmail.com";

async function main() {
  const email = String(
    process.env.ADMIN_EMAIL || PRIMARY_ADMIN_FALLBACK
  )
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  if (!password || password.length < 8 || password.length > 72) {
    throw new Error("ADMIN_PASSWORD must contain between 8 and 72 characters");
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const users = client.db("medilife").collection("users");
    const passwordHash = await bcrypt.hash(password, 12);

    const result = await users.updateOne(
      { email },
      {
        $set: {
          passwordHash,
          role: "admin",
          active: true,
          updatedAt: new Date()
        }
      }
    );

    if (result.matchedCount === 0) {
      console.log(
        `No account exists for ${email}. Set ADMIN_PASSWORD and start the API once to create it.`
      );
      return;
    }

    console.log(`Primary administrator password updated for ${email}.`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error("Admin password reset failed:", error.message);
  process.exitCode = 1;
});
