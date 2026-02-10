/**
 * Generate a NEW wallet for this project only. Use once, save the key securely.
 * Projects must not share addresses.
 */
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { createWalletClient, http } from "viem";
import { base } from "viem/chains";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const domain = "daily-relics.vercel.app";

function base64url(data) {
  const base64 = Buffer.from(data).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function main() {
  const privateKey = generatePrivateKey();
  const account = privateKeyToAccount(privateKey);

  const header = {
    fid: 0,
    type: "custody",
    key: account.address.toLowerCase(),
  };
  const payload = { domain };
  const headerB64 = base64url(JSON.stringify(header));
  const payloadB64 = base64url(JSON.stringify(payload));
  const message = `${headerB64}.${payloadB64}`;

  const walletClient = createWalletClient({
    account,
    chain: base,
    transport: http(),
  });
  const signature = await walletClient.signMessage({ message });
  const signatureB64 = base64url(Buffer.from(signature.slice(2), "hex"));

  const accountAssociation = { header: headerB64, payload: payloadB64, signature: signatureB64 };

  const outDir = join(process.cwd(), "scripts", "out");
  try {
    mkdirSync(outDir, { recursive: true });
  } catch (_) {}
  const walletPath = join(outDir, ".daily-relics-wallet.txt");
  writeFileSync(
    walletPath,
    `Daily Relics — отдельный кошелёк (не использовать для ChainClash)\n` +
      `Address: ${account.address}\n` +
      `Private Key: ${privateKey}\n` +
      `Domain: ${domain}\n` +
      `\nСохрани и удали этот файл с сервера. Не коммить в git.\n`,
    "utf8"
  );
  console.log("New wallet saved to", walletPath);
  console.log("Address:", account.address);
  console.log("\n=== Account Association (for farcaster.json) ===\n");
  console.log(JSON.stringify(accountAssociation, null, 2));
}

main().catch(console.error);
