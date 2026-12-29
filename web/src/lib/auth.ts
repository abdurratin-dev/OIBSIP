import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { clientPromise } from "./db";
import { jwt } from "better-auth/plugins";

const client = await clientPromise;
const db = client.db("pizza_dash");

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  user:{
    additionalFields:{
      role : {
        type : ["customer","admin"],
        input : false,
        required : true,
        defaultValue: "customer"
      }
    }
  },
  database: mongodbAdapter(db, {
    client,
  }),
  plugins: [jwt()],
  session : {
    cookieCache : {
      enabled : true,
      strategy : "jwt",
      maxAge : 60 * 24 * 7,
    }
  }
});
