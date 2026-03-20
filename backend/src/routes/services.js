import { Router } from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';

const router = Router();
const execAsync = promisify(exec);

router.get('/', async (req, res) => {
  try {
    // List all loaded services with their active/sub state
    const { stdout } = await execAsync(
      'systemctl list-units --type=service --all --output=json --no-pager'
    );

    const units = JSON.parse(stdout);

    const services = units.map((u) => ({
      name: u.unit,
      description: u.description,
      loadState: u.load,
      activeState: u.active,
      subState: u.sub,
    }));

    res.json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
