import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

const manifestSchema = z.object({
    shipId: z.string().min(1, "El shipId es obligatorio"),
    cargo: z.array(
        z.object({
            id: z.string().min(1, "El id del item es obligatorio"),
            weight: z.number().positive("El peso debe ser mayor a 0"),
            type: z.enum(['RAD', 'BIO', 'GEN'], {
                error: () => ({ message: "El tipo debe ser RAD, BIO o GEN" })
            })
        })
    ).min(1, "La carga no puede estar vacía")
});

export const validateManifest = (req: Request, res: Response, next: NextFunction) => {
    try {
        manifestSchema.parse(req.body);
        next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({
                error: "Error de validación de datos",
                details: error.issues.map(e => ({ path: e.path, message: e.message }))
            });
        }
        return res.status(500).json({ error: "Internal Server Error" });
    }
};