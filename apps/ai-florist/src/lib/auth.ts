import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import https from "https";
import { NextAuthOptions } from "next-auth";

const prisma = new PrismaClient();

// تابع کمکی درخواست به وردپرس
function requestWordpress(token: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '185.110.189.235', // IP سرور
      port: 443,
      path: '/wp-json/golify/v1/verify_token',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Host': 'golify.shop',
      },
      servername: 'golify.shop',
      rejectUnauthorized: false,
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            resolve(JSON.parse(data));
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
      });
    });

    req.on('error', (e) => { resolve(null); });
    req.write(JSON.stringify({ token }));
    req.end();
  });
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "wordpress-sso",
      name: "WordPress SSO",
      credentials: {
        token: { label: "Token", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.token) return null;

        try {
          const data = await requestWordpress(credentials.token);

          if (!data || !data.id) return null;

          // ثبت یا آپدیت کاربر
          const user = await prisma.user.upsert({
            where: { wpId: Number(data.id) },
            update: {
              email: data.email,
              name: data.name,
            },
            create: {
              wpId: Number(data.id),
              email: data.email,
              name: data.name,
              credits: 3, // اعتبار هدیه
            },
          });

          return {
            id: user.id.toString(),
            name: user.name,
            email: user.email,
            image: data.avatar,
          };

        } catch (e) {
          return null;
        }
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login", error: "/login?error=true" },
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        // @ts-ignore
        session.user.id = token.sub;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    }
  },
};