import { User } from "@prisma/client";
import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface Session {
    email: string
    user: DefaultUser & {
      id: User['id'];
      admin: boolean;
      username: string
    };
  }

  interface User extends AuthUser {
    id: User['id'];
    admin: boolean;
    username: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    user: DefaultUser & {
      id: User['id'];
      admin: boolean;
      userId: User['id']
      username: string
    };
  }
}