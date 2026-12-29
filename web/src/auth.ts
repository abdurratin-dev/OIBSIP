import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins/jwt";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { clientPromise } from "./lib/db";

const client = await clientPromise;
const db = client.db("PizzaDash");

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["CUSTOMER","ADMIN"],
        input: true,
        defaultValue: "CUSTOMER",
      },
      status: {
        type: ["Active", "Blocked"],
        input: false,
        defaultValue: "Active",
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [jwt()],
  session : {
    cookieCache : {
      enabled : true,
      strategy : "jwt",
      maxAge : 60 * 24 * 7
    }
  }
});
