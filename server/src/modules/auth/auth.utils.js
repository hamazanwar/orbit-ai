import crypto from "node:crypto";

const secret = () => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing in server/.env");
  return process.env.JWT_SECRET;
};

export const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => err ? reject(err) : resolve(key));
  });
  return `${salt}:${derived.toString("hex")}`;
};

export const verifyPassword = async (password, stored) => {
  const [salt, hash] = stored.split(":");
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => err ? reject(err) : resolve(key));
  });
  const expected = Buffer.from(hash, "hex");
  return expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
};

export const createToken = (user) => {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({ sub: user._id.toString(), name: user.name, exp: Math.floor(Date.now()/1000) + 60*60*24*7 })).toString("base64url");
  const data = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", secret()).update(data).digest("base64url");
  return `${data}.${signature}`;
};

export const readToken = (token) => {
  const [header, payload, signature] = token.split(".");
  if (!header || !payload || !signature) throw new Error("Invalid token");
  const data = `${header}.${payload}`;
  const expected = crypto.createHmac("sha256", secret()).update(data).digest();
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw new Error("Invalid token");
  const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  if (!decoded.sub || decoded.exp < Math.floor(Date.now()/1000)) throw new Error("Token expired");
  return decoded;
};
