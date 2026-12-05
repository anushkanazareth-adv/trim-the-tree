import {OrnamentDefinition, TreeVariant} from '../types/keepsake';

export const TREE_IMAGES: Record<TreeVariant, string> = {
  green: '/assets/curated/tree.png',
  white: '/assets/curated/tree-white.png',
};

export const GIFT_BOX_IMAGE_SRC = '/assets/curated/gift-box.png';

export const ORNAMENTS: OrnamentDefinition[] = [
  {
    id: 'ornament-1',
    label: 'Crimson Glass Bauble',
    src: '/assets/curated/ornament-1.png',
  },
  {
    id: 'ornament-2',
    label: 'Cream & Holly Bauble',
    src: '/assets/curated/ornament-2.png',
  },
  {
    id: 'ornament-3',
    label: 'Gingerbread Keepsake',
    src: '/assets/curated/ornament-3.png',
  },
  {
    id: 'ornament-4',
    label: 'Knit Holiday Stocking',
    src: '/assets/curated/ornament-4.png',
  },
  {
    id: 'ornament-5',
    label: 'Peppermint Candy Cane',
    src: '/assets/curated/ornament-5.png',
  },
];
