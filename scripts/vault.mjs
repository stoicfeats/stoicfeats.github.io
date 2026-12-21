#!/usr/bin/env node
// Private vault for stoicfeats.com: encrypted notes that only the owner can read.
//
//   node scripts/vault.mjs init                 create the key pair (asks for your passphrase)
//   node scripts/vault.mjs add [file.md ...]    encrypt notes (default: every file in content/private/)
//   node scripts/vault.mjs list                 list the encrypted notes by id
//   node scripts/vault.mjs remove <id|slug>     delete one encrypted note
//   node scripts/vault.mjs passwd               change the passphrase (notes stay as they are)
//
// How it works
// - `init` makes an RSA-OAEP key pair. The public key is stored in the clear in
//   static/vault/key.json. The private key is stored in the same file, encrypted with
//   AES-256-GCM under a key derived from your passphrase (PBKDF2-SHA256, 600k rounds).
// - `add` only needs the public key, so any machine (or a cloud Claude session) can add a
//   private note without knowing your passphrase. Each note gets a fresh AES-256-GCM key,
//   which is wrapped with the public key.
// - The /vault page asks for the passphrase, unwraps the private key in your browser and
//   decrypts the notes there. Nothing readable is ever committed to git.
//
// No dependencies: Node 18+ WebCrypto only.

import { readFile, writeFile, readdir, mkdir, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, join, extname } from "node:path";
import { createInterface } from "node:readline";

const { subtle } = globalThis.crypto;
const getRandomValues = (a) => globalThis.crypto.getRandomValues(a);
const ROOT = new URL("..", import.meta.url).pathname;
const VAULT = join(ROOT, "static/vault");
const NOTES = join(VAULT, "notes");
const KEYFILE = join(VAULT, "key.json");
const MANIFEST = join(VAULT, "manifest.json");
const PRIVATE_DIR = join(ROOT, "content/private");
const ITERATIONS = 600_000;

const enc = new TextEncoder();
const b64 = (buf) => Buffer.from(buf).toString("base64");
const unb64 = (s) => new Uint8Array(Buffer.from(s, "base64"));

async function askHidden(prompt) {
  if (process.env.VAULT_PASSPHRASE) return process.env.VAULT_PASSPHRASE;
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (s) => { if (s.startsWith(prompt)) rl.output.write(prompt); };
  const answer = await new Promise((res) => rl.question(prompt, res));
  rl.close();
  process.stdout.write("\n");
  return answer;
}

async function passKey(passphrase, salt, usage) {
  const base = await subtle.importKey("raw", enc.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
    base, { name: "AES-GCM", length: 256 }, false, usage);
}

async function sealPrivateKey(privateKey, passphrase) {
  const salt = getRandomValues(new Uint8Array(16));
  const iv = getRandomValues(new Uint8Array(12));
  const k = await passKey(passphrase, salt, ["encrypt"]);
  const pkcs8 = await subtle.exportKey("pkcs8", privateKey);
  const ct = await subtle.encrypt({ name: "AES-GCM", iv }, k, pkcs8);
  return { kdf: "PBKDF2-SHA256", iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(ct) };
}

async function openPrivateKey(sealed, passphrase) {
  const k = await passKey(passphrase, unb64(sealed.salt), ["decrypt"]);
  let pkcs8;
  try { pkcs8 = await subtle.decrypt({ name: "AES-GCM", iv: unb64(sealed.iv) }, k, unb64(sealed.data)); }
  catch { throw new Error("wrong passphrase"); }
  return subtle.importKey("pkcs8", pkcs8, { name: "RSA-OAEP", hash: "SHA-256" }, true, ["decrypt", "unwrapKey"]);
}

async function loadKeyfile() {
  if (!existsSync(KEYFILE)) throw new Error("no vault yet: run `node scripts/vault.mjs init` first");
  return JSON.parse(await readFile(KEYFILE, "utf8"));
}

async function cmdInit() {
  if (existsSync(KEYFILE)) throw new Error("static/vault/key.json already exists. Use `passwd` to change the passphrase.");
  const p1 = await askHidden("new vault passphrase: ");
  if (p1.length < 16) throw new Error("use at least 16 characters (5+ random words is ideal)");
  if (!process.env.VAULT_PASSPHRASE && p1 !== await askHidden("again: ")) throw new Error("passphrases don't match");
  const pair = await subtle.generateKey(
    { name: "RSA-OAEP", modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true, ["encrypt", "decrypt", "wrapKey", "unwrapKey"]);
  const spki = await subtle.exportKey("spki", pair.publicKey);
  await mkdir(NOTES, { recursive: true });
  await writeFile(KEYFILE, JSON.stringify({
    version: 1, alg: "RSA-OAEP-3072-SHA256+AES-256-GCM",
    publicKey: b64(spki), privateKey: await sealPrivateKey(pair.privateKey, p1),
  }, null, 2) + "\n");
  await writeManifest();
  console.log("vault created: static/vault/key.json (safe to commit)");
}

async function cmdPasswd() {
  const kf = await loadKeyfile();
  const priv = await openPrivateKey(kf.privateKey, await askHidden("current passphrase: "));
  const p1 = await askHidden("new passphrase: ");
  if (p1.length < 16) throw new Error("use at least 16 characters");
  if (p1 !== await askHidden("again: ")) throw new Error("passphrases don't match");
  kf.privateKey = await sealPrivateKey(priv, p1);
  await writeFile(KEYFILE, JSON.stringify(kf, null, 2) + "\n");
  console.log("passphrase changed. Notes did not need re-encrypting.");
}

function parseNote(text, fallbackSlug) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta = {};
  let body = text;
  if (m) {
    body = m[2];
    for (const line of m[1].split(/\r?\n/)) {
      const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
      if (!kv) continue;
      let v = kv[2].replace(/\s+#.*$/, "").trim();
      if (v.startsWith("[") && v.endsWith("]")) v = v.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
      else v = v.replace(/^["']|["']$/g, "");
      meta[kv[1]] = v;
    }
  }
  return { slug: meta.slug || fallbackSlug, title: meta.title || fallbackSlug, date: meta.date || new Date().toISOString(), tags: meta.tags || [], meta, body };
}

async function noteId(slug) {
  const h = await subtle.digest("SHA-256", enc.encode("stoicfeats-vault:" + slug));
  return Buffer.from(h).toString("hex").slice(0, 16);
}

async function cmdAdd(files) {
  const kf = await loadKeyfile();
  const pub = await subtle.importKey("spki", unb64(kf.publicKey), { name: "RSA-OAEP", hash: "SHA-256" }, false, ["wrapKey"]);
  if (!files.length) {
    if (!existsSync(PRIVATE_DIR)) throw new Error("nothing to add: content/private/ is empty");
    files = (await readdir(PRIVATE_DIR)).filter((f) => extname(f) === ".md").map((f) => join(PRIVATE_DIR, f));
  }
  await mkdir(NOTES, { recursive: true });
  for (const file of files) {
    const note = parseNote(await readFile(file, "utf8"), basename(file, ".md"));
    const key = await subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt"]);
    const iv = getRandomValues(new Uint8Array(12));
    const plain = enc.encode(JSON.stringify({ slug: note.slug, title: note.title, date: note.date, tags: note.tags, meta: note.meta, body: note.body }));
    const ct = await subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
    const wrapped = await subtle.wrapKey("raw", key, pub, { name: "RSA-OAEP" });
    const id = await noteId(note.slug);
    await writeFile(join(NOTES, id + ".json"), JSON.stringify({ v: 1, key: b64(wrapped), iv: b64(iv), data: b64(ct) }) + "\n");
    console.log(`encrypted ${basename(file)} -> static/vault/notes/${id}.json`);
  }
  await writeManifest();
}

async function writeManifest() {
  const ids = existsSync(NOTES) ? (await readdir(NOTES)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort() : [];
  await writeFile(MANIFEST, JSON.stringify({ notes: ids }) + "\n");
  return ids;
}

async function cmdList() {
  const ids = await writeManifest();
  console.log(ids.length ? ids.join("\n") : "(no notes)");
}

async function cmdRemove(arg) {
  if (!arg) throw new Error("usage: vault.mjs remove <id|slug>");
  const id = /^[0-9a-f]{16}$/.test(arg) ? arg : await noteId(arg);
  const f = join(NOTES, id + ".json");
  if (!existsSync(f)) throw new Error(`no note ${id}`);
  await unlink(f);
  await writeManifest();
  console.log(`removed ${id}`);
}

const [cmd, ...args] = process.argv.slice(2);
const commands = { init: cmdInit, add: () => cmdAdd(args), list: cmdList, remove: () => cmdRemove(args[0]), passwd: cmdPasswd };
if (!commands[cmd]) {
  console.log("usage: node scripts/vault.mjs <init|add [files]|list|remove <id|slug>|passwd>");
  process.exit(cmd ? 1 : 0);
}
commands[cmd]().catch((e) => { console.error("vault: " + e.message); process.exit(1); });
