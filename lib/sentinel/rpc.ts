import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";

const DEFAULT_RPC = "https://ethereum-rpc.publicnode.com";

export class RpcError extends Error {}

function post(url: string, payload: string, timeoutMs: number) {
  return new Promise<{ status: number; text: string }>((resolve, reject) => {
    const parsed = new URL(url);
    const transport = parsed.protocol === "https:" ? httpsRequest : httpRequest;
    const request = transport(
      {
        hostname: parsed.hostname,
        port: parsed.port ? Number(parsed.port) : undefined,
        path: `${parsed.pathname}${parsed.search}`,
        method: "POST",
        headers: {
          "content-type": "application/json",
          "content-length": Buffer.byteLength(payload),
          accept: "application/json",
          "user-agent": "sentinel-detector/1.0",
        },
        timeout: timeoutMs,
      },
      (response) => {
        let text = "";
        response.on("data", (chunk) => (text += chunk));
        response.on("end", () => resolve({ status: response.statusCode ?? 0, text }));
      },
    );
    request.on("timeout", () => request.destroy(new Error("RPC timeout")));
    request.on("error", reject);
    request.end(payload);
  });
}

async function rpc<T>(method: string, params: unknown[], timeoutMs = 15000): Promise<T> {
  const url = process.env.SENTINEL_RPC_URL || DEFAULT_RPC;
  const response = await post(
    url,
    JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    timeoutMs,
  );
  if (response.status !== 200) {
    throw new RpcError(`RPC returned ${response.status}${response.text ? `: ${response.text.slice(0, 200)}` : ""}`);
  }

  let json: { result?: T; error?: { message?: string } };
  try {
    json = JSON.parse(response.text) as { result?: T; error?: { message?: string } };
  } catch {
    throw new RpcError("RPC returned invalid JSON");
  }
  if (json.error) throw new RpcError(json.error.message ?? "RPC error");
  if (json.result === undefined) throw new RpcError("RPC returned no result");
  return json.result;
}

export type RpcTransaction = {
  hash: string;
  from: string;
  to: string | null;
  value: string;
  input: string;
};

export type RpcBlock = {
  number: string;
  timestamp: string;
  transactions: RpcTransaction[];
};

export function getBlockNumber() {
  return rpc<string>("eth_blockNumber", []);
}

export function getBlock(hexNumber: string) {
  return rpc<RpcBlock>("eth_getBlockByNumber", [hexNumber, true], 25000);
}

export const TRANSFER_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export type RpcLog = {
  address: string;
  topics: string[];
  data: string;
  transactionHash: string;
  blockNumber: string;
  logIndex: string;
};

export async function getTransferLogs(hexNumber: string): Promise<RpcLog[]> {
  const block = normaliseBlockHex(hexNumber);
  try {
    return await rpc<RpcLog[]>(
      "eth_getLogs",
      [{ fromBlock: block, toBlock: block, topics: [TRANSFER_TOPIC] }],
      25000,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // A block beyond the (possibly lagging) node's head has no logs yet.
    if (/beyond (current )?head|range extends/i.test(message)) return [];
    throw error;
  }
}


/**
 * Canonical Ethereum JSON-RPC quantity for a block ref: "0x" + hex digits with
 * no leading zeros ("0x0" for zero). Never padded: nodes reject leading-zero
 * quantities ("hex number with leading zero digits"). Tags (latest, earliest,
 * pending, safe, finalized) pass through; decimal numbers are converted.
 * Anything unrecognised is returned unchanged.
 */
export function normaliseBlockHex(block: string | number | bigint): string {
  if (typeof block === "number" || typeof block === "bigint") {
    if ((typeof block === "number" && !Number.isSafeInteger(block)) || block < 0) {
      throw new RpcError(`invalid block number: ${String(block)}`);
    }
    return `0x${block.toString(16)}`;
  }
  const value = block.trim();
  if (/^(latest|earliest|pending|safe|finalized)$/i.test(value)) return value.toLowerCase();
  const stripped = /^0x/i.test(value) ? value.slice(2) : value;
  if (!/^[0-9a-fA-F]+$/.test(stripped)) return block;
  const digits = stripped.replace(/^0+(?=[0-9a-fA-F])/, "").toLowerCase();
  return `0x${digits}`;
}

/**
 * Alternate block hex after a node rejected one. The only valid alternate is the
 * canonical form (never padded); null when the input is already canonical or is
 * not a plain hex number, so callers never retry with a padded form.
 */
export function altBlockHex(hex: string, _failure: string): string | null {
  const stripped = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (!/^[0-9a-fA-F]+$/.test(stripped)) return null;
  const canonical = normaliseBlockHex(hex);
  return canonical !== hex ? canonical : null;
}

/**
 * Fetch event logs for a specific contract + topic over a block range.
 *
 * Every block ref is sent in canonical form (see normaliseBlockHex: no leading
 * zeros, never padded). Public nodes reject padded quantities ("hex number with
 * leading zero digits"). A lagging backend can reject a range past its head
 * ("block range extends beyond current head block"), which yields [].
 */
export async function getLogsByTopic(fromBlock: string, toBlock: string, address: string, topic: string): Promise<RpcLog[]> {
  if (!/^0x[0-9a-fA-F]{64}$/.test(topic)) throw new RpcError(`invalid log topic (expected 32-byte hex): ${topic.slice(0, 12)}...`);
  if (!/^0x[0-9a-fA-F]{40}$/.test(address)) throw new RpcError("invalid contract address for eth_getLogs");
  const baseFrom = normaliseBlockHex(fromBlock);
  const useTo = toBlock ? normaliseBlockHex(toBlock) : "latest";
  const call = (fromHex: string) =>
    rpc<RpcLog[]>("eth_getLogs", [{ fromBlock: fromHex, toBlock: useTo, address, topics: [topic] }], 25000);
  try {
    return await call(baseFrom);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/beyond (current )?head|range extends/i.test(message)) return [];
    const altFrom = altBlockHex(baseFrom, message);
    if (altFrom && altFrom !== baseFrom) return await call(altFrom);
    throw error;
  }
}
