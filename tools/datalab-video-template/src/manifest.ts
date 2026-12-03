import {z} from 'zod';

export const manifestSchema = z.object({
  inputClip: z.string(),
  territoryNameEs: z.string(),
  territoryNameEn: z.string(),
  subtitleEs: z.string(),
  subtitleEn: z.string(),
  scenarioReadout: z.string(),
  ctaText: z.string(),
  ctaUrl: z.string().url(),
  waterOverlay: z.boolean().optional().default(false),
});

export type DatalabManifest = z.infer<typeof manifestSchema>;

export const defaultManifest: DatalabManifest = {
  inputClip: 'gemelo-walkthrough.mp4',
  territoryNameEs: 'Santa Cruz de Mompox',
  territoryNameEn: 'Santa Cruz de Mompox',
  subtitleEs: 'Bolívar · Gemelo territorial',
  subtitleEn: 'Bolívar · Territory twin',
  scenarioReadout: '+2 m ilustrativo',
  ctaText: 'Solicitar piloto',
  ctaUrl: 'https://cleantechhub.net/datalab',
  waterOverlay: true,
};

export function loadManifestFromEnv(): DatalabManifest {
  const raw = process.env.DATALAB_MANIFEST;
  if (!raw) {
    return defaultManifest;
  }
  return manifestSchema.parse(JSON.parse(raw));
}