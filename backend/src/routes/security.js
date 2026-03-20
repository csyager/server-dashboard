import { Router } from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';

const router = Router();
const execAsync = promisify(exec);

// Regex to extract user and IP from common sshd failure messages
const FAILED_RE = /Failed password for (?:invalid user )?(\S+) from ([\d.a-f:]+)/i;
const INVALID_RE = /Invalid user (\S+) from ([\d.a-f:]+)/i;

router.get('/events', async (req, res) => {
  try {
    // journalctl outputs one JSON object per line (not a JSON array)
    const { stdout } = await execAsync(
      'journalctl SYSLOG_IDENTIFIER=sshd -o json --no-pager --since "24 hours ago"',
      { maxBuffer: 10 * 1024 * 1024 } // 10 MB — auth logs can be large
    );

    const events = stdout
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        try { return JSON.parse(line); } catch { return null; }
      })
      .filter((e) => e && e.MESSAGE)
      .filter((e) => {
        const m = e.MESSAGE;
        return m.includes('Failed password') || m.includes('Invalid user');
      })
      .map((e) => {
        const msg = e.MESSAGE;
        const match = FAILED_RE.exec(msg) || INVALID_RE.exec(msg);
        const tsUs = parseInt(e.__REALTIME_TIMESTAMP, 10); // microseconds since epoch
        const time = new Date(tsUs / 1000).toLocaleTimeString('en-GB', {
          hour12: false,
          timeZone: 'UTC',
        });
        return {
          time,
          user: match?.[1] ?? '?',
          sourceIp: match?.[2] ?? '?',
          message: msg,
        };
      })
      .slice(-50) // most recent 50
      .reverse();  // newest first

    res.json(events);
  } catch (err) {
    // journalctl not available or no permission — return empty rather than 500
    if (err.code === 'ENOENT' || err.stderr?.includes('No such file')) {
      return res.json([]);
    }
    res.status(500).json({ error: err.message });
  }
});

export default router;
