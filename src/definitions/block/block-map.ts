import { Block, SectionType, IBlockDefinition } from "../interface";
import {
  GlobalBlock,
  AnalogBlock,
  BasicInputBlock,
  EncoderBlock,
  BasicOutputBlock,
  DisplayBlock,
  TouchscreenBlock,
  StripsBlock,
} from "./index";

export const DeviceBlocks = [
  GlobalBlock,
  BasicInputBlock,
  EncoderBlock,
  AnalogBlock,
  BasicOutputBlock,
  StripsBlock,
  DisplayBlock,
  TouchscreenBlock,
];

export const BlockMap: Dictionary<IBlockDefinition> = DeviceBlocks.reduce(
  (blocks, definition) => {
    blocks[definition.block] = definition;
    return blocks;
  },
  {},
);

// Combine routes for each block into a single array

const combineBlockRoutes = (accumulator, currentBlock) => {
  accumulator.push(...currentBlock.routes);
  return accumulator;
};

export const getDefaultDataForBlock = (
  block: Block,
  sectionType?: SectionType,
): Record<string, number> => {
  return Object.values(BlockMap[block].sections).reduce(
    (formData: Record<string, number>, section: ISectionDefinition) => {
      if (!sectionType || section.type === sectionType) {
        formData[section.key] = null;
      }
      return formData;
    },
    {},
  );
};

export const BlockRoutes = Object.values(BlockMap).reduce(
  combineBlockRoutes,
  [],
);
