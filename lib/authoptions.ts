import { NextAuthOptions } from "next-auth";
import { User } from "@prisma/client";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { Account, User as AuthUser, Session } from "next-auth";

import { JWT } from "next-auth/jwt";
import { Profile } from "next-auth";

export const authOptions: NextAuthOptions = {
  // Configure one or more authentication providers
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(
        credentials: Record<"username" | "password", string> | undefined
      ): Promise<Omit<User, "password"> | null> {
        if (!credentials) {
          return null;
        }
        try {
          console.log(
            "username -> ",
            credentials.username,
            "password -> ",
            credentials.password
          );
          const user = await prisma.user.findUnique({
            where: { username: credentials.username },
            select: {
              id: true,
              email: true,
              username: true,
              admin: true,
              password: true,
              createdAt: true,
              updatedAt: true,
              phone: true,
            },
          });
          console.log("user ye mila hai ->", user);
          if (user) {
            const isPasswordCorrect = await bcrypt.compare(
              credentials.password,
              user.password
            );
            console.log("isPasswordCorrect ->", isPasswordCorrect);
            if (isPasswordCorrect) {
              const { password, ...userWithoutPassword } = user;
              console.log("userWithoutPassword ->", userWithoutPassword);
              return userWithoutPassword;
            }
          }
          return null;
        } catch (err: any) {
          throw new Error(err);
        }
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/auth/signin",
    newUser: "/auth/signup",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({
      user,
      account,
      profile,
      email,
      credentials,
    }: {
      user: AuthUser;
      account: Account | null;
      profile?: Profile | undefined;
      email?: { verificationRequest?: boolean | undefined } | undefined;
      credentials?: Record<string, unknown> | undefined;
    }) {
      console.log("credentials provider ->", account?.provider);
      if (account?.provider === "credentials") {
        return true;
      }
      return false;
    },
    async jwt({ token, user }) {
      console.log("token ->", token);
      console.log("user ->", user);
      if (user) {
        token.email = user.email;
        token.userId = user.id;
        token.user = token.user || {}; // Initialize token.user if it's undefined
        token.user.id = user.id;
        token.user.admin = user.admin;
        token.user.username = user.username;
      }
      console.log("altered token ->", token);
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      console.log("session ->", session);
      console.log("token ->", token);
      if (token) {
        const user = await prisma.user.findFirst({
          where: { id: token.user.id },
        });

        session.user = {
          ...session.user,
          id: token.userId as string,
          admin: user?.admin ?? false,
        };
      }
      console.log("altered session ->", session);
      return session;
    },
  },
};
