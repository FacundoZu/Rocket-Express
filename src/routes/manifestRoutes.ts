import { Router } from 'express';
import { ManifestController } from '../controllers/ManifestController.js';
import { validateManifest } from '../middleware/validateManifest.js';

const router: Router = Router();

router.post('/', validateManifest, ManifestController.createManifest);

export default router;