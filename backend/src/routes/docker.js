import { Router } from 'express';
import Docker from 'dockerode';

const router = Router();
const docker = new Docker({ socketPath: '/var/run/docker.sock' });

router.get('/containers', async (req, res) => {
  try {
    const containers = await docker.listContainers({ all: true });

    const detailed = await Promise.all(
      containers.map(async (c) => {
        let stats = null;

        // Only fetch stats for running containers
        if (c.State === 'running') {
          try {
            const container = docker.getContainer(c.Id);
            const rawStats = await container.stats({ stream: false });

            const cpuDelta =
              rawStats.cpu_stats.cpu_usage.total_usage -
              rawStats.precpu_stats.cpu_usage.total_usage;
            const systemDelta =
              rawStats.cpu_stats.system_cpu_usage -
              rawStats.precpu_stats.system_cpu_usage;
            const numCpus = rawStats.cpu_stats.online_cpus || 1;
            const cpuPercent = (cpuDelta / systemDelta) * numCpus * 100;

            const memUsed = rawStats.memory_stats.usage;
            const memLimit = rawStats.memory_stats.limit;

            stats = {
              cpuPercent: parseFloat(cpuPercent.toFixed(2)),
              memUsed,
              memLimit,
              memPercent: parseFloat(((memUsed / memLimit) * 100).toFixed(2)),
            };
          } catch {
            // stats unavailable for this container
          }
        }

        return {
          id: c.Id.slice(0, 12),
          name: c.Names[0]?.replace(/^\//, ''),
          image: c.Image,
          state: c.State,
          status: c.Status,
          stats,
        };
      })
    );

    res.json(detailed);
  } catch (err) {
    if (err.code === 'ENOENT' || err.code === 'EACCES') {
      return res.status(503).json({ error: 'Docker socket not accessible' });
    }
    res.status(500).json({ error: err.message });
  }
});

export default router;
