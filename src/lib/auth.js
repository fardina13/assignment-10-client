// import { betterAuth } from "better-auth";
// import { MongoClient } from "mongodb";
// import { mongodbAdapter } from "@better-auth/mongo-adapter";
// import { admin, jwt } from "better-auth/plugins";

// const client = new MongoClient(process.env.MONGO_DB_URI);
// const db = client.db(process.env.AUTH_DB_NAME);

// export const auth = betterAuth({
//   emailAndPassword: {
//     enabled: true,
//   },

//   socialProviders: {
//     google: {
//       clientId: process.env.GOOGLE_CLIEND_ID,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//     },
//     session:{
//       cookieCache:{
//         enabled: true,
//         strategy:"jwt",
//         maxAge: 60 * 60 * 24 * 60,
//         updateAge: 60 * 60 * 24,
//       }
//     },
//     plugins: [
//       jwt()
//     ]
//   },

//   database: mongodbAdapter(db, {
//     client,
//   }),

//   user: {
//     additionalFields: {
//       membership: {
//         type: "string",
//         required: false,
//         defaultValue: "free",
//         input: false,
//       },
//     },
//   },

//   plugins: [
//     admin({
//       defaultRole: "user",
//     }),
//   ],
// });

import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { admin, jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGO_DB_URI);
const db = client.db(process.env.AUTH_DB_NAME);

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 60,
    updateAge: 60 * 60 * 24,

    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 60 * 60 * 24 * 60,
    },
  },

  database: mongodbAdapter(db, {
    client,
  }),

  user: {
    additionalFields: {
      membership: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
    },
  },

  plugins: [
    admin({
      defaultRole: "user",
    }),
    jwt({
      sessionCookieCache: true,
    }),
  ],
});
