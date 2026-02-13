// lib/authOptions.js
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "./mongodb";

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Example: verify from MongoDB
        const client = await clientPromise;
        const db = client.db("your_db_name");
        const user = await db.collection("users").findOne({ email: credentials.email });

        if (!user) throw new Error("No user found");
        if (user.password !== credentials.password) throw new Error("Invalid password");

        return { id: user._id, name: user.name, email: user.email };
      },
    }),
  ],
  pages: {
    signIn: "/login", // optional
  },
  secret: process.env.NEXTAUTH_SECRET,
};
