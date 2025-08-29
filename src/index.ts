import {Request, Response} from "express";
import * as admin from "firebase-admin";
import * as functions from "firebase-functions";
import cors from "cors";

admin.initializeApp();

// allow all origins (or replace with your domain)
const corsMiddleware = cors({origin: true});

interface UserResponse {
  uid: string;
  email?: string;
  displayName?: string;
  phoneNumber?: string;
}

const ALLOWED_UIDS = ["d493iNlABvScqkMnHIfmKBZDf0U2"];

export const listUsers = functions.https.onRequest(
  (req: Request, res: Response): void => {
    corsMiddleware(req, res, async () => {
      try {
        if (req.method !== "GET") {
          res.status(405).send("Method Not Allowed");
          return;
        }

        // 1️⃣ Get token from Authorization header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          res.status(401).send("Unauthorized");
          return;
        }
        const idToken = authHeader.split("Bearer ")[1];

        // 2️⃣ Verify token
        const decodedToken = await admin.auth().verifyIdToken(idToken);

        // Optional: allow only specific users
        if (!ALLOWED_UIDS.includes(decodedToken.uid)) {
          res.status(403).send("Forbidden");
          return;
        }

        // 3️⃣ Fetch users
        const result = await admin.auth().listUsers(100);
        const users: UserResponse[] = result.users.map((user) => ({
          uid: user.uid,
          email: user.email || undefined,
          displayName: user.displayName || undefined,
          phoneNumber: user.phoneNumber || undefined,
        }));

        res.status(200).json(users);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Unknown error occurred";
        res.status(500).json({error: message});
      }
    });
  }
);
