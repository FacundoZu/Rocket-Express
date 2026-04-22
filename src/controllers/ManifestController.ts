import { Request, Response } from "express";
import { ShipRepository } from "../repositories/ShipRepository.js";
import { ManifestService } from "../services/ManifestService.js";

export class ManifestController {
  static async createManifest(req: Request, res: Response) {
    try {
      const { shipId } = req.body;

      const ship = await ShipRepository.findById(shipId);
      
      if (!ship) {
        return res.status(404).json({ 
          status: "REJECTED",
          error: `La nave con ID '${shipId}' no existe.` 
        });
      }
      
      const result = ManifestService.validateManifest(req.body, ship);

      return res.status(200).json({
        message: "Manifiesto procesado exitosamente",
        shipId: ship.id,
        ...result
      });

    } catch (error: any) {
      return res.status(400).json({ 
        status: "REJECTED",
        error: error.message 
      });
    }
  }
}