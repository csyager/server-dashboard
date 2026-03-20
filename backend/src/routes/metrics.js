import { Router } from 'express';
import si from 'systeminformation';
import { exec } from 'child_process';
import { promisify } from 'util';
import { getBuffer, getLatest } from '../collector.js';

const execAsync = promisify(exec);

const router = Router();

// Current snapshot — reads from collector buffer, falls back to live query
// on startup before the first sample arrives.
router.get('/snapshot', async (req, res) => {
  try {
    const latest = getLatest();
    const [temp, time] = await Promise.all([
      si.cpuTemperature().catch(() => ({ main: null })),
      si.time(),
    ]);

    if (latest) {
      return res.json({
        cpu: { totalLoad: latest.cpu, cores: latest.cores },
        memory: {
          total: latest.memTotal,
          used: latest.memUsed,
          free: latest.memFree,
          swapTotal: latest.swapTotal,
          swapUsed: latest.swapUsed,
        },
        uptime: time.uptime,
        temperature: temp.main,
        iface: latest.iface,
      });
    }

    // Fallback: collector hasn't run yet
    const [load, mem] = await Promise.all([si.currentLoad(), si.mem()]);
    res.json({
      cpu: {
        totalLoad: parseFloat(load.currentLoad.toFixed(1)),
        cores: load.cpus.map((c) => parseFloat(c.load.toFixed(1))),
      },
      memory: {
        total: mem.total,
        used: mem.used,
        free: mem.free,
        swapTotal: mem.swaptotal,
        swapUsed: mem.swapused,
      },
      uptime: time.uptime,
      temperature: temp.main,
      iface: null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Historical time-series for the charts.
 *
 * Query params:
 *   window  — how many seconds of history to return (default 180, max 3600)
 *   step    — bucket size in seconds for downsampling (default 3, min 3)
 *
 * Returns array of averaged buckets:
 *   [{ time, cpu, mem, rx, tx }, ...]
 */
router.get('/history', (req, res) => {
  const windowSec = Math.min(Math.max(parseInt(req.query.window) || 180, 10), 3600);
  const stepSec = Math.max(parseInt(req.query.step) || 3, 3);

  const now = Date.now();
  const since = now - windowSec * 1000;

  const points = getBuffer().filter((p) => p.ts >= since);

  if (points.length === 0) {
    return res.json([]);
  }

  // Average each metric over step-sized buckets
  const buckets = [];
  for (let t = since; t < now; t += stepSec * 1000) {
    const end = t + stepSec * 1000;
    const slice = points.filter((p) => p.ts >= t && p.ts < end);
    if (slice.length === 0) continue;

    const avg = (key) =>
      parseFloat((slice.reduce((s, p) => s + p[key], 0) / slice.length).toFixed(1));

    const midpoint = t + stepSec * 500;
    buckets.push({
      time: new Date(midpoint).toLocaleTimeString('en-GB', { hour12: false }),
      cpu: avg('cpu'),
      mem: parseFloat(
        ((slice.reduce((s, p) => s + p.memUsed, 0) / slice.length /
          slice[0].memTotal) * 100).toFixed(1)
      ),
      rx: Math.round(slice.reduce((s, p) => s + p.rx, 0) / slice.length),
      tx: Math.round(slice.reduce((s, p) => s + p.tx, 0) / slice.length),
    });
  }

  res.json(buckets);
});

// Disk filesystem usage
const REAL_FS_TYPES = new Set([
  'ext2', 'ext3', 'ext4', 'xfs', 'btrfs', 'vfat', 'exfat', 'ntfs', 'zfs', 'apfs', 'f2fs',
]);

router.get('/disk', async (req, res) => {
  try {
    const disks = await si.fsSize();
    res.json(
      disks
        .filter((d) => d.size > 0 && REAL_FS_TYPES.has(d.type?.toLowerCase()))
        .map((d) => ({
          fs: d.fs,
          mount: d.mount,
          type: d.type,
          size: d.size,
          used: d.used,
          available: d.available,
          usePercent: parseFloat(d.use.toFixed(1)),
        }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Network interface stats
router.get('/network', async (req, res) => {
  try {
    const ifaces = await si.networkStats();
    res.json(
      ifaces
        .filter((i) => i.iface !== 'lo')
        .map((i) => ({
          iface: i.iface,
          rxSec: i.rx_sec,
          txSec: i.tx_sec,
          rxBytes: i.rx_bytes,
          txBytes: i.tx_bytes,
        }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SMART disk health via diskLayout()
// SATA SMART attribute IDs worth surfacing when non-zero or failing.
const NOTABLE_ATTR_IDS = new Set([5, 10, 184, 187, 188, 190, 194, 196, 197, 198, 199]);

// Call smartctl directly so we can pass -d nvme for NVMe drives.
// Requires: sudo apt install smartmontools
//   Grant access without sudo: sudo setcap cap_sys_rawio+ep /usr/bin/smartctl
async function querySmartctl(device) {
  const isNvme = device.includes('nvme');
  const typeFlag = isNvme ? '-d nvme' : '';
  const { stdout } = await execAsync(
    `smartctl -a -j ${typeFlag} ${device}`,
    { timeout: 10000 }
  );
  return JSON.parse(stdout);
}

function parseNvme(data) {
  const log = data?.nvme_smart_health_information_log ?? {};
  const passed = data?.smart_status?.passed;
  const status = passed === true ? 'Ok' : passed === false ? 'Predicted Failure' : 'Unknown';

  const attributes = [];

  if (log.critical_warning > 0)
    attributes.push({ name: 'Critical Warning', raw: log.critical_warning, failed: true });
  if (log.media_errors > 0)
    attributes.push({ name: 'Media Errors', raw: log.media_errors, failed: true });
  if (log.num_err_log_entries > 0)
    attributes.push({ name: 'Error Log Entries', raw: log.num_err_log_entries, failed: false });
  if (log.percentage_used != null)
    attributes.push({ name: 'Lifetime Used', raw: `${log.percentage_used}%`, failed: log.percentage_used >= 90 });
  if (log.available_spare != null)
    attributes.push({ name: 'Available Spare', raw: `${log.available_spare}%`, failed: log.available_spare <= (log.available_spare_threshold ?? 10) });

  return { status, attributes: attributes.length ? attributes : null };
}

function parseSata(data) {
  const passed = data?.smart_status?.passed;
  const status = passed === true ? 'Ok' : passed === false ? 'Predicted Failure' : 'Unknown';

  const raw = data?.ata_smart_attributes?.table ?? [];
  const attributes = raw
    .filter((a) => a.when_failed || (NOTABLE_ATTR_IDS.has(a.id) && a.raw?.value > 0))
    .map((a) => ({
      name: a.name,
      raw: a.raw?.value ?? a.raw?.string ?? '?',
      failed: !!a.when_failed,
    }));

  return { status, attributes: attributes.length ? attributes : null };
}

// Returns health status and notable attributes per physical drive.
router.get('/smart', async (req, res) => {
  try {
    const drives = await si.diskLayout();

    const results = await Promise.all(
      drives.map(async (d) => {
        if (!d.device) {
          return { device: d.device, name: d.name, type: d.type, size: d.size, smartStatus: 'Unknown', attributes: null };
        }

        try {
          const data = await querySmartctl(d.device);
          const { status, attributes } = d.device.includes('nvme')
            ? parseNvme(data)
            : parseSata(data);

          return { device: d.device, name: d.name, type: d.type, size: d.size, smartStatus: status, attributes };
        } catch {
          return { device: d.device, name: d.name, type: d.type, size: d.size, smartStatus: 'Unknown', attributes: null };
        }
      })
    );

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
