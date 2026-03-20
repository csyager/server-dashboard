/**
 * Background collector — samples system metrics every 3s and maintains
 * a rolling in-memory buffer of up to 1 hour of data.
 *
 * Other modules read from this buffer rather than querying systeminformation
 * directly, so HTTP requests never block on slow sensor reads.
 */
import si from 'systeminformation';

const SAMPLE_INTERVAL_MS = 3000;
const MAX_POINTS = 1200; // 1 hour at 3s cadence

const buffer = [];

export function getBuffer() {
  return buffer;
}

export function getLatest() {
  return buffer[buffer.length - 1] ?? null;
}

async function sample() {
  try {
    const [load, mem, nets] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.networkStats(),
    ]);

    const primary = nets.find((i) => i.iface !== 'lo') ?? nets[0];

    buffer.push({
      ts: Date.now(),
      cpu: parseFloat(load.currentLoad.toFixed(1)),
      cores: load.cpus.map((c) => parseFloat(c.load.toFixed(1))),
      memUsed: mem.used,
      memTotal: mem.total,
      memFree: mem.free,
      swapUsed: mem.swapused,
      swapTotal: mem.swaptotal,
      rx: Math.max(0, primary?.rx_sec ?? 0),
      tx: Math.max(0, primary?.tx_sec ?? 0),
      iface: primary?.iface ?? null,
    });

    if (buffer.length > MAX_POINTS) buffer.shift();
  } catch {
    // Never crash the server on a bad sample
  }
}

export function startCollector() {
  sample(); // immediate first sample so the buffer isn't empty on first request
  setInterval(sample, SAMPLE_INTERVAL_MS);
}
