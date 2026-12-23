// Lucide (ISC)
import {Box, Menu, Minus, PackageOpen, Plus, Rotate3d, RotateCcw, Ruler, ShoppingBag, X} from 'lucide-static';
const I = {bag: ShoppingBag, menu: Menu, close: X, spin: Rotate3d, ruler: Ruler, plus: Plus, minus: Minus, reset: RotateCcw, lid: PackageOpen, cube: Box};
export const icon = (n, s = 22) => I[n].replace(/<!--.*?-->\s*/s, '').replace(/\s*class="[^"]*"/, '').replace(/ (width|height)="24"/g, ` $1="${s}"`).replace('stroke-width="2"', 'stroke-width="1.6"').replace('<svg', '<svg aria-hidden="true"').replace(/\s*\n\s*/g, ' ').trim();
