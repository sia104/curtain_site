import {
  accessoryOptions, brackets, finials, finishes, fullnessOptions, getColour, getFabric, getHeading, getMount, hangingOptions,
  lengthOptions, linings, operations, optionName, panelOptions, tiebackOptions, trackProfiles,
} from '../catalogue/catalogue';
import { activeLayers, layerLabel } from './compatibility';
import type { DesignConfig } from './config';
import type { MeasurementInput } from './measurements';
import { validateMeasurements } from './measurements';

export interface SummaryGroup {
  title: string;
  step: StepId;
  rows: [string, string][];
}

export type StepId = 'heading' | 'fabric' | 'mount' | 'lining' | 'finishing';

export function summarise(config: DesignConfig): SummaryGroup[] {
  const mount = getMount(config.mount);
  const groups: SummaryGroup[] = [];
  for (const layer of activeLayers(config)) {
    const l = config[layer];
    const label = layerLabel(config, layer);
    groups.push({
      title: label,
      step: 'fabric',
      rows: [
        ['Heading', getHeading(l.heading).name],
        ['Fabric', getFabric(l.fabricId).name],
        ['Colour', getColour(l.colourId).name],
        ['Lining', optionName(linings, l.lining)],
        ['Hanging', optionName(hangingOptions, l.hanging)],
        ...(mount.kind === 'track' ? ([['Track profile', optionName(trackProfiles, l.trackProfile)]] as [string, string][]) : []),
      ],
    });
  }
  groups.push({
    title: 'Hardware',
    step: 'mount',
    rows: [
      ['Mount', mount.name],
      ['Finish', optionName(finishes, config.finish)],
      ['Fixing', optionName(brackets, config.bracket)],
      ...(mount.kind === 'pole' ? ([['Finials', optionName(finials, config.finial)]] as [string, string][]) : []),
      ['Operation', optionName(operations, config.operation)],
    ],
  });
  groups.push({
    title: 'Make-up',
    step: 'finishing',
    rows: [
      ['Panels', optionName(panelOptions, config.panels)],
      ['Length', optionName(lengthOptions, config.length)],
      ['Fullness', optionName(fullnessOptions, config.fullness)],
      ['Tiebacks', optionName(tiebackOptions, config.tieback)],
      ['Accessories', config.accessories.length ? config.accessories.map((a) => optionName(accessoryOptions, a)).join(', ') : 'None'],
    ],
  });
  return groups;
}

export function shortSummary(config: DesignConfig): string {
  const l = config.main;
  return `${getColour(l.colourId).name} ${getFabric(l.fabricId).name} · ${getHeading(l.heading).name} · ${getMount(config.mount).name}`;
}

/** Non-sensitive export: configuration and measurements only. No photos, names or contact details. */
export function exportDesignJson(config: DesignConfig, measurements: MeasurementInput): string {
  const m = validateMeasurements(measurements);
  return JSON.stringify(
    {
      kind: 'curtain-design',
      note: 'Exported from the demo design studio. Contains no photos or personal details.',
      exportedAt: new Date().toISOString(),
      configuration: config,
      measurementsMm: m.mm,
      displayUnit: measurements.unit,
      mountingReference: measurements.reference || null,
      needsConsultation: measurements.needsConsultation,
    },
    null,
    2,
  );
}
