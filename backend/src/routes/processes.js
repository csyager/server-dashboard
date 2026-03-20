import { Router } from 'express';
import si from 'systeminformation';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { list } = await si.processes();

    const map = (p) => ({
      pid: p.pid,
      name: p.name,
      user: p.user,
      cpu: parseFloat(p.cpu.toFixed(2)),
      mem: parseFloat(p.mem.toFixed(2)),
      state: p.state,
    });

    const byCpu = list
      .sort((a, b) => b.cpu - a.cpu)
      .slice(0, 10)
      .map(map);

    const byMem = list
      .filter((p) => p.mem > 0)
      .sort((a, b) => b.mem - a.mem)
      .slice(0, 10)
      .map(map);

    res.json({ byCpu, byMem });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
