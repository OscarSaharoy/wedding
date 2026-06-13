#!/usr/bin/env node

import fs from "fs";
import { deriveKey, encrypt, ivs } from "./src/crypto.js";
import { bodyContent } from "./src/data.js";

fs.cpSync("./src", "./dist", { recursive: true });

const passwords = ["familyandfriends", "friendsandfamily"];
const keys = await Promise.all(passwords.map(p => deriveKey(p)));
const ciphertexts = await Promise.all(keys.map((k,i) => encrypt(bodyContent, k, ivs[i])));

const distFileContent = `
export const bodyContent = "";

export const ciphertexts = ["${ciphertexts.join('", "')}"];
`;

fs.writeFileSync("./dist/data.js", distFileContent);

const srcFileContent = `
export const bodyContent = \`${bodyContent}\`;

export const ciphertexts = ["${ciphertexts.join('", "')}"];
`;

fs.writeFileSync("./src/data.js", srcFileContent);
