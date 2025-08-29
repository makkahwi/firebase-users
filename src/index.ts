import {Request, Response} from "express";
import * as admin from "firebase-admin";
import * as functions from "firebase-functions";
import corsModule from "cors";

admin.initializeApp();

// allow all origins (or replace with your domain)
const cors = corsModule({origin: true});

interface UserResponse {
  uid: string;
  email?: string;
  displayName?: string;
  phoneNumber?: string;
}

export const listUsers = functions.https.onRequest(
  (req: Request, res: Response): void => {
    cors(req, res, async () => {
      try {
        if (req.method !== "GET") {
          res.status(405).send("Method Not Allowed");
          return;
        }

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
