import NextAuth, { NextAuthOptions, Profile } from "next-auth";
import { Account, User as AuthUser, Session } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { User } from "@prisma/client";
import { JWT } from "next-auth/jwt";

const authOptions: NextAuthOptions = {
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
          const user = await prisma.user.findFirst({
            where: { username: credentials.username },
            select: {
              id: true,
              username: true,
              admin: true,
              password: true,
            },
          });
          if (user) {
            const isPasswordCorrect = await bcrypt.compare(
              credentials.password,
              user.password
            );
            if (isPasswordCorrect) {
              const { password, ...userWithoutPassword } = user;
              // @ts-ignore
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
      if (account?.provider === "credentials") {
        return true;
      }
      return false;
    },
    async jwt({ token, user }) {
      if(user) {
        token.userId = user.id
        token.user = token.user || {}; // Initialize token.user if it's undefined
        token.user.id = user.id
        token.user.admin = user.admin
      }
      

      return token
    },
    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT
    }) {
      if (token) {

        const user = await prisma.user.findFirst({ where: { username: token.user.username! } })

        // @ts-ignore
        session.user = {
          ...session.user,
          id: token.userId,
          admin: user?.admin ?? false,
        };
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
