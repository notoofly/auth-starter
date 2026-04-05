import { generateKeyPairSync, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// utils

function createStructure(basePath: string, obj: any) {
  for (const name in obj) {
    const fullpath = join(basePath, name);
    if (typeof obj[name] === "string") {
      writeFileSync(fullpath, obj[name]);
      console.log("File created: ", fullpath);
    } else if (typeof obj[name] === "object" && obj[name] !== null) {
      if (!existsSync(fullpath)) {
        mkdirSync(fullpath, { recursive: true });
        console.log("Folder created: ", fullpath);
      }
      createStructure(fullpath, obj[name]);
    }
  }
}

// Create jwtkeys

(async () => {
  const config = {
    current: "key-2026-03",
    grace: [],
    revoked: [],
  };
  const keys = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    privateKeyEncoding: {
      type: "pkcs8",
      format: "pem",
    },
    publicKeyEncoding: {
      type: "spki",
      format: "pem",
    },
  });
  createStructure(process.cwd(), {
    secrets: {
      jwt: {
        "configs.json": JSON.stringify(config),
        keys: {
          [`${config.current}.pem`]: keys.privateKey,
          [`${config.current}.pub.pem`]: keys.publicKey,
        },
      },
    },
  });
})();

(async () => {
  const secretsList = [
    "cookies_secret",
    "csrf_token",
    "deviceid",
    "jwt_preauth",
    "otp",
    "password_reset",
    "refresh_token",
    "totp_secret",
    "verify_token",
  ] as const;
  for (const secret of secretsList) {
    const path = resolve(process.cwd(), "secrets", secret);
    writeFileSync(path, randomBytes(32).toHex());
    console.log("Create Secret: ", path);
  }
})();
